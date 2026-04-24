"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";

const EarthCanvas = dynamic(() => import("./EarthCanvas"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-[#010206]" aria-hidden />,
});

const navItems = [
  { label: "Planes", href: "#planes" },
  { label: "Oferta", href: "#ofrecemos" },
  { label: "Contacto", href: "#contacto" },
];

const HERO_TEXT_FADE_END_PROGRESS = 0.62;
const HERO_TEXT_MAX_SHIFT_X = -180;

export default function SpaceHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinPanelRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const heroContentRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);
  const progressCacheRef = useRef(0);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const triggerElement = sectionRef.current;
    const pinElement = pinPanelRef.current;
    if (!triggerElement || !pinElement) {
      return;
    }

    const ctx = gsap.context(() => {
      const viewportHeight = window.innerHeight;
      const scrollDistance = Math.min(
        Math.max(viewportHeight * 2.8, 1800),
        2800,
      );

      const timeline = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: triggerElement,
          start: "top top",
          end: `+=${scrollDistance}`,
          pin: pinElement,
          pinSpacing: true,
          scrub: 1.5,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const nextProgress = self.progress;
            if (Math.abs(nextProgress - progressCacheRef.current) > 0.001) {
              progressCacheRef.current = nextProgress;
              setScrollProgress(nextProgress);
            }

            if (heroContentRef.current) {
              const fadeProgress = gsap.utils.clamp(
                0,
                1,
                nextProgress / HERO_TEXT_FADE_END_PROGRESS,
              );
              const easedFade = 1 - Math.pow(1 - fadeProgress, 1.45);
              const isFullyHidden = fadeProgress >= 1;

              gsap.set(heroContentRef.current, {
                autoAlpha: 1 - easedFade,
                x: HERO_TEXT_MAX_SHIFT_X * easedFade,
                display: isFullyHidden ? "none" : "block",
                pointerEvents: isFullyHidden ? "none" : "auto",
              });
            }
          },
        },
      });

      timeline
        .to(
          headerRef.current,
          { autoAlpha: 0, x: -26, duration: 0.2 },
          0.08,
        )
        .to(scrollHintRef.current, { autoAlpha: 0, x: -30, duration: 0.12 }, 0.26);
    }, sectionRef);

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <section ref={sectionRef} className="relative bg-[#060d1c]">
      <div
        ref={pinPanelRef}
        className="relative isolate h-screen overflow-hidden text-slate-100"
      >
        <div className="pointer-events-none absolute inset-0">
          <EarthCanvas progress={scrollProgress} />
        </div>

        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(1,3,8,0.8)_0%,rgba(1,3,8,0.58)_34%,rgba(1,3,8,0.22)_58%,rgba(1,3,8,0.32)_100%)]" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/14 via-transparent to-[#050c18]/56" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-72 bg-gradient-to-b from-transparent via-[#060d1c]/52 to-[#060d1c]" />

        <header ref={headerRef} className="relative z-20">
          <div className="mx-auto flex w-full max-w-[1320px] items-center justify-between px-5 py-7 sm:px-7 md:px-9 lg:px-12">
            <Link
              href="/"
              className="font-display text-sm tracking-[0.25em] text-white/90 uppercase"
            >
              Orbita Studio
            </Link>
            <nav className="hidden items-center gap-7 text-sm text-slate-200/90 md:flex">
              {navItems.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className="transition-colors duration-300 hover:text-white"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </div>
        </header>

        <main className="relative z-20 mx-auto flex min-h-[calc(100vh-96px)] w-full max-w-[1320px] items-end px-5 pb-28 sm:px-7 md:items-center md:px-9 md:pb-20 lg:px-12">
          <div
            ref={heroContentRef}
            className="max-w-[38rem] space-y-7 md:max-w-[42rem] md:pr-16 lg:pr-24"
          >
            <p className="font-display inline-flex rounded-full border border-white/15 bg-black/35 px-4 py-2 text-xs tracking-[0.16em] text-slate-200 uppercase">
              Landing Pages Premium + IA para Negocios
            </p>

            <h1 className="font-display text-balance text-4xl leading-tight font-semibold text-white sm:text-5xl md:text-6xl">
              Disenamos sistemas digitales de alto nivel para empresas que quieren
              vender mas y operar mejor.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-slate-200/90 sm:text-lg">
              La experiencia comienza en orbita y te lleva hasta Montevideo.
              Luego mostramos nuestros servicios, proceso y formas de trabajo.
            </p>

            <div className="flex flex-wrap gap-4">
              <a
                href="#contacto"
                className="rounded-full bg-white px-7 py-3 text-sm font-semibold text-slate-900 transition-transform duration-300 hover:scale-[1.03]"
              >
                Quiero una propuesta
              </a>
              <a
                href="#planes"
                className="rounded-full border border-white/35 bg-white/5 px-7 py-3 text-sm font-semibold text-white transition-colors duration-300 hover:bg-white/12"
              >
                Ver planes
              </a>
            </div>
          </div>
        </main>

        <div
          ref={scrollHintRef}
          className="absolute bottom-8 left-1/2 z-20 hidden -translate-x-1/2 md:block"
        >
          <p className="flex flex-col items-center gap-2 text-[11px] tracking-[0.14em] text-slate-200/80 uppercase">
            Scroll para acercarte a Montevideo
            <span className="h-10 w-px bg-white/30" />
          </p>
        </div>
      </div>
    </section>
  );
}
