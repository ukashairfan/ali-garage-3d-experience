import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { MapPin, MessageCircle, Phone } from "lucide-react";
import { Journey } from "@/components/site/Journey";
import { TiltCard } from "@/components/site/TiltCard";
import { frameAt } from "@/lib/frames";
import { journeySteps } from "@/lib/journey";
import { site } from "@/lib/site";

const title = "Ali Garage — Find your dream car in Multan";
const description =
  "Take a scroll-through tour of a visit to Ali Garage, the car showroom in Multan: the welcome, a close look at the car, the deal and the drive home.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let destroy: (() => void) | undefined;
    let cancelled = false;
    void import("lenis").then(({ default: Lenis }) => {
      if (cancelled) return;
      const lenis = new Lenis({ autoRaf: true, lerp: 0.085, anchors: true });
      destroy = () => lenis.destroy();
    });
    return () => {
      cancelled = true;
      destroy?.();
    };
  }, []);
}

function Wordmark() {
  return (
    <span className="font-display text-2xl leading-none font-extrabold tracking-tight uppercase italic">
      <span className="text-primary-glow">Ali</span> Garage
    </span>
  );
}

function Index() {
  useSmoothScroll();
  const visitSteps = journeySteps.slice(1, 7);

  return (
    <div className="bg-background text-foreground">
      <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between gap-4 px-5 py-4 sm:px-10 lg:px-16">
        <a href="#tour" aria-label="Ali Garage, back to the start">
          <Wordmark />
        </a>
        <nav className="hidden items-center gap-8 font-display text-sm font-semibold tracking-[0.2em] uppercase md:flex">
          <a href="#tour" className="text-foreground/75 transition-colors hover:text-foreground">
            The tour
          </a>
          <a href="#visit" className="text-foreground/75 transition-colors hover:text-foreground">
            Your visit
          </a>
          <a href="#contact" className="text-foreground/75 transition-colors hover:text-foreground">
            Contact
          </a>
        </nav>
        <a href={site.whatsappHref} target="_blank" rel="noreferrer" className="btn-brand btn-sm shrink-0">
          <MessageCircle className="size-4" aria-hidden="true" />
          WhatsApp
        </a>
      </header>

      <main>
        <Journey />

        <section id="visit" className="relative px-5 py-24 sm:px-10 lg:px-16 lg:py-32">
          <div className="mx-auto max-w-7xl">
            <p className="font-display text-sm font-semibold tracking-[0.3em] text-primary-glow uppercase">
              Your visit
            </p>
            <h2 className="mt-3 max-w-3xl font-display text-5xl leading-[0.9] font-extrabold uppercase italic sm:text-7xl">
              From the front door to the open road
            </h2>
            <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
              Six simple steps, exactly as you just saw them. No rush and no pressure.
            </p>

            <ol className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visitSteps.map((step, i) => (
                <li key={step.id}>
                  <TiltCard className="h-full overflow-hidden rounded-2xl border border-border bg-card shadow-card">
                    <div className="relative aspect-video overflow-hidden">
                      <img
                        src={frameAt(step.still)}
                        alt=""
                        loading="lazy"
                        width={1024}
                        height={576}
                        className="size-full object-cover"
                      />
                      <div className="absolute inset-0 bg-linear-to-t from-card to-transparent" />
                      <span className="absolute bottom-2 left-5 font-display text-6xl leading-none font-extrabold text-primary-glow italic">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <div className="p-6 pt-4">
                      <h3 className="font-display text-3xl font-bold uppercase italic">{step.title}</h3>
                      <p className="mt-2 text-muted-foreground">{step.body}</p>
                    </div>
                  </TiltCard>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="contact" className="relative overflow-hidden px-5 py-24 sm:px-10 lg:px-16 lg:py-32">
          <div className="pointer-events-none absolute inset-0 bg-contact-glow" />
          <div className="relative mx-auto grid max-w-7xl gap-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-end">
            <div>
              <p className="font-display text-sm font-semibold tracking-[0.3em] text-primary-glow uppercase">
                Contact
              </p>
              <h2 className="mt-3 font-display text-6xl leading-[0.88] font-extrabold uppercase italic sm:text-8xl">
                Find your dream car <span className="text-outline">with us</span>
              </h2>
              <p className="mt-6 max-w-xl text-lg text-muted-foreground">
                Tell us what you have in mind and we'll get your visit to the showroom ready.
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6 shadow-card sm:p-8">
              <dl className="space-y-6">
                <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
                  <Phone className="size-6 shrink-0 text-primary-glow" aria-hidden="true" />
                  <div className="min-w-0">
                    <dt className="text-sm text-muted-foreground">Phone and WhatsApp</dt>
                    <dd className="font-display text-3xl font-bold">
                      <a href={site.phoneHref} className="hover:text-primary-glow">
                        {site.phoneDisplay}
                      </a>
                    </dd>
                  </div>
                </div>
                <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
                  <MapPin className="size-6 shrink-0 text-primary-glow" aria-hidden="true" />
                  <div className="min-w-0">
                    <dt className="text-sm text-muted-foreground">Showroom</dt>
                    <dd className="font-display text-3xl font-bold">{site.city}</dd>
                  </div>
                </div>
              </dl>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href={site.whatsappHref} target="_blank" rel="noreferrer" className="btn-brand">
                  <MessageCircle className="size-5" aria-hidden="true" />
                  Message on WhatsApp
                </a>
                <a href={site.phoneHref} className="btn-ghost">
                  <Phone className="size-5" aria-hidden="true" />
                  Call now
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-border px-5 py-8 text-sm text-muted-foreground sm:px-10 lg:px-16">
        <Wordmark />
        <p>
          {site.name} · {site.city} · {site.phoneDisplay}
        </p>
      </footer>
    </div>
  );
}
