"""Word timings for an episode's voiceover, fully local (faster-whisper on the CPU). Never uses ElevenLabs.

Usage (from the studio):  python scripts/transcribe.py <slug> [--model=small] [--no-script]

Reads   public/videos/<slug>/audio/voiceover.mp3, the language from shots.json (vox) or beats.json (Adil's Legacy)
        episodes/<slug>/voiceover-<lang>.txt  (or the English episode's folder, for a -bn cut)
Writes  src/videos/<slug>/captions.json  (Remotion Caption[])

Whisper only supplies the timing. The caption words come from the voiceover file, which is exactly what
was spoken, so names and terms are spelled as in the script. Script words that whisper heard differently
("ninety-nine percent" vs "99%") are matched by position and share that stretch of time.
--no-script keeps whisper's own words (use it only when there is no voiceover file).
Needs: pip install faster-whisper numpy   (the first run of a model downloads it once)."""
import sys, json, os, re, subprocess, difflib, unicodedata
import numpy as np
from faster_whisper import WhisperModel

args = [a for a in sys.argv[1:] if not a.startswith('--')]
opts = dict(a[2:].split('=', 1) if '=' in a else (a[2:], True) for a in sys.argv[1:] if a.startswith('--'))
if not args:
    sys.exit('Usage: python scripts/transcribe.py <slug> [--model=small] [--no-script]')
slug = args[0]

ep = {}
for name in ('shots.json', 'beats.json'):  # vox studio / Adil's Legacy studio
    p = f'src/videos/{slug}/{name}'
    if os.path.exists(p):
        ep = json.load(open(p, encoding='utf-8'))
        break
lang = ep.get('language', 'en')
model_name = opts.get('model') or ('base.en' if lang == 'en' else 'small')

audio = f'public/videos/{slug}/audio/voiceover.mp3'
if not os.path.exists(audio):
    sys.exit(f'Voiceover not found: {audio}')

# Decode with Remotion's bundled ffmpeg (ffmpeg is not on the PATH).
FF = os.path.abspath('node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe')
pcm = subprocess.run([FF, '-v', 'error', '-i', audio, '-ac', '1', '-ar', '16000', '-c:a', 'pcm_s16le', '-f', 'wav', '-'],
                     capture_output=True, check=True).stdout
k = pcm.index(b'data') + 8
samples = np.frombuffer(pcm[k:k + (len(pcm) - k) // 2 * 2], dtype=np.int16).astype(np.float32) / 32768

model = WhisperModel(model_name, device='cpu', compute_type='int8')
segs, _ = model.transcribe(samples, language=lang, word_timestamps=True, vad_filter=False, beam_size=5)
heard = []
for w, first_in_segment in ((w, i == 0) for s in segs for i, w in enumerate(s.words)):
    t = w.word.strip()
    if not t:
        continue
    # Whisper splits numbers into pieces ("71", ".3", "%"), usually with no space before the piece: join them back.
    glued = not first_in_segment and not w.word.startswith(' ')
    number_piece = bool(re.fullmatch(r'[.,][0-9]+%?[.,:]?|%[.,:]?', t)) and bool(re.search(r'[0-9]$', heard[-1]['text'] if heard else ''))
    if heard and (glued or number_piece):
        heard[-1]['text'] += t
        heard[-1]['end'] = w.end
        heard[-1]['p'] = min(heard[-1]['p'], w.probability)
        continue
    heard.append({'text': t, 'start': w.start, 'end': w.end, 'p': w.probability})
if not heard:
    sys.exit('Whisper heard no words; check the voiceover file.')


def norm(t):
    # NFC first: Bangla letters like য় can be stored composed or decomposed, so the script file and
    # whisper may spell the same word with different code points. Keep combining marks (vowel signs).
    t = unicodedata.normalize('NFC', t).lower()
    return ''.join(ch for ch in t if ch.isalnum() or unicodedata.category(ch).startswith('M'))


def digits(t):
    """Bangla episodes show Bangla digits in purely numeric words (212 → ২১২, 99% → ৯৯%).
    Words that mix letters and digits (Argon2, H.264, GPT-6.2) are tech terms and stay as they are."""
    if lang == 'bn' and re.fullmatch(r'[$0-9.,%:]+', t):
        return ''.join('০১২৩৪৫৬৭৮৯'[int(c)] if c.isdigit() else c for c in t)
    return t


# The script the voiceover was made from.
script_words = None
if not opts.get('no-script'):
    candidates = [f'episodes/{slug}/voiceover-{lang}.txt']
    if ep.get('media'):
        candidates.append(f'episodes/{ep["media"]}/voiceover-{lang}.txt')
    if slug.endswith('-bn'):  # a Bangla cut keeps its documents in the English episode's folder
        candidates.append(f'episodes/{slug[:-3]}/voiceover-{lang}.txt')
    vo = next((p for p in candidates if os.path.exists(p)), None)
    if vo:
        script_words = []
        for tok in open(vo, encoding='utf-8').read().split():
            if norm(tok) or not script_words:
                script_words.append(tok)
            else:
                script_words[-1] += tok  # glue a lone dash or quote onto the word before it
        print(f'Caption words from {vo} ({len(script_words)} words); timings from whisper {model_name}')
    else:
        print(f'No voiceover file ({" or ".join(candidates)}); using whisper\'s own words')

if script_words:
    A = [norm(w) for w in script_words]
    B = [norm(w['text']) for w in heard]
    words = []
    sm = difflib.SequenceMatcher(None, A, B, autojunk=False)
    matched = extra = numbers = 0
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op == 'equal':
            for d in range(i2 - i1):
                h = heard[j1 + d]
                words.append({'text': script_words[i1 + d], 'start': h['start'], 'end': h['end'], 'p': round(h['p'], 3)})
            matched += i2 - i1
        elif op == 'insert' or (op == 'replace' and any(re.search(r'[0-9$%]', h['text']) for h in heard[j1:j2])):
            # Spoken but not in the voiceover file (an outro or ad-lib): keep whisper's words.
            # Numbers too: the voiceover file spells them out for TTS ("seventy-one point three percent"),
            # but captions read better as whisper writes them ("71.3%").
            for h in heard[j1:j2]:
                words.append({**h, 'text': digits(h['text']), 'p': round(h['p'], 3)})
            if op == 'insert':
                extra += j2 - j1
            else:
                numbers += 1
        else:  # replace / delete
            # Spread these script words over the time whisper spent on its (different) words here,
            # or over the gap between neighbours when whisper heard nothing.
            if j2 > j1:
                t0, t1 = heard[j1]['start'], heard[j2 - 1]['end']
            else:
                t0 = heard[j1 - 1]['end'] if j1 > 0 else 0.0
                t1 = heard[j1]['start'] if j1 < len(heard) else t0 + 0.3 * (i2 - i1)
                if t1 - t0 < 0.15 * (i2 - i1):
                    t1 = t0 + 0.15 * (i2 - i1)
            weights = [max(1, len(A[i])) for i in range(i1, i2)]
            total, acc = sum(weights), 0
            for n, i in enumerate(range(i1, i2)):
                a = t0 + (t1 - t0) * acc / total
                acc += weights[n]
                words.append({'text': script_words[i], 'start': a, 'end': t0 + (t1 - t0) * acc / total, 'p': None})
    print(f'{matched}/{len(A)} script words matched whisper exactly ({100 * matched // len(A)}%); '
          f'{numbers} spelled-out numbers shown as digits; the rest were timed by position')
    if extra:
        print(f'{extra} spoken words are not in the voiceover file (kept as whisper heard them; check their spelling in captions.json)')
    if matched < 0.6 * len(A):
        print('WARNING: under 60% matched. Is this the right voiceover file? Check captions.json timings.')
else:
    words = [{**h, 'text': digits(h['text'])} for h in heard]

caps = [{'text': ('' if i == 0 else ' ') + w['text'], 'startMs': round(w['start'] * 1000), 'endMs': round(w['end'] * 1000),
         'timestampMs': round((w['start'] + w['end']) / 2 * 1000), 'confidence': w['p']} for i, w in enumerate(words)]
with open(f'src/videos/{slug}/captions.json', 'w', encoding='utf-8') as f:
    json.dump(caps, f, indent=1, ensure_ascii=False)
    f.write('\n')
print(f'{len(caps)} words, voiceover ends at {words[-1]["end"]:.2f}s -> src/videos/{slug}/captions.json')
if lang == 'bn':
    print('Bangla: in captions.json put English tech terms back in English and spelled-out numbers into Bangla digits.')
