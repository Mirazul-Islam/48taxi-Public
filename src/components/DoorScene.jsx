import { useEffect, useRef, useState } from 'react';
import { Pic, BookButton, CallButton, WhatsAppButton, Icon } from './ui.jsx';
import sequence from '../data/door-sequence.json';
import { scrollToY } from '../lib/motion.js';

/* ==========================================================================
   Scroll-driven "chauffeur opens the door" scene.

   The section is several screens tall and its content is pinned (sticky), so
   scrolling scrubs a timeline instead of moving the page:

     1. the camera eases in on the chauffeur's hand on the handle
     2. the door swings open towards you in 3D and warm light spills out
     3. the camera flies into the open door and the booking call-to-action lands

   Two renderers share the same timeline and captions:
   - Frame sequence (Apple-style): if `src/data/door-sequence.json` lists frames
     (made from an AI video with `npm run frames -- clip.mp4`), they are painted
     on a <canvas>, one frame per scroll position.
   - Built-in 3D door: otherwise, the existing photo is cut along the door seam
     and the door panel is rotated in CSS 3D. No extra downloads.

   Reduced motion: no pinning, just the photo and the call to action.
   ========================================================================== */

const AR = 1279 / 854; // chauffeur-door photo
const FOCUS_X = 0.64; // keep the hand on the handle in view on narrow screens
// Door panel outline on the photo (percent of width / height), traced along the seam and window chrome.
const DOOR = 'polygon(67.4% 100%, 61.8% 91.3%, 54.7% 82%, 48.5% 73.8%, 43.2% 65%, 39.5% 56.2%, 37.4% 48%, 37.5% 44.3%, 41.3% 37.7%, 46.9% 30.7%, 54.7% 24.1%, 64.1% 18.7%, 74.3% 14.2%, 81.7% 11.7%, 80.5% 0%, 100% 0%, 100% 100%)';
const OPENING = { x: 0.6, y: 0.56 }; // where the camera flies in (centre of the door opening)

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (p, a, b) => clamp((p - a) / (b - a));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeIn = (t) => t * t * t;
const mix = (a, b, t) => a + (b - a) * t;

// Caption windows on the 0..1 timeline: [fade in start, fully in, start out, fully out]
const CAPS = [
  [-1, 0, 0.16, 0.24],
  [0.3, 0.38, 0.56, 0.64],
  [0.8, 0.9, 2, 2],
];
const capAmount = (p, [a, b, c, d]) => (p < b ? seg(p, a, b) : 1 - seg(p, c, d));

function coverBox(vw, vh, ar, fx) {
  const w = Math.max(vw, vh * ar);
  const h = w / ar;
  const left = clamp(vw / 2 - fx * w, vw - w, 0);
  return { w, h, left, top: (vh - h) / 2 };
}

export default function DoorScene() {
  const root = useRef(null);
  const els = useRef({});
  const [mode, setMode] = useState('scene'); // 'scene' | 'still'
  const frames = sequence.frames > 0;
  const $ = (k) => (el) => { els.current[k] = el; };

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setMode('still'); return undefined; }
    const e = els.current;
    const sec = root.current;
    const html = document.documentElement;
    let vw = 0;
    let vh = 0;
    let box = null;
    let running = false;
    let raf = 0;
    let last = -1;
    let shown = -1; // eased progress: follows the scroll position a touch behind so wheel steps glide
    let then = 0;
    let insideOn = false;

    /* ---------- optional frame sequence ---------- */
    const imgs = [];
    let ctx = null;
    let drawn = -1;
    const loadFrames = () => {
      if (!frames || imgs.length) return;
      const set = vw < 768 && sequence.mobile ? sequence.mobile : sequence.desktop;
      const pad = (n) => String(n).padStart(3, '0');
      // Load every 8th frame first so the whole scrub is roughly covered quickly, then fill in.
      const order = [];
      for (let step = 8; step >= 1; step = Math.floor(step / 2)) {
        for (let i = 0; i < sequence.frames; i += step) if (!order.includes(i)) order.push(i);
        if (step === 1) break;
      }
      order.forEach((i) => {
        const im = new Image();
        im.decoding = 'async';
        im.src = `${set.dir}${pad(i + 1)}.${sequence.ext}`;
        im.onload = () => { drawn = -1; last = -1; };
        imgs[i] = im;
      });
    };
    const nearestLoaded = (i) => {
      for (let d = 0; d < sequence.frames; d++) {
        if (imgs[i - d]?.complete && imgs[i - d].naturalWidth) return imgs[i - d];
        if (imgs[i + d]?.complete && imgs[i + d].naturalWidth) return imgs[i + d];
      }
      return null;
    };
    const paint = (i) => {
      if (!ctx || i === drawn) return;
      const im = nearestLoaded(i);
      if (!im) return;
      const c = e.canvas;
      const b = coverBox(c.width, c.height, im.naturalWidth / im.naturalHeight, sequence.focusX ?? 0.5);
      ctx.drawImage(im, b.left, b.top, b.w, b.h);
      if (im === imgs[i]) drawn = i;
    };

    const layout = (force) => {
      const w = window.innerWidth;
      const h = e.sticky.clientHeight || window.innerHeight;
      // Phones fire resize when the address bar slides in and out; the pinned screen (100svh) doesn't change, so skip.
      if (!force && w === vw && h === vh) return;
      vw = w;
      vh = h;
      box = coverBox(vw, vh, AR, FOCUS_X);
      if (e.stage) Object.assign(e.stage.style, { width: `${box.w}px`, height: `${box.h}px`, left: `${box.left}px`, top: `${box.top}px` });
      if (frames && e.canvas) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        e.canvas.width = Math.round(vw * dpr);
        e.canvas.height = Math.round(vh * dpr);
        ctx = e.canvas.getContext('2d');
        drawn = -1;
      }
      last = -1;
    };

    const render = (p) => {
      /* camera: slow push on the handle, then a fast dolly through the open door */
      const push = ease(seg(p, 0, 0.42));
      const fly = easeIn(seg(p, 0.62, 0.95));
      const scale = mix(1, 1.12, push) * mix(1, 2.6, fly);
      if (e.cam && box) {
        // Zoom about a moving point, written as one transform (no per-frame transform-origin change).
        const ox = box.left + box.w * mix(FOCUS_X, OPENING.x, seg(p, 0.3, 0.7));
        const oy = box.top + box.h * mix(0.52, OPENING.y, seg(p, 0.3, 0.7));
        const k = 1 - scale;
        e.cam.style.transform = `translate3d(${(ox * k).toFixed(1)}px, ${(oy * k).toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
      }

      if (frames) {
        paint(Math.round(seg(p, 0, 0.82) * (sequence.frames - 1)));
      } else {
        /* door swings towards the viewer on its front hinge */
        const open = ease(seg(p, 0.26, 0.7));
        if (e.door) {
          e.door.style.transform = `rotateY(${(open * 58).toFixed(2)}deg)`;
          e.shade.style.opacity = (open * 0.75).toFixed(3);
        }
        // The cabin sits exactly behind the closed door: switch it on once (one repaint), never fade it per frame.
        if (e.inside && (open > 0.004) !== insideOn) { insideOn = !insideOn; e.inside.style.visibility = insideOn ? 'visible' : 'hidden'; }
        if (e.spill) e.spill.style.opacity = (open * 0.85).toFixed(3);
      }

      /* light floods the frame as we pass through the door */
      if (e.flood) e.flood.style.opacity = seg(p, 0.7, 0.92).toFixed(3);
      /* top fade continues the hero above; vignette lifts as the scene starts */
      if (e.veil) e.veil.style.opacity = (1 - seg(p, 0, 0.1)).toFixed(3);

      CAPS.forEach((w, i) => {
        const c = e[`cap${i}`];
        if (!c) return;
        const a = capAmount(p, w);
        c.style.opacity = a.toFixed(3);
        c.style.transform = `translate3d(0, ${((1 - a) * (p < w[1] ? 30 : -30)).toFixed(1)}px, 0)`;
        c.style.visibility = a < 0.01 ? 'hidden' : 'visible';
      });
      if (e.bar) e.bar.style.transform = `scaleX(${p.toFixed(4)})`;
      if (e.hint) e.hint.style.opacity = (1 - seg(p, 0.02, 0.1)).toFixed(3);
      if (e.skip) {
        const off = p > 0.78;
        e.skip.style.opacity = off ? '0' : '1';
        e.skip.style.visibility = off ? 'hidden' : 'visible';
      }
    };

    const progress = () => {
      const r = sec.getBoundingClientRect();
      return clamp(-r.top / Math.max(1, r.height - vh));
    };
    const tick = (now) => {
      const target = progress();
      const dt = then ? Math.min(0.05, (now - then) / 1000) : 0.016;
      then = now;
      // Ease towards the scroll position (~60 ms behind) so touch and notched wheels glide. Not when Lenis
      // already smooths the scroll (desktop), and big jumps (links, refresh mid-page) snap.
      if (shown < 0 || Math.abs(target - shown) > 0.3 || html.classList.contains('lenis')) shown = target;
      else shown += (target - shown) * (1 - Math.exp(-dt / 0.06));
      if (Math.abs(target - shown) < 0.0003) shown = target;
      if (Math.abs(shown - last) > 0.0002) { render(shown); last = shown; }
      raf = running ? requestAnimationFrame(tick) : 0;
    };
    const start = () => { if (!running) { running = true; then = 0; raf = requestAnimationFrame(tick); } };
    const stop = () => { running = false; cancelAnimationFrame(raf); };

    e.cam.style.transformOrigin = '0 0';
    layout(true);
    shown = progress();
    render(shown);
    sec.classList.add('door-live');
    // Only animate (and only download frames) while the scene is on or near the screen.
    const io = new IntersectionObserver(([en]) => {
      if (en.isIntersecting) { loadFrames(); start(); } else stop();
    }, { rootMargin: '50% 0px 50% 0px' });
    io.observe(sec);
    const onResize = () => { layout(); last = -1; };
    window.addEventListener('resize', onResize);
    return () => { io.disconnect(); stop(); window.removeEventListener('resize', onResize); };
  }, [frames]);

  // Jump straight to the end of the scene, where the booking buttons are.
  const skip = () => {
    const sec = root.current;
    if (!sec) return;
    const end = sec.getBoundingClientRect().top + window.scrollY + sec.offsetHeight - (els.current.sticky?.clientHeight || window.innerHeight);
    scrollToY(end);
  };

  if (mode === 'still') {
    return (
      <section className="relative isolate overflow-hidden py-28" aria-labelledby="door-title">
        <div className="absolute inset-0 -z-10">
          <Pic name="chauffeur-door" alt="" sizes="100vw" className="block h-full w-full" imgClass="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-paper/75" />
        </div>
        <div className="wrap">
          <Final />
        </div>
      </section>
    );
  }

  return (
    <section ref={root} className="door-scene relative h-[250vh] sm:h-[290vh]" aria-labelledby="door-title">
      <div ref={$('sticky')} className="sticky top-0 h-[100svh] overflow-hidden bg-black">
        {/* camera */}
        <div ref={$('cam')} className="absolute inset-0 will-change-transform">
          {frames ? (
            <canvas ref={$('canvas')} className="absolute inset-0 h-full w-full" aria-hidden="true" />
          ) : (
            <div ref={$('stage')} className="door-stage absolute" aria-hidden="true">
              <Pic name="chauffeur-door" alt="" sizes="100vw" className="absolute inset-0 block h-full w-full" imgClass="h-full w-full object-cover" />
              {/* what you see through the opening: warm cabin light */}
              <div ref={$('inside')} className="door-inside invisible absolute inset-0 overflow-hidden" style={{ clipPath: DOOR }}>
                <Pic name="door-cabin" alt="" sizes="60vw" className="absolute inset-y-0 left-[30%] right-0 block" imgClass="door-cabin h-full w-full object-cover" />
                <div className="door-glow absolute inset-0" />
              </div>
              {/* the door panel itself, hinged on its front (right) edge */}
              <div className="door-pivot absolute inset-0">
                <div ref={$('door')} className="door-panel absolute inset-0" style={{ clipPath: DOOR }}>
                  <Pic name="chauffeur-door" alt="" sizes="100vw" className="absolute inset-0 block h-full w-full" imgClass="h-full w-full object-cover" />
                  <div ref={$('shade')} className="door-shade absolute inset-0 bg-gradient-to-r from-black via-black/70 to-black/10 opacity-0" />
                </div>
              </div>
              <div ref={$('spill')} className="door-spill pointer-events-none absolute inset-0 opacity-0" />
            </div>
          )}
          <div ref={$('flood')} className="door-flood pointer-events-none absolute inset-0 opacity-0" />
        </div>

        {/* readability gradients (not scaled with the camera) */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/30" />
        <div ref={$('veil')} className="door-veil pointer-events-none absolute inset-0 bg-gradient-to-b from-paper via-paper/60 to-paper/10" />

        {/* captions */}
        <div className="wrap pointer-events-none absolute inset-x-0 bottom-0 top-0">
          <div ref={$('cap0')} className="door-cap absolute bottom-[18%] left-5 right-5 max-w-xl sm:left-8">
            <p className="eyebrow">The 48 arrival</p>
            <p className="display mt-4 text-[2.6rem] text-white sm:text-6xl">Your chauffeur is <em>already waiting.</em></p>
          </div>
          <div ref={$('cap1')} className="door-cap absolute bottom-[18%] left-5 right-5 max-w-xl sm:left-8">
            <p className="eyebrow">Door held · bags loaded</p>
            <p className="display mt-4 text-[2.6rem] text-white sm:text-6xl">On time, <em>every time.</em> Even at 5 a.m.</p>
          </div>
          <div ref={$('cap2')} className="door-cap door-final pointer-events-auto absolute inset-x-5 bottom-28 sm:inset-x-8 sm:inset-y-0 sm:flex sm:flex-col sm:justify-center">
            <Final />
          </div>
        </div>

        {/* progress + scroll hint */}
        <div className="absolute inset-x-0 bottom-0 h-[2px] bg-white/10"><div ref={$('bar')} className="h-full origin-left scale-x-0 bg-brand-700" /></div>
        <button
          ref={$('skip')}
          type="button"
          onClick={skip}
          className="door-skip absolute bottom-24 right-5 sm:bottom-6 z-10 inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/20 bg-black/40 px-4 text-xs font-semibold uppercase tracking-[0.2em] text-white/85 transition-opacity duration-300 hover:bg-black/60 hover:text-white sm:right-8"
        >
          Skip <Icon name="arrowDown" className="h-3.5 w-3.5" />
        </button>
        <p ref={$('hint')} className="door-hint pointer-events-none absolute bottom-8 left-1/2 -translate-x-1/2 text-[11px] font-semibold uppercase tracking-[0.3em] text-ink-2">Scroll</p>
      </div>
    </section>
  );
}

function Final() {
  return (
    <div className="mx-auto max-w-3xl text-center">
      <p className="eyebrow justify-center">Your ride is ready</p>
      <h2 id="door-title" className="display mt-4 text-[2.6rem] text-white sm:mt-5 sm:text-7xl lg:text-[6rem]">Step in. <em>We’ll take it from here.</em></h2>
      <p className="lede mx-auto mt-4 max-w-lg text-ink sm:mt-6">Upfront prices, flight tracking and a driver who knows Halifax. Book in a minute, any hour.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3 sm:mt-9">
        <BookButton>Book your ride</BookButton>
        {/* phones already have Call and WhatsApp in the bar at the bottom of the screen */}
        <div className="hidden gap-3 sm:contents">
          <CallButton />
          <WhatsAppButton />
        </div>
      </div>
    </div>
  );
}

