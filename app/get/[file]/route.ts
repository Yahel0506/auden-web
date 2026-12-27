import { NextResponse } from 'next/server';

/**
 * Fixed links to the newest Auden Desktop installers.
 *
 * Their file names carry the version (Auden-0.1.0-win-x64.exe), so a link straight to GitHub would break with the next
 * release. This asks GitHub which release is the latest and sends the visitor to that one's file. If the file is not
 * there (a release whose installers are still being built, or a renamed file), it falls back to the releases page.
 */

const REPO = 'https://github.com/Yahel0506/Auden-PC';

/** electron-builder's names, from `artifactName` in Auden-PC's desktop/electron-builder.yml. */
const FILES: Record<string, string> = {
  windows: 'win-x64.exe',
  'mac-arm64': 'mac-arm64.dmg',
  'mac-x64': 'mac-x64.dmg',
  'linux-deb': 'linux-amd64.deb',
  'linux-rpm': 'linux-x86_64.rpm',
  'linux-appimage': 'linux-x86_64.AppImage',
};

/** The version a tag is built as: the Desktop workflow fills it out to three numbers (v1.10 is 1.10.0). */
function versionOf(tag: string): string {
  const version = tag.replace(/^v/, '');
  const dots = version.split('.').length - 1;
  return dots >= 2 ? version : version + '.0'.repeat(2 - dots);
}

const head = (url: string) => fetch(url, { method: 'HEAD', redirect: 'manual', cache: 'no-store' });

async function newest(suffix: string): Promise<string | null> {
  const latest = await head(`${REPO}/releases/latest`);
  const tag = latest.headers.get('location')?.split('/releases/tag/')[1];
  if (!tag) return null;
  const url = `${REPO}/releases/download/${tag}/Auden-${versionOf(decodeURIComponent(tag))}-${suffix}`;
  const file = await head(url);
  return file.status >= 200 && file.status < 400 ? url : null;
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const suffix = Object.hasOwn(FILES, file) ? FILES[file] : null;
  if (!suffix) return new NextResponse('Not found', { status: 404 });

  const url = await newest(suffix).catch(() => null);
  const response = NextResponse.redirect(url ?? `${REPO}/releases/latest`, 302);
  // Shared for five minutes, so a burst of downloads asks GitHub once; a miss is not kept.
  response.headers.set('Cache-Control', url ? 'public, max-age=0, s-maxage=300' : 'no-store');
  return response;
}
