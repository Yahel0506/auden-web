import type { Copy } from '@/lib/copy';

/**
 * The services a library can be brought over from, each under its owner's own artwork, uncut and uncoloured:
 * YouTube Music and Tidal from their icon on Google Play, Spotify from developer.spotify.com/documentation/design (on
 * white, with the clear space it asks for), Apple Music from Apple's identity guidelines (the default icon).
 */
const SERVICES = [
  { key: 'ytm', name: 'YouTube Music', logo: '/icons/youtube-music.webp' },
  { key: 'spotify', name: 'Spotify', logo: '/icons/spotify.webp' },
  { key: 'apple', name: 'Apple Music', logo: '/icons/apple-music.webp' },
  { key: 'tidal', name: 'Tidal', logo: '/icons/tidal.webp' },
] as const;

export default function Services({ t }: { t: Copy }) {
  const s = t.services;
  return (
    <section className="services ambient" id={t.ids.services}>
      <div className="wrap">
        <div className="head">
          <h2>{s.h2a} <span className="dim">{s.h2b}</span></h2>
          <p>{s.lede}</p>
        </div>
        <ul className="svc-grid" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {SERVICES.map(({ key, name, logo }) => (
            <li className="svc slab" key={key}><img className="mark" src={logo} alt="" width={68} height={68} /><b>{name}</b><small>{s.items[key]}</small></li>
          ))}
        </ul>
        <div className="svc-more">
          {s.more.map((m) => <span key={m}>{m}</span>)}
        </div>
      </div>
    </section>
  );
}
