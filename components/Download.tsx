import Installers from '@/components/Installers';
import type { Copy } from '@/lib/copy';

const ANDROID = 'https://github.com/Yahel0506/Auden/releases/latest/download';
const APKS = [`${ANDROID}/Auden.apk`, `${ANDROID}/AudenTV.apk`, `${ANDROID}/AudenWear.apk`];
const MAC = ['/get/mac-arm64', '/get/mac-x64'];
const LINUX = ['/get/linux-deb', '/get/linux-rpm', '/get/linux-appimage'];

export default function Download({ t }: { t: Copy }) {
  const d = t.download;
  const { mac, linux } = d.desktop;
  return (
    <section className="download ambient" id={t.ids.download}>
      <div className="wrap">
        <div className="orbwrap"><canvas data-orb="bright" aria-hidden="true" /></div>
        <h2>{d.h2}</h2>
        <p className="lede">{d.lede}</p>
        <div className="blocks">
          <div className="block slab">
            <h3><svg aria-hidden="true"><use href="#android" /></svg>Android</h3>
            {d.android.map((a, i) => (
              <a key={a.name} className="get" href={APKS[i]}>
                <span>{a.name}<small>{a.text}</small></span>
                <svg aria-hidden="true"><use href="#down" /></svg>
              </a>
            ))}
          </div>
          <div className="block slab">
            <h3><svg aria-hidden="true"><use href="#desktop" /></svg>Desktop</h3>
            <a className="get" href="/get/windows">
              <span>Windows (.exe)<small>{d.desktop.windows}</small></span>
              <svg aria-hidden="true"><use href="#down" /></svg>
            </a>
            <Installers
              label="MacOS (.dmg)" note={mac.note} title={mac.title} message={mac.message} cancel={d.cancel}
              options={mac.options.map((o, i) => ({ ...o, href: MAC[i] }))}
            />
            <Installers
              label="Linux (.deb, .rpm, .AppImage)" note={linux.note} title={linux.title} message={linux.message} cancel={d.cancel}
              options={linux.options.map((o, i) => ({ ...o, href: LINUX[i] }))}
            />
          </div>
        </div>
        <p className="note">{d.note}</p>
      </div>
    </section>
  );
}
