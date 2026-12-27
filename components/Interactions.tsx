'use client';

import { useEffect } from 'react';
import { initDjBanner } from '@/lib/djBanner';
import { initScene } from '@/lib/scene';
import type { Copy } from '@/lib/copy';

/** Starts every animation once the page's markup is on screen, and stops them on unmount. */
export default function Interactions({ js }: { js: Copy['js'] }) {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stops = [initScene(reduce), initDjBanner(reduce, js.djLines)];
    return () => stops.forEach((stop) => stop());
  }, [js]);
  return null;
}
