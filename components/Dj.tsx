import type { CSSProperties } from 'react';
import type { Copy } from '@/lib/copy';

export default function Dj({ t }: { t: Copy }) {
  const d = t.dj;
  const lines = t.js.djLines;
  return (
    <section className="dj" id={t.ids.dj}>
      <div className="wrap">
        <div className="head">
          <h2>{d.h2a} <span className="dim">{d.h2b}</span></h2>
        </div>
        <div className="dj-banner" id="dj-banner" role="img" aria-label={`Auden DJ: ${lines.join('. ')}`}>
          <canvas className="mesh" />
          <canvas className="ring" />
          <p id="dj-say">{lines[0].split(' ').map((w) => [<span key={w} className="in">{w}</span>, ' '])}</p>
        </div>
        <div className="visual">
          <div className="phone" id="dj-phone" style={{ '--w': '290px' } as CSSProperties}><div className="screen"><img src="/img/dj.jpg" alt={d.alt} /><span className="sheen" /></div></div>
        </div>
      </div>
    </section>
  );
}
