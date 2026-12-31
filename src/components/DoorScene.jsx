import { useEffect, useRef, useState } from 'react';
import { Pic, BookButton, CallButton, WhatsAppButton, Icon } from './ui.jsx';
import sequence from '../data/door-sequence.json';
import { scrollToY } from '../lib/motion.js';
import { createDoorEdge } from '../lib/doorEdge.js';

/* ==========================================================================
   Scroll-driven "chauffeur opens the door" scene.

   The section is several screens tall and its content is pinned (sticky), so
   scrolling scrubs a timeline instead of moving the page:

     1. the camera eases in on the chauffeur's hand on the handle
     2. the door unlatches and swings open towards you in 3D, showing the rear cabin
     3. the camera flies through the opening and settles in the back seat, where the
        booking call-to-action lands

   Two renderers share the same timeline and captions:
   - Frame sequence (Apple-style): if `src/data/door-sequence.json` lists frames
     (made from an AI video with `npm run frames -- clip.mp4`), they are painted
     on a <canvas>, one frame per scroll position.
   - Built-in 3D door: otherwise, layered cut-outs of the chauffeur-door photo, back to front:
       rear-cabin   the back seat (moves less than the car, so the opening has depth)
       door-frame   the car with the door removed: painted frame, rubber seal, see-through opening
       door edge    latch, bolts, seals and trim, drawn in WebGL (lib/doorEdge.js)
       door-panel   the door skin and the hand, cut along the real shut line
     The untouched photo sits underneath and is what shows until the door starts to move.

   Reduced motion: no pinning, just the photo and the call to action.
   ========================================================================== */

const AR = 1279 / 854; // chauffeur-door photo
const FOCUS_X = 0.64; // keep the hand on the handle in view on narrow screens
const OPENING = { x: 0.53, y: 0.45 }; // where the camera flies in (clear of the open door on the right)
const HOLE = { x: 0.39, y: 0.07 }; // left and top limits of the see-through opening
const CABIN = { x: 0.35, y: 0.075, w: 0.93, fx: 0.55 }; // cabin's place on the photo; fx: focus once we are inside
const CABIN_AR = 1600 / 1067;
const SWING = 64; // degrees
const LENS = { x: 0.62, y: 0.48, depth: 1.35 }; // viewpoint for the swing, as shares of the photo (matches .door-pivot)

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (p, a, b) => clamp((p - a) / (b - a));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeSoft = (t) => t * t * (3 - 2 * t);
const easeIn = (t) => t * t * t;
const easeOut = (t) => 1 - (1 - t) * (1 - t);
const mix = (a, b, t) => a + (b - a) * t;

// Caption windows on the 0..1 timeline: [fade in start, fully in, start out, fully out]
const CAPS = [
  [-1, 0, 0.16, 0.24],
  [0.29, 0.36, 0.54, 0.62],
  [0.82, 0.92, 2, 2],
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
    let edge = null;
    let turned = -1;
    let turnedW = 0;
    let openOn = false;
    let ready = false; // the door stays shut until every layer has been decoded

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
      if (e.pivot) e.pivot.style.perspective = `${(box.w * LENS.depth).toFixed(1)}px`; // same lens on every screen size
      if (e.cabin) Object.assign(e.cabin.style, { width: `${box.w}px`, height: `${box.w / CABIN_AR}px` });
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
      const push = mix(1, 1.1, ease(seg(p, 0, 0.4)));
      const fly = easeIn(seg(p, 0.5, 0.9));
      const scale = push * mix(1, frames ? 2.6 : 5.5, fly);
      if (!box) return;
      // Zoom about a moving point, written as one transform (no per-frame transform-origin change).
      const aim = ease(seg(p, 0.2, 0.62));
      const ox = box.left + box.w * mix(FOCUS_X, OPENING.x, aim);
      const oy = box.top + box.h * mix(0.52, OPENING.y, aim);
      const place = (el, s) => { el.style.transform = `translate3d(${(ox * (1 - s)).toFixed(1)}px, ${(oy * (1 - s)).toFixed(1)}px, 0) scale(${s.toFixed(4)})`; };
      place(e.cam, scale);

      if (frames) {
        paint(Math.round(seg(p, 0, 0.82) * (sequence.frames - 1)));
      } else {
        /* the latch lets go, then the door swings towards the viewer on its front hinge */
        const open = ready ? 0.05 * easeOut(seg(p, 0.17, 0.23)) + 0.95 * easeSoft(seg(p, 0.2, 0.62)) : 0;
        e.door.style.transform = `rotateY(${(open * SWING).toFixed(2)}deg)`;
        const turn = Math.round(open * SWING * 100) / 100;
        if (edge && open > 0 && (turn !== turned || box.w !== turnedW)) {
          turned = turn;
          turnedW = box.w;
          edge.draw((turn * Math.PI) / 180, box.w, box.h);
        }
        e.shade.style.opacity = (open * 0.5).toFixed(3);
        e.spill.style.opacity = (open * 0.8).toFixed(3);
        // Swap the plain photo for the cut-out layers once, when the door starts to move.
        if ((open > 0) !== openOn) { openOn = !openOn; sec.classList.toggle('door-open', openOn); }
        // The car dissolves as we pass through it.
        e.cam.style.opacity = (1 - seg(p, 0.76, 0.88)).toFixed(3);

        /* cabin: sits behind the opening, moves less than the car, and ends up filling the screen */
        const s = push * mix(1, 1.5, fly);
        const t = ease(seg(p, 0.6, 0.9));
        const settle = mix(1.2, 1.12, seg(p, 0.6, 1));
        const inside = coverBox(vw, vh, CABIN_AR, CABIN.fx);
        const cw = mix(box.w * CABIN.w * s, inside.w * settle, t);
        const ch = cw / CABIN_AR;
        let cx = mix(ox * (1 - s) + s * (box.left + CABIN.x * box.w), inside.left - inside.w * (settle - 1) * CABIN.fx, t);
        let cy = mix(oy * (1 - s) + s * (box.top + CABIN.y * box.h), inside.top - inside.h * (settle - 1) * 0.3, t);
        // Never let an edge of the cabin show through the opening, or anywhere once the car starts to dissolve.
        const whole = 1 - seg(p, 0.62, 0.76);
        cx = Math.min(cx, whole * Math.max(0, ox * (1 - scale) + scale * (box.left + HOLE.x * box.w)));
        cy = Math.min(cy, whole * Math.max(0, oy * (1 - scale) + scale * (box.top + HOLE.y * box.h)));
        const grow = Math.max(1, (vw - cx) / cw, (vh - cy) / ch);
        e.cabin.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) scale(${((cw * grow) / box.w).toFixed(4)})`;
      }

      /* the cabin dims behind the call to action */
      if (e.flood) e.flood.style.opacity = seg(p, 0.72, 0.92).toFixed(3);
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
    let gone = false;
    let asked = false;
    const loadLayers = () => {
      if (frames || asked) return;
      asked = true;
      const imgs = [...e.sticky.querySelectorAll('.door-layer img')];
      imgs.forEach((im) => { im.loading = 'eager'; });
      edge = createDoorEdge(e.edge, AR, LENS);
      Promise.all([edge?.ready, ...imgs.map((im) => im.decode())]).then(() => { if (!gone) { ready = true; last = -1; } }, () => {});
    };
    layout(true);
    shown = progress();
    render(shown);
    sec.classList.add('door-live');
    // Only animate (and only download frames) while the scene is on or near the screen.
    const io = new IntersectionObserver(([en]) => {
      if (en.isIntersecting) { loadFrames(); loadLayers(); start(); } else stop();
    }, { rootMargin: '50% 0px 50% 0px' });
    io.observe(sec);
    const onResize = () => { layout(); last = -1; };
    window.addEventListener('resize', onResize);
    return () => { gone = true; edge?.destroy(); io.disconnect(); stop(); window.removeEventListener('resize', onResize); };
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
    <section ref={root} className="door-scene relative h-[165vh] sm:h-[290vh]" aria-labelledby="door-title">
      <div ref={$('sticky')} className="sticky top-0 h-[100svh] overflow-hidden bg-black">
        {/* the back seat, seen through the opening and then all around us */}
        {!frames && (
          <div ref={$('cabin')} className="door-layer absolute left-0 top-0 origin-top-left will-change-transform" aria-hidden="true">
            <Pic name="rear-cabin" alt="" sizes="100vw" className="block h-full w-full" imgClass="h-full w-full max-w-none" />
          </div>
        )}
        {/* camera */}
        <div ref={$('cam')} className="absolute inset-0 will-change-transform">
          {frames ? (
            <canvas ref={$('canvas')} className="absolute inset-0 h-full w-full" aria-hidden="true" />
          ) : (
            <div ref={$('stage')} className="door-stage absolute" aria-hidden="true">
              <div className="door-photo absolute inset-0"><Layer name="chauffeur-door" /></div>
              <div className="door-layer absolute inset-0"><Layer name="door-frame" /></div>
              <div ref={$('spill')} className="door-layer door-spill pointer-events-none absolute inset-0 opacity-0" />
              <div ref={$('pivot')} className="door-layer door-pivot absolute inset-0">
                <canvas ref={$('edge')} className="absolute inset-0 h-full w-full" />
                <div ref={$('door')} className="door-panel absolute inset-0">
                  <Layer name="door-panel" />
                  <div ref={$('shade')} className="door-shade absolute inset-0 opacity-0"><Layer name="door-shade" sizes="640px" /></div>
                </div>
              </div>
            </div>
          )}
        </div>
        <div ref={$('flood')} className="door-flood pointer-events-none absolute inset-0 opacity-0" />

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

function Layer({ name, sizes = '(max-aspect-ratio: 3/2) 150vh, 100vw' }) {
  return <Pic name={name} alt="" sizes={sizes} className="absolute inset-0 block h-full w-full" imgClass="h-full w-full max-w-none object-fill" />;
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

