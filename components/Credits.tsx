import type { Copy } from '@/lib/copy';

/** Where Auden comes from. The logo is BitChord's own file, as it is in its repository (app/src/main/assets/Logo.svg). */
export default function Credits({ t }: { t: Copy }) {
  const c = t.credits;
  return (
    <section className="credits" id={t.ids.credits}>
      <div className="wrap">
        <h2 className="sr-only">{c.heading}</h2>
        <a className="credit slab" href="https://github.com/kushagrasinghx/BitChord" target="_blank" rel="noopener">
          <img src="/icons/bitchord.svg" alt={c.logo} width={56} height={56} />
          <p>{c.text}</p>
          <span className="arr" aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  );
}
