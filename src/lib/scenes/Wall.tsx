import {AbsoluteFill} from 'remotion';
import {fitFont} from '../measure';
import {EASE_IN_OUT, rand} from '../motions';
import {COLORS, FONT, glass, useLayout} from '../theme';
import type {CustomScene} from '../types';
import {ap, Badge, Icon, useNow} from './kit';
import type {IconName, LogoName} from './kit';

/* ───────────────────────── Wall: hundreds of services → three building blocks ───────────────────────── */

const SERVICE_WORDS = ['Lambda', 'S3', 'EC2', 'RDS', 'SQS', 'SNS', 'Kinesis', 'Glue', 'Athena', 'Aurora', 'Fargate', 'Cognito', 'Pub/Sub', 'BigQuery', 'Cloud Run', 'Spanner', 'Firestore', 'GKE', 'Functions', 'Cosmos DB', 'Blob', 'AKS', 'Event Grid', 'Service Bus', 'CloudFront', 'Route 53', 'DynamoDB', 'Step Functions', 'EKS', 'Redshift', 'Bigtable', 'Dataflow', 'App Engine', 'Logic Apps', 'Key Vault', 'Synapse'];

export const Wall: CustomScene = ({ctx, props}) => {
  // `words`: the crowd of small tiles that collapses into the blocks (default: cloud service names).
  const P = props as {collapseAt: number; blocks: Array<{text: string; icon: IconName; at: number}>; providers?: Array<{text: string; at: number; logo?: LogoName}>; words?: string[]};
  const WORDS = P.words ?? SERVICE_WORDS;
  const L = useLayout();
  const u = L.u;
  const now = useNow(ctx);
  const {box} = ctx;
  const t0 = ctx.beat.start;
  const col = ap(now, P.collapseAt, 1.1, EASE_IN_OUT);
  const cols = 9;
  const tw = (box.w - (cols - 1) * 12 * u) / cols;
  const th = 58 * u;
  const blockW = 400 * u;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: box.x, top: box.y + 10 * u, width: box.w, display: 'flex', justifyContent: 'center', gap: 28 * u}}>
        {(P.providers ?? []).map((p, i) => (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 12 * u, fontFamily: FONT, fontWeight: 800, fontSize: 30 * u, color: COLORS.text, opacity: ap(now, p.at, 0.4) * (1 - col * 0.6)}}>
            {p.logo ? <Badge now={now} at={p.at} logo={p.logo} color={COLORS.cyan} box={50 * u} glyph={34 * u} radius={12 * u} /> : null}
            {p.text}
          </div>
        ))}
      </div>
      {WORDS.map((w, i) => {
        const r = Math.floor(i / cols);
        const c = i % cols;
        const x0 = box.x + c * (tw + 12 * u);
        const y0 = box.y + 90 * u + r * (th + 12 * u);
        const target = P.blocks[i % 3];
        const bi = i % 3;
        const bx = box.x + box.w / 2 + (bi - 1) * (blockW + 40 * u) - tw / 2;
        const by = box.y + box.h * 0.55 - th / 2;
        const v = ap(now, t0 + 0.2 + rand(i) * 2.4, 0.35);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x0 + (bx - x0) * col,
              top: y0 + (by - y0) * col,
              width: tw,
              height: th,
              opacity: v * (1 - col),
              ...glass(u, COLORS.cyan, 0.8),
              borderRadius: 10 * u,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: FONT,
              fontWeight: 600,
              fontSize: fitFont(w, tw - 16 * u, 19 * u, 600),
              color: COLORS.muted,
              whiteSpace: 'nowrap',
              scale: `${1 - col * 0.5}`,
            }}
          >
            {target ? w : w}
          </div>
        );
      })}
      <div style={{position: 'absolute', left: box.x, width: box.w, top: box.y + box.h * 0.55 - 110 * u, display: 'flex', justifyContent: 'center', gap: 40 * u}}>
        {P.blocks.map((b, i) => {
          const v = ap(now, Math.max(b.at, P.collapseAt + 0.6), 0.5);
          return (
            <div key={i} style={{...glass(u, COLORS.amber), width: blockW, height: 220 * u, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18 * u, opacity: v, scale: `${0.8 + 0.2 * v}`}}>
              <Icon name={b.icon} size={64 * u} color={COLORS.amber} />
              <div style={{fontFamily: FONT, fontWeight: 800, fontSize: fitFont(b.text, blockW - 40 * u, 40 * u, 800), color: COLORS.text, whiteSpace: 'nowrap'}}>{b.text}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

