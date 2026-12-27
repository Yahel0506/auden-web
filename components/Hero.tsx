import LogoVideo from '@/components/LogoVideo';
import type { Copy } from '@/lib/copy';

export default function Hero({ t }: { t: Copy }) {
  const h = t.hero;
  return (
    <section className="hero" style={{paddingBottom: 0}}>
      <div className="wrap">
        <div className="logo-stage" aria-hidden="false"><LogoVideo label={h.logoAlt} /><svg className="logo-still" aria-hidden="true"><use href="#logo" /></svg></div>
        <h1 className="sr-only">Auden</h1>
        <div className="ctas rise">
          <a className="pill white" href={`#${t.ids.download}`}><svg aria-hidden="true"><use href="#down" /></svg>Get Auden</a>
          <a className="pill glass slab" href="https://github.com/Yahel0506/Auden" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#gh" /></svg>Star on GitHub</a>
        </div>
      </div>
      <div className="stage" id="stage" aria-label={h.stage}>
        <div className="phone p-left" data-fan={-1}><div className="screen"><img src="/img/player.jpg" alt={h.altLeft} /><span className="sheen" /></div></div>
        <div className="phone p-mid" data-fan={0}><div className="screen"><img src="/img/home.jpg" alt={h.altMid} /><span className="sheen" /></div></div>
        <div className="phone p-right" data-fan={1}><div className="screen"><img src="/img/library.jpg" alt={h.altRight} /><span className="sheen" /></div></div>
        <div className="stage-fade" aria-hidden="true" />
      </div>
    </section>
  );
}
