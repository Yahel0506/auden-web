import type { Copy } from '@/lib/copy';

const SHOTS = ['/img/library-clean.jpg', '/img/library-yours.jpg', '/img/library-offline.jpg'];

export default function Library({ t }: { t: Copy }) {
  const l = t.library;
  return (
    <section id={t.ids.library} style={{paddingTop: 60, scrollMarginTop: 50}}>
      <div className="wrap">
        <div className="head">
          <h2>{l.h2a} <span className="dim">{l.h2b}</span></h2>
        </div>
        <ul className="shots">
          {l.shots.map((s, i) => (
            <li key={s.word}>
              <div className="phone"><div className="screen"><img src={SHOTS[i]} alt={s.alt} loading="lazy" /><span className="sheen" /></div></div>
              <h3>{s.word}</h3>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
