'use client';

import { useRef } from 'react';
import type { MouseEvent } from 'react';

export type Installer = { name: string; text: string; href: string };

type Props = { label: string; note: string; title: string; message: string; cancel: string; options: Installer[] };

/** The app's alert spring (GlassMorph.kt: damping 0.8, response 0.7 x 0.7 s), sampled over 620 ms. */
const SPRING =
  'linear(0,0.064,0.206,0.372,0.533,0.672,0.783,0.867,0.927,0.967,0.992,1.006,1.013,1.015,1.014,1.012,1.01,1.007,1.005,1.004,1)';
const OPEN_MS = 620;
/** Going back takes 0.6 of coming (MorphAlert.kt, CLOSING). */
const CLOSE_MS = OPEN_MS * 0.6;

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * A download button with more than one installer behind it: it opens them in the app's alert (GlassAlertDialog.kt and
 * AlertRows.kt), which grows out of the button and goes back into it. A native <dialog>, so focus stays inside, Escape
 * closes it and focus returns to the button; a press outside closes it too.
 */
export default function Installers({ label, note, title, message, cancel, options }: Props) {
  const button = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const leaving = useRef(false);

  /** The alert as it is where it comes out of the button. */
  function atButton(): Keyframe {
    const from = button.current!.getBoundingClientRect();
    const to = dialog.current!.getBoundingClientRect();
    const x = from.left + from.width / 2 - (to.left + to.width / 2);
    const y = from.top + from.height / 2 - (to.top + to.height / 2);
    return { transform: `translate(${x}px, ${y}px) scale(${Math.min(0.6, from.height / to.height)})`, opacity: 0 };
  }

  function open() {
    const el = dialog.current!;
    if (el.open) return;
    el.showModal();
    if (reduced()) return;
    el.animate([atButton(), { opacity: 1, offset: 0.25 }, { transform: 'none', opacity: 1 }], { duration: OPEN_MS, easing: SPRING });
  }

  function close() {
    const el = dialog.current!;
    if (!el.open || leaving.current) return;
    if (reduced()) return el.close();
    leaving.current = true;
    el.classList.add('leaving');
    const back = el.animate([{ transform: 'none', opacity: 1 }, atButton()], { duration: CLOSE_MS, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' });
    const done = () => {
      el.close();
      back.cancel();
      el.classList.remove('leaving');
      leaving.current = false;
    };
    back.finished.then(done, done);
  }

  function pressed(event: MouseEvent<HTMLDialogElement>) {
    if (event.target !== event.currentTarget) return;
    const box = event.currentTarget.getBoundingClientRect();
    const inside = event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
    if (!inside) close();
  }

  return (
    <>
      <button ref={button} type="button" className="get" aria-haspopup="dialog" onClick={open}>
        <span>{label}<small>{note}</small></span>
        <svg aria-hidden="true"><use href="#more" /></svg>
      </button>
      <dialog
        ref={dialog}
        className="alert slab"
        aria-label={title}
        onClick={pressed}
        onCancel={(event) => { event.preventDefault(); close(); }}
      >
        <div className="alert-head">
          <h3>{title}</h3>
          <p>{message}</p>
        </div>
        <div className="alert-body">
          {options.map((o) => (
            <a key={o.href} className="get" href={o.href} onClick={close}>
              <span>{o.name}<small>{o.text}</small></span>
              <svg aria-hidden="true"><use href="#down" /></svg>
            </a>
          ))}
        </div>
        <button type="button" className="alert-action" onClick={close}>{cancel}</button>
      </dialog>
    </>
  );
}
