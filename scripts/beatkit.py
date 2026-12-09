"""beatkit: write a regular video's beats.json from Python, with every cue timed by its spoken words.

Each video has episodes/<slug>/gen_beats.py that starts like this:

    import os, sys
    sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'scripts'))
    from beatkit import Video, sfx

    v = Video('<slug>', title='…')
    T = v.T                                   # T('exact spoken words', after_seconds) -> start time of those words
    t = 0.0
    v.talk(t)                                 # opening: just Adil talking
    t = T('so in this video', t)
    v.custom(t, 'explain', 'Tiles', {...}, transition='slide-up', sfx=sfx(('pop', T('scaling', t))))
    …
    v.save()

Run it from the studio folder:  python episodes/<slug>/gen_beats.py
save() fills in each beat's end, rotates motions, adds brand logos, maps SFX onto Adil's palette,
reads the face settings from episodes/<slug>/media.json and writes src/videos/<slug>/beats.json.
If any phrase passed to T() is not found in captions.json, save() lists every miss and exits 1.
"""
import json
import os
import re
import sys
from collections import Counter

STUDIO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))


def sfx(*cues):
    """sfx(('pop', 12.3), ('shutter', 15.0, 0.7)) -> [{'file','at','volume'?}]"""
    out = []
    for c in cues:
        f, at, *rest = c
        cue = {'file': f, 'at': round(at, 2)}
        if rest and rest[0] is not None:
            cue['volume'] = rest[0]
        out.append(cue)
    return out


# Brand logos, matched on whole words of a node / tile label (case-insensitive). First match wins,
# so put specific names before general ones. Logo keys must exist in src/lib/scenes/kit.tsx.
LOGO_RULES = [
    ('postgresql', 'postgres'), ('postgres', 'postgres'), ('pgbouncer', 'postgres'), ('mysql', 'mysql'), ('mariadb', 'mariadb'),
    ('sqlite', 'sqlite'), ('mongodb', 'mongodb'), ('elasticsearch', 'elasticsearch'), ('clickhouse', 'clickhouse'),
    ('supabase', 'supabase'), ('firebase', 'firebase'), ('dynamodb', 'dynamodb'), ('redis', 'redis'), ('kafka', 'kafka'),
    ('rabbitmq', 'rabbitmq'), ('celery', 'celery'), ('cloudflare', 'cloudflare'), ('google cloud', 'gcp'), ('gcp', 'gcp'),
    ('aws', 'aws'), ('azure', 'azure'), ('vercel', 'vercel'), ('netlify', 'netlify'), ('digitalocean', 'digitalocean'),
    ('hetzner', 'hetzner'), ('kubernetes', 'k8s'), ('k8s', 'k8s'), ('docker', 'docker'), ('containers', 'docker'),
    ('nginx', 'nginx'), ('terraform', 'terraform'), ('ubuntu', 'ubuntu'), ('linux', 'linux'), ('github actions', 'githubactions'),
    ('github', 'github'), ('gitlab', 'gitlab'), ('git', 'git'), ('jenkins', 'jenkins'), ('prometheus', 'prometheus'),
    ('grafana', 'grafana'), ('sentry', 'sentry'), ('datadog', 'datadog'), ('golang', 'go'), ('go', 'go'), ('rust', 'rust'),
    ('python', 'python'), ('typescript', 'typescript'), ('javascript', 'javascript'), ('node.js', 'nodejs'), ('nodejs', 'nodejs'),
    ('bun', 'bun'), ('deno', 'deno'), ('npm', 'npm'), ('laravel', 'laravel'), ('php', 'php'), ('django', 'django'),
    ('fastapi', 'fastapi'), ('spring', 'spring'), ('java', 'java'), ('c++', 'cpp'), ('swift', 'swift'), ('kotlin', 'kotlin'),
    ('flutter', 'flutter'), ('android', 'android'), ('ios', 'apple'), ('next.js', 'nextjs'), ('nextjs', 'nextjs'),
    ('react', 'react'), ('vite', 'vite'), ('tailwind', 'tailwind'), ('graphql', 'graphql'), ('stripe', 'stripe'),
    ('chrome', 'chrome'), ('youtube', 'youtube'), ('claude', 'claude'), ('anthropic', 'anthropic'), ('gemini', 'gemini'),
    ('openai', 'openai'), ('chatgpt', 'openai'), ('ollama', 'ollama'), ('hugging face', 'huggingface'), ('pytorch', 'pytorch'),
    ('tensorflow', 'tensorflow'),
]

# Adil's SFX palette: something appears or gets marked -> pop / blip; an error, a crash or an overload -> shutter.
# buzz and alarm were deleted from the library; the old cue names are mapped here so a slip can't break a render.
SFX_REMAP = {'buzz': 'shutter', 'impact': 'shutter', 'alarm': 'shutter', 'tick': 'blip', 'chime': 'blip', 'count': 'blip'}

# Motion labels for custom beats (the scene animates itself; the label drives the gentle camera on the panel).
MOTION_POOL = ['build', 'draw', 'drift', 'rise', 'push-in', 'pan-left', 'pan-right', 'parallax']

FACE_DEFAULTS = {'file': 'video/face.mp4', 'focusX': 0.47, 'focusY': 0.4, 'talkY': 0.46, 'cornerZoom': 1.15, 'cornerShape': 'square'}


def _norm(t):
    return re.sub(r'[^\w]', '', t.lower())


class Video:
    def __init__(self, slug, title, lang=None):
        self.slug = slug
        self.title = title
        src = os.path.join(STUDIO, 'src', 'videos', slug)
        ep_dir = os.path.join(STUDIO, 'episodes', slug)
        self.caps = json.load(open(os.path.join(src, 'captions.json'), encoding='utf-8'))
        if not self.caps:
            sys.exit(f'captions.json is empty: run  node scripts/transcribe.mjs {slug}  first')
        source = json.load(open(os.path.join(ep_dir, 'source.json'), encoding='utf-8')) if os.path.exists(os.path.join(ep_dir, 'source.json')) else {}
        self.media = json.load(open(os.path.join(ep_dir, 'media.json'), encoding='utf-8')) if os.path.exists(os.path.join(ep_dir, 'media.json')) else {}
        self.lang = lang or source.get('lang', 'en')
        self.W = [_norm(c['text']) for c in self.caps]
        self.S = [c['startMs'] / 1000 for c in self.caps]
        self.beats = []
        self.miss = []
        self.paper_heading = None
        self.paper_items = None

    # ── timing ──
    def T(self, phrase, after=0.0):
        """Start time (s) of the first occurrence of `phrase` at or after `after`. Words are matched
        ignoring case and punctuation, so copy them from captions.json (numbers as digits: '10 users')."""
        ws = [_norm(w) for w in phrase.split() if _norm(w)]
        for i in range(len(self.W) - len(ws) + 1):
            if self.S[i] >= after - 0.05 and self.W[i:i + len(ws)] == ws:
                return self.S[i]
        self.miss.append((round(after, 2), phrase))
        return after + 0.5

    @property
    def end(self):
        vo = self.media.get('voiceoverDuration')
        last = self.caps[-1]['endMs'] / 1000
        return round(vo if vo and vo >= last else last + 0.8, 2)

    # ── beats ──
    def beat(self, start, layout, kind, **kw):
        """Any library beat kind: title, stat, code, chapter, quote … (layout = talk | explain | split | anim)."""
        b = {'id': f'b{len(self.beats) + 1:02d}', 'start': round(start, 2), 'end': None, 'kind': kind, 'layout': layout}
        b.update(kw)
        self.beats.append(b)
        return start

    def custom(self, start, layout, scene, props=None, **kw):
        return self.beat(start, layout, 'custom', scene=scene, props=props or {}, **kw)

    def talk(self, start, tag=None, **kw):
        """Adil full screen. `tag` adds a small context chip top-left (e.g. 'PRINCIPLE 1 · KEEP IT SIMPLE')."""
        kw.setdefault('transition', 'fade')
        return self.custom(start, 'talk', 'Talk', {'tag': tag} if tag else {}, **kw)

    # ── the paper sheet (list videos: "4 principles", "5 mistakes", …) ──
    def paper(self, heading, items):
        """Set the sheet once: the heading and every point, in order."""
        self.paper_heading, self.paper_items = heading, list(items)

    def paper_chapter(self, t, n, title, write_phrase, transition='wipe', head=False):
        """Chapter card for point n (1-based): the sheet slides in and point n is handwritten when
        `write_phrase` is spoken. head=True also writes the heading (use it for the first point)."""
        assert self.paper_items, 'call v.paper(heading, items) first'
        w = self.T(write_phrase, t) + (0.3 if head else 0)
        props = {'heading': self.paper_heading, 'principles': self.paper_items, 'index': n, 'writeAt': round(max(w, t + (2.4 if head else 0.9)), 2)}
        if head:
            props['headAt'] = round(t + 0.6, 2)
        return self.beat(t, 'anim', 'chapter', chapter=n, title=title, scene='Paper', props=props, transition=transition,
                         sfx=sfx(('paper', t + 0.05), ('paper', props['writeAt'], 0.55)))

    def paper_recap(self, t, check_phrases, layout='explain', transition='iris'):
        """The full sheet; each point gets a tick 1.2 s after its phrase in `check_phrases` is spoken."""
        assert self.paper_items, 'call v.paper(heading, items) first'
        checks = [round(self.T(p, t) + 1.2, 2) for p in check_phrases]
        return self.custom(t, layout, 'Paper', {'heading': self.paper_heading, 'principles': self.paper_items, 'index': 0, 'checks': checks},
                           transition=transition, sfx=sfx(('paper', t + 0.05), *[('blip', c) for c in checks]))

    # ── finishing ──
    def _add_logos(self, obj, rules):
        if isinstance(obj, dict):
            lab = obj.get('label') or obj.get('text')
            if isinstance(lab, str) and 'logo' not in obj and ('icon' in obj or 'at' in obj):
                low = f' {lab.lower()} '
                for key, logo in rules:
                    if re.search(r'(?<![a-z0-9])' + re.escape(key) + r'(?![a-z0-9])', low):
                        obj['logo'] = logo
                        break
                if 'logo' not in obj and obj.get('label') == 'Load balancer' and str(obj.get('sub', '')).lower() == 'cloudflare':
                    obj['logo'] = 'cloudflare'
            for k, val in obj.items():
                if k != 'logo':
                    self._add_logos(val, rules)
        elif isinstance(obj, list):
            for val in obj:
                self._add_logos(val, rules)

    def save(self, logos=(), face=None, end=None, **episode):
        """logos: extra (keyword, logo) rules tried before the defaults; logos=False turns logos off.
        face: overrides for the face spec (focusX/focusY/talkY/cornerZoom/cornerShape).
        Any other keyword (e.g. sfxVolume=0.4) goes into beats.json at episode level."""
        beats = self.beats
        if not beats:
            sys.exit('no beats')
        if self.miss:
            print('Phrases not found in captions.json (copy the exact words; numbers as digits):')
            for after, phrase in self.miss:
                print(f'  after {after}s: "{phrase}"')
            sys.exit(1)
        beats.sort(key=lambda b: b['start'])
        for i, b in enumerate(beats):
            b['id'] = f'b{i + 1:02d}'

        if logos is not False:
            rules = [(k.lower(), v) for k, v in list(logos) + LOGO_RULES]
            for b in beats:
                if b['kind'] == 'custom' and b.get('scene') != 'Paper':
                    self._add_logos(b.get('props'), rules)

        for b in beats:
            seen, out = set(), []
            for c in b.get('sfx') or []:
                c['file'] = SFX_REMAP.get(c['file'], c['file'])
                key = (c['file'], round(c['at'], 1))
                if key not in seen:
                    seen.add(key)
                    out.append(c)
            if b.get('sfx'):
                b['sfx'] = out

        stop = end if end is not None else self.end
        for i, b in enumerate(beats):
            b['end'] = round(beats[i + 1]['start'], 2) if i + 1 < len(beats) else stop
            if i == 0:
                b['transition'] = 'cut'

        used, prev = {}, None
        for b in beats:
            if b['kind'] == 'chapter':
                b['motion'] = 'draw' if prev != 'draw' else 'mask-up'
            elif 'motion' not in b:
                b['motion'] = sorted((m for m in MOTION_POOL if m != prev), key=lambda m: used.get(m, 0))[0]
            if b['motion'] == prev:
                b['motion'] = sorted((m for m in MOTION_POOL if m != prev), key=lambda m: used.get(m, 0))[0]
            used[b['motion']] = used.get(b['motion'], 0) + 1
            prev = b['motion']

        face_spec = {**FACE_DEFAULTS, **({'aspect': self.media['aspect']} if self.media.get('aspect') else {}), **(face or {})}
        if 'aspect' not in face_spec:
            sys.exit(f'No aspect for the face video: run  node scripts/prep-media.mjs {self.slug}  first')
        ep = {
            'title': self.title,
            'language': self.lang,
            'voiceover': 'audio/voiceover.mp3',
            'music': None,
            'captions': True,
            'sfxVolume': 0.5,
            'background': 'cream',
            'face': face_spec,
            **episode,
            'beats': [{k: val for k, val in b.items() if val is not None} for b in beats],
        }
        out = os.path.join(STUDIO, 'src', 'videos', self.slug, 'beats.json')
        with open(out, 'w', encoding='utf-8') as f:
            json.dump(ep, f, indent=1, ensure_ascii=False)
            f.write('\n')
        share = Counter()
        for b in beats:
            share[b['layout']] += b['end'] - b['start']
        print(f'{len(beats)} beats, {stop:.1f}s -> src/videos/{self.slug}/beats.json')
        print('layouts:', ', '.join(f'{k} {100 * v / stop:.0f}%' for k, v in share.most_common()))
        print(f'Next: node scripts/check-beats.mjs {self.slug}')
