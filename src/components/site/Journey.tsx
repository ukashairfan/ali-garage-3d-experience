import { useEffect, useRef, useState } from "react";
import { MessageCircle, Phone } from "lucide-react";
import { frames, timeAtPosition } from "@/lib/frames";
import { journeySteps } from "@/lib/journey";
import { site } from "@/lib/site";

const FRAME_COUNT = frames.length;
/** Seconds of video over which a caption fades in or out. */
const FADE = 0.6;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const ease = (t: number) => {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
};

export function Journey() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dotRefs = useRef<(HTMLLIElement | null)[]>([]);
  const [loaded, setLoaded] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!canvas || !section || !stage || FRAME_COUNT === 0) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const images: (HTMLImageElement | undefined)[] = new Array(FRAME_COUNT);
    let cancelled = false;
    let nextToLoad = 0;
    let done = 0;
    let dirty = true;

    const loadNext = () => {
      if (cancelled || nextToLoad >= FRAME_COUNT) return;
      const index = nextToLoad++;
      const url = frames[index]?.url;
      const finish = () => {
        done += 1;
        if (!cancelled) setLoaded(done);
        loadNext();
      };
      if (!url) return finish();
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        images[index] = img;
        dirty = true;
        finish();
      };
      img.onerror = finish;
      img.src = url;
    };
    for (let i = 0; i < 8; i++) loadNext();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      dirty = true;
    };
    resize();
    window.addEventListener("resize", resize);

    const nearest = (index: number) => {
      for (let d = 0; d < FRAME_COUNT; d++) {
        const before = images[index - d];
        if (before) return before;
        const after = images[index + d];
        if (after) return after;
      }
      return undefined;
    };

    const paint = (img: HTMLImageElement) => {
      const W = canvas.width;
      const H = canvas.height;
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const cover = Math.max(W / iw, H / ih);
      const contain = Math.min(W / iw, H / ih);
      const portrait = W < H;
      const scale = portrait ? Math.min(cover, contain * 1.7) : cover;
      const dw = iw * scale;
      const dh = ih * scale;
      ctx.drawImage(img, (W - dw) / 2, (H - dh) * (portrait ? 0.36 : 0.5), dw, dh);
    };

    const draw = (position: number) => {
      const base = Math.floor(position);
      const blend = position - base;
      const first = nearest(base);
      if (!first) return;
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      paint(first);
      const second = images[base + 1];
      if (blend > 0.01 && second && first === images[base]) {
        ctx.globalAlpha = blend;
        paint(second);
        ctx.globalAlpha = 1;
      }
    };

    const updateOverlays = (position: number) => {
      const progress = position / (FRAME_COUNT - 1);
      const seconds = timeAtPosition(position);
      const last = journeySteps.length - 1;
      journeySteps.forEach((step, i) => {
        const el = stepRefs.current[i];
        const enter = i === 0 ? 1 : ease((seconds - step.from) / FADE);
        const leave = i === last ? 1 : 1 - ease((seconds - (step.to - FADE)) / FADE);
        const opacity = Math.min(enter, leave);
        if (el) {
          const shift = (1 - enter) * 48 - (1 - leave) * 48;
          const tilt = (1 - enter) * -28 + (1 - leave) * 28;
          el.style.opacity = opacity.toFixed(3);
          el.style.transform = `perspective(900px) translate3d(0, ${shift.toFixed(1)}px, 0) rotateX(${tilt.toFixed(1)}deg)`;
          el.style.pointerEvents = opacity > 0.6 ? "auto" : "none";
          el.style.visibility = opacity < 0.01 ? "hidden" : "visible";
        }
        const dot = dotRefs.current[i];
        if (dot) {
          const active = seconds >= step.from && (seconds < step.to || i === last);
          dot.dataset["active"] = active ? "true" : "false";
        }
      });
      if (barRef.current) barRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      if (hintRef.current) hintRef.current.style.opacity = (1 - ease(progress / 0.03)).toFixed(3);
    };

    let pointerX = 0;
    let pointerY = 0;
    let tiltX = 0;
    let tiltY = 0;
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointerX = (event.clientX / window.innerWidth) * 2 - 1;
      pointerY = (event.clientY / window.innerHeight) * 2 - 1;
    };
    if (!reduce) window.addEventListener("pointermove", onPointer, { passive: true });

    let current = 0;
    let lastDrawn = -1;
    let lastScrollY = window.scrollY;
    let lastMove = 0;
    let raf = 0;

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const rect = section.getBoundingClientRect();
      if (rect.bottom < -50 || rect.top > window.innerHeight + 50) return;
      const total = rect.height - window.innerHeight;
      const progress = total > 0 ? clamp(-rect.top / total, 0, 1) : 0;
      if (window.scrollY !== lastScrollY) {
        lastScrollY = window.scrollY;
        lastMove = now;
      }
      const raw = progress * (FRAME_COUNT - 1);
      // While scrolling, glide between frames; at rest, settle on a whole frame so it stays sharp.
      const target = now - lastMove > 140 ? Math.round(raw) : raw;
      current = reduce ? Math.round(raw) : current + (target - current) * 0.14;
      if (Math.abs(target - current) < 0.002) current = target;

      if (dirty || current !== lastDrawn) {
        draw(current);
        updateOverlays(current);
        lastDrawn = current;
        dirty = false;
      }

      if (!reduce) {
        const nx = tiltX + (pointerX - tiltX) * 0.06;
        const ny = tiltY + (pointerY - tiltY) * 0.06;
        if (Math.abs(nx - tiltX) > 0.0005 || Math.abs(ny - tiltY) > 0.0005) {
          tiltX = nx;
          tiltY = ny;
          stage.style.transform = `perspective(1600px) rotateY(${(tiltX * 2.4).toFixed(3)}deg) rotateX(${(-tiltY * 1.8).toFixed(3)}deg) scale(1.06)`;
        }
      }
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
    };
  }, []);

  const percent = FRAME_COUNT > 0 ? Math.round((loaded / FRAME_COUNT) * 100) : 100;
  const last = journeySteps.length - 1;

  return (
    <section
      id="tour"
      ref={sectionRef}
      aria-label="A visit to Ali Garage"
      className="relative"
      style={{ height: `${journeySteps.length * 115}vh` }}
    >
      <div className="sticky top-0 h-svh overflow-hidden bg-background">
        <div ref={stageRef} className="absolute inset-0 will-change-transform">
          <img
            src={frames[0]?.url}
            alt="The Ali Garage showroom at dusk, with its red and white entrance lit up"
            fetchPriority="high"
            width={1024}
            height={576}
            className="absolute inset-0 size-full object-contain object-[50%_36%] sm:object-cover sm:object-center"
          />
          <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 size-full" />
        </div>

        <div className="pointer-events-none absolute inset-0 bg-vignette" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-background via-background/70 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-linear-to-b from-background/80 to-transparent" />

        {journeySteps.map((step, i) => (
          <div
            key={step.id}
            ref={(el) => {
              stepRefs.current[i] = el;
            }}
            data-testid={`tour-step-${step.id}`}
            className={`absolute inset-x-0 bottom-0 flex px-5 pb-16 sm:px-10 sm:pb-20 lg:px-16 ${
              step.align === "right" ? "justify-end text-right" : "justify-start"
            }`}
            style={{
              opacity: i === 0 ? 1 : 0,
              visibility: i === 0 ? "visible" : "hidden",
              transformOrigin: "50% 100%",
              willChange: "transform, opacity",
            }}
          >
            <div className="max-w-xl">
              <p className="font-display text-sm font-semibold tracking-[0.3em] text-primary-glow uppercase">
                {String(i + 1).padStart(2, "0")} / {String(journeySteps.length).padStart(2, "0")}
                <span className="mx-3 inline-block h-px w-8 bg-primary align-middle" />
                {i === 0 ? `Car showroom · ${site.city}` : step.label}
              </p>
              {i === 0 ? (
                <h1 className="mt-3 font-display text-5xl leading-[0.9] font-extrabold text-balance uppercase italic sm:text-7xl lg:text-8xl">
                  Find your <span className="text-primary-glow">dream car</span> with us
                </h1>
              ) : (
                <h2 className="mt-3 font-display text-5xl leading-[0.9] font-extrabold text-balance uppercase italic sm:text-7xl">
                  {step.title}
                </h2>
              )}
              <p className="mt-4 text-base text-foreground/85 sm:text-lg">{step.body}</p>
              {i === last && (
                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href={site.whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-brand"
                  >
                    <MessageCircle className="size-5" aria-hidden="true" />
                    WhatsApp us
                  </a>
                  <a href={site.phoneHref} className="btn-ghost">
                    <Phone className="size-5" aria-hidden="true" />
                    {site.phoneDisplay}
                  </a>
                </div>
              )}
            </div>
          </div>
        ))}

        <ol
          aria-hidden="true"
          className="absolute top-1/2 right-6 hidden -translate-y-1/2 flex-col gap-3 lg:flex"
        >
          {journeySteps.map((step, i) => (
            <li
              key={step.id}
              ref={(el) => {
                dotRefs.current[i] = el;
              }}
              data-active={i === 0 ? "true" : "false"}
              className="group flex items-center justify-end gap-3 font-display text-xs font-semibold tracking-[0.2em] text-foreground/40 uppercase transition-colors duration-300 data-[active=true]:text-foreground"
            >
              <span className="opacity-0 transition-opacity duration-300 group-data-[active=true]:opacity-100">
                {step.label}
              </span>
              <span className="h-0.5 w-4 bg-foreground/30 transition-all duration-300 group-data-[active=true]:w-10 group-data-[active=true]:bg-primary" />
            </li>
          ))}
        </ol>

        <div
          ref={hintRef}
          aria-hidden="true"
          className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-2 font-display text-xs font-semibold tracking-[0.3em] text-foreground/70 uppercase"
        >
          <span className="scroll-cue" />
          Scroll
        </div>

        <div className="absolute inset-x-0 bottom-0 h-1 bg-foreground/10">
          <div ref={barRef} className="h-full origin-left bg-primary" style={{ transform: "scaleX(0)" }} />
        </div>

        {percent < 100 && (
          <p
            role="status"
            className="absolute top-20 right-5 font-display text-xs font-semibold tracking-[0.2em] text-foreground/70 uppercase sm:right-10 lg:right-16"
          >
            Loading the tour {percent}%
          </p>
        )}
      </div>
    </section>
  );
}
