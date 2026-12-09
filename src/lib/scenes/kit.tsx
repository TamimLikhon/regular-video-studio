import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {
  siAndroid,
  siAnthropic,
  siApachekafka,
  siApple,
  siBun,
  siCelery,
  siClaude,
  siClickhouse,
  siCloudflare,
  siCplusplus,
  siDatadog,
  siDeno,
  siDigitalocean,
  siDjango,
  siDocker,
  siElasticsearch,
  siFastapi,
  siFirebase,
  siFlutter,
  siGit,
  siGithub,
  siGithubactions,
  siGitlab,
  siGo,
  siGooglechrome,
  siGooglecloud,
  siGooglegemini,
  siGrafana,
  siGraphql,
  siHetzner,
  siHuggingface,
  siJavascript,
  siJenkins,
  siKotlin,
  siKubernetes,
  siLaravel,
  siLinux,
  siMariadb,
  siMongodb,
  siMysql,
  siNetlify,
  siNextdotjs,
  siNginx,
  siNodedotjs,
  siNpm,
  siOllama,
  siPhp,
  siPostgresql,
  siPrometheus,
  siPython,
  siPytorch,
  siRabbitmq,
  siReact,
  siRedis,
  siRust,
  siSentry,
  siSpring,
  siSqlite,
  siStripe,
  siSupabase,
  siSwift,
  siTailwindcss,
  siTensorflow,
  siTerraform,
  siTypescript,
  siUbuntu,
  siVercel,
  siVite,
  siYoutube,
} from 'simple-icons';
import {fitFont} from '../measure';
import {clamp, EASE_OUT} from '../motions';
import {COLORS, FONT, TRACK_TIGHT, useLang, useLayout} from '../theme';
import type {BeatContext} from '../types';

// Shared pieces for every code-drawn scene: timing helpers, line icons, brand logos, the header.
// All times (`at`, `failAt`, …) are absolute seconds on the voiceover timeline.

/** Pick the on-screen string for the video's language: t('Like', 'লাইক'). */
export const useT = () => {
  const lang = useLang();
  return (en: string, bn?: string) => (lang === 'bn' && bn ? bn : en);
};

export const useNow = (ctx: BeatContext) => {
  const f = useCurrentFrame();
  return (f + ctx.fromFrame) / ctx.fps;
};

/** 0→1 eased, starting at absolute second `at`. */
export const ap = (now: number, at: number | undefined, dur = 0.45, easing = EASE_OUT) =>
  at === undefined ? 1 : interpolate(now, [at, at + dur], [0, 1], {...clamp, easing});
export const past = (now: number, at?: number) => at !== undefined && now >= at;
/** 0→1 exit progress; stays 0 when no exit time is set. */
export const apOut = (now: number, at: number | undefined, dur = 0.45) => (at === undefined ? 0 : ap(now, at, dur));

export type IconName = 'server' | 'db' | 'cloud' | 'users' | 'queue' | 'lb' | 'globe' | 'clock' | 'shield' | 'code' | 'box' | 'lock' | 'gear' | 'cache' | 'money' | 'chart' | 'bolt' | 'question' | 'check' | 'x';

export const Icon: React.FC<{name: IconName; size: number; color: string}> = ({name, size, color}) => {
  const p = {fill: 'none', stroke: color, strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  const body = (() => {
    switch (name) {
      case 'server':
        return (
          <>
            <rect x="4" y="3.5" width="16" height="7" rx="1.6" {...p} />
            <rect x="4" y="13.5" width="16" height="7" rx="1.6" {...p} />
            <circle cx="7.5" cy="7" r="0.9" fill={color} />
            <circle cx="7.5" cy="17" r="0.9" fill={color} />
            <path d="M11 7h6M11 17h6" {...p} />
          </>
        );
      case 'db':
        return (
          <>
            <ellipse cx="12" cy="5.5" rx="7.5" ry="2.8" {...p} />
            <path d="M4.5 5.5v13c0 1.6 3.4 2.8 7.5 2.8s7.5-1.2 7.5-2.8v-13M4.5 12c0 1.6 3.4 2.8 7.5 2.8s7.5-1.2 7.5-2.8" {...p} />
          </>
        );
      case 'cache':
        return (
          <>
            <path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z" {...p} />
          </>
        );
      case 'bolt':
        return <path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z" {...p} />;
      case 'cloud':
        return <path d="M7 18.5h10.5a4 4 0 0 0 .4-8 6 6 0 0 0-11.6 1.3A3.4 3.4 0 0 0 7 18.5z" {...p} />;
      case 'users':
        return (
          <>
            <circle cx="9" cy="8" r="3.2" {...p} />
            <path d="M3 19.5c.6-3.4 3-5.3 6-5.3s5.4 1.9 6 5.3" {...p} />
            <circle cx="16.5" cy="9" r="2.6" {...p} />
            <path d="M16.5 14.2c2.4 0 4.1 1.6 4.6 4.3" {...p} />
          </>
        );
      case 'queue':
        return (
          <>
            <rect x="3.5" y="4" width="17" height="4" rx="1" {...p} />
            <rect x="3.5" y="10" width="17" height="4" rx="1" {...p} />
            <rect x="3.5" y="16" width="17" height="4" rx="1" {...p} />
          </>
        );
      case 'lb':
        return (
          <>
            <circle cx="12" cy="5" r="2.4" {...p} />
            <path d="M12 7.4v4M12 11.4 5 18M12 11.4v6.6M12 11.4l7 6.6" {...p} />
            <circle cx="5" cy="19" r="1.4" {...p} />
            <circle cx="12" cy="19.5" r="1.4" {...p} />
            <circle cx="19" cy="19" r="1.4" {...p} />
          </>
        );
      case 'globe':
        return (
          <>
            <circle cx="12" cy="12" r="8.5" {...p} />
            <path d="M3.5 12h17M12 3.5c2.6 2.6 3.6 5.4 3.6 8.5s-1 5.9-3.6 8.5c-2.6-2.6-3.6-5.4-3.6-8.5s1-5.9 3.6-8.5z" {...p} />
          </>
        );
      case 'clock':
        return (
          <>
            <circle cx="12" cy="12" r="8.5" {...p} />
            <path d="M12 7.5V12l3 2" {...p} />
          </>
        );
      case 'shield':
        return <path d="M12 3 19 6v5.5c0 4.4-3 8-7 9.5-4-1.5-7-5.1-7-9.5V6z" {...p} />;
      case 'code':
        return <path d="M8.5 7 3.5 12l5 5M15.5 7l5 5-5 5M13.5 4.5l-3 15" {...p} />;
      case 'lock':
        return (
          <>
            <rect x="5" y="10.5" width="14" height="10" rx="2" {...p} />
            <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" {...p} />
          </>
        );
      case 'gear':
        return (
          <>
            <circle cx="12" cy="12" r="3" {...p} />
            <path d="M12 3.5v2.4M12 18.1v2.4M3.5 12h2.4M18.1 12h2.4M6 6l1.7 1.7M16.3 16.3 18 18M6 18l1.7-1.7M16.3 7.7 18 6" {...p} />
          </>
        );
      case 'money':
        return (
          <>
            <rect x="3" y="6.5" width="18" height="11" rx="1.8" {...p} />
            <circle cx="12" cy="12" r="2.6" {...p} />
          </>
        );
      case 'chart':
        return <path d="M4 19.5h16M6.5 16v-4M11 16V8M15.5 16v-6M20 16V5" {...p} />;
      case 'question':
        return (
          <>
            <path d="M9 9.2a3 3 0 1 1 4.2 2.8c-.8.4-1.2 1-1.2 1.9v.6" {...p} />
            <circle cx="12" cy="18" r="1" fill={color} />
          </>
        );
      case 'check':
        return <path d="M5 12.5 10 17.5 19.5 7" {...p} strokeWidth={2.6} />;
      case 'x':
        return <path d="M6 6l12 12M18 6 6 18" {...p} strokeWidth={2.6} />;
      case 'box':
      default:
        return (
          <>
            <path d="M12 3 20 7.5v9L12 21l-8-4.5v-9z" {...p} />
            <path d="M4 7.5 12 12l8-4.5M12 12v9" {...p} />
          </>
        );
    }
  })();
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{display: 'block', overflow: 'visible'}}>
      {body}
    </svg>
  );
};

/* ───────────────────────── brand logos ───────────────────────── */

// Real product logos (simple-icons, CC0 paths). AWS, Azure, DynamoDB, OpenAI and Java are not in
// simple-icons (trademark removals), so they are drawn as brand-coloured wordmark badges instead.
// To add a brand: import its si<Name> from 'simple-icons', add a key here and a keyword in beatkit.py LOGO_RULES.
const SI_LOGOS = {
  redis: siRedis,
  postgres: siPostgresql,
  mysql: siMysql,
  mariadb: siMariadb,
  sqlite: siSqlite,
  mongodb: siMongodb,
  elasticsearch: siElasticsearch,
  clickhouse: siClickhouse,
  supabase: siSupabase,
  firebase: siFirebase,
  kafka: siApachekafka,
  rabbitmq: siRabbitmq,
  celery: siCelery,
  cloudflare: siCloudflare,
  gcp: siGooglecloud,
  vercel: siVercel,
  netlify: siNetlify,
  digitalocean: siDigitalocean,
  hetzner: siHetzner,
  docker: siDocker,
  k8s: siKubernetes,
  nginx: siNginx,
  terraform: siTerraform,
  linux: siLinux,
  ubuntu: siUbuntu,
  git: siGit,
  github: siGithub,
  githubactions: siGithubactions,
  gitlab: siGitlab,
  jenkins: siJenkins,
  prometheus: siPrometheus,
  grafana: siGrafana,
  sentry: siSentry,
  datadog: siDatadog,
  go: siGo,
  rust: siRust,
  python: siPython,
  javascript: siJavascript,
  typescript: siTypescript,
  nodejs: siNodedotjs,
  bun: siBun,
  deno: siDeno,
  npm: siNpm,
  php: siPhp,
  laravel: siLaravel,
  django: siDjango,
  fastapi: siFastapi,
  spring: siSpring,
  cpp: siCplusplus,
  swift: siSwift,
  kotlin: siKotlin,
  flutter: siFlutter,
  android: siAndroid,
  apple: siApple,
  react: siReact,
  nextjs: siNextdotjs,
  vite: siVite,
  tailwind: siTailwindcss,
  graphql: siGraphql,
  stripe: siStripe,
  chrome: siGooglechrome,
  youtube: siYoutube,
  anthropic: siAnthropic,
  claude: siClaude,
  gemini: siGooglegemini,
  ollama: siOllama,
  huggingface: siHuggingface,
  pytorch: siPytorch,
  tensorflow: siTensorflow,
} as const;
const WORDMARK_LOGOS = {
  aws: {text: 'aws', hex: 'FF9900'},
  azure: {text: 'Azure', hex: '0089D6'},
  dynamodb: {text: 'DDB', hex: '527FFF'},
  openai: {text: 'AI', hex: '10A37F'},
  java: {text: 'Java', hex: 'E76F00'},
} as const;
export type LogoName = keyof typeof SI_LOGOS | keyof typeof WORDMARK_LOGOS;
export const SI: Partial<Record<LogoName, {path: string; hex: string}>> = SI_LOGOS;
export const WORDMARK: Partial<Record<LogoName, {text: string; hex: string}>> = WORDMARK_LOGOS;

export const brandHex = (name: LogoName) => `#${SI[name]?.hex ?? WORDMARK[name]?.hex ?? '5FD4FF'}`;

/** Brand colour for borders and glows on navy: dark brands are lifted towards white so they still read. */
export const brandColor = (name: LogoName) => {
  const n = parseInt(brandHex(name).slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  const lum = (0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2]) / 255;
  if (lum >= 0.45) return brandHex(name);
  const k = lum < 0.15 ? 0.85 : 0.45;
  return `#${ch.map((v) => Math.round(v + (255 - v) * k).toString(16).padStart(2, '0')).join('')}`;
};

/** A logo in its true brand colour (it sits on a light app-icon tile). */
export const Logo: React.FC<{name: LogoName; size: number; color?: string}> = ({name, size, color}) => {
  const c = color ?? brandHex(name);
  const si = SI[name];
  if (si) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" style={{display: 'block'}}>
        <path d={si.path} fill={c} />
      </svg>
    );
  }
  const wm = WORDMARK[name];
  return (
    <div style={{width: size, height: size, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: size * (wm && wm.text.length > 3 ? 0.36 : 0.46), letterSpacing: '-0.02em', color: c, lineHeight: 1}}>
      {wm?.text}
      {name === 'aws' ? (
        <svg width={size * 0.7} height={size * 0.2} viewBox="0 0 30 8" style={{display: 'block', marginTop: size * 0.02}}>
          <path d="M2 2c8 5 18 5 25 0M23 1l4 1-2 3.5" fill="none" stroke={c} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : null}
    </div>
  );
};

/** Logo (preferred) or line icon in a soft tile; the logo settles in with a small turn. */
export const Badge: React.FC<{now: number; at?: number; logo?: LogoName; icon?: IconName; color: string; box: number; glyph: number; radius: number; override?: string}> = ({now, at, logo, icon, color, box, glyph, radius, override}) => {
  const k = ap(now, at, 0.55);
  // Logos sit on a light app-icon tile so every brand colour (PostgreSQL blue, Kafka black) shows true.
  const tile = logo
    ? {background: 'linear-gradient(160deg, #FFFFFF, #E4E9F2)', border: `1px solid ${override ?? '#FFFFFF'}`, boxShadow: `0 ${3 * (box / 50)}px ${10 * (box / 50)}px rgba(0,0,0,0.35)`}
    : {background: `${color}1f`, border: `1px solid ${color}40`};
  return (
    <div style={{flexShrink: 0, width: box, height: box, borderRadius: radius, ...tile, display: 'flex', alignItems: 'center', justifyContent: 'center', scale: `${0.7 + 0.3 * k}`, rotate: `${(1 - k) * -14}deg`}}>
      {logo ? <Logo name={logo} size={glyph * 0.86} color={override} /> : <Icon name={icon ?? 'box'} size={glyph} color={color} />}
    </div>
  );
};

/** Small kicker + title at the top-left of the content box. */
export const Header: React.FC<{now: number; ctx: BeatContext; kicker?: string; title?: string; at?: number; align?: 'left' | 'center'}> = ({now, ctx, kicker, title, at, align = 'left'}) => {
  const L = useLayout();
  const u = L.u;
  const t0 = at ?? ctx.beat.start;
  const k = ap(now, t0 - 0.1, 0.4);
  const t = ap(now, t0 + 0.05, 0.55);
  if (!kicker && !title) return null;
  return (
    <div style={{position: 'absolute', left: ctx.box.x, top: ctx.box.y + 6 * u, width: ctx.box.w, textAlign: align}}>
      {kicker ? (
        <div style={{fontFamily: FONT, fontWeight: 700, fontSize: L.type.kicker * u, letterSpacing: L.type.kicker * u * 0.16, textTransform: 'uppercase', color: COLORS.amber, opacity: k, marginBottom: 10 * u}}>
          {kicker}
        </div>
      ) : null}
      {title ? (
        // One line when it fits; long titles shrink (never below 34 px) and only then wrap.
        <div style={{fontFamily: FONT, fontWeight: 800, fontSize: Math.max(34 * u, fitFont(title, ctx.box.w, 46 * u, 800)), lineHeight: 1.1, letterSpacing: TRACK_TIGHT, color: COLORS.text, opacity: t, translate: `0 ${(1 - t) * 18 * u}px`}}>{title}</div>
      ) : null}
    </div>
  );
};

/** Node scale: diagram boxes and their type, sized for reading on a phone. */
export const NS = 1.18;
