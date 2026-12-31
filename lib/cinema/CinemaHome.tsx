"use client";
import type { SectionProps } from "../catalog.ts";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CinemaMotion } from "./CinemaMotion";
import { ShaderField } from "./ShaderField";
import { ArrowMark } from "./ArrowMark";
import styles from "./CinemaHome.module.css";

function Action({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <a className={styles.action} href={href}>
      {children}
      <span aria-hidden="true">
        <ArrowMark />
      </span>
    </a>
  );
}

export function CinemaHome({ p }: { p: SectionProps }) {
  const hero = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const match = gsap.matchMedia();
    match.add("(prefers-reduced-motion: no-preference)", () => {
      const intro = hero.current?.querySelectorAll("[data-hero-reveal]");
      if (intro?.length)
        gsap.from(intro, {
          y: 34,
          duration: 1.05,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform",
        });
    });
    return () => match.revert();
  }, []);
  const words = (p.headline ?? "Every night has a pulse.").split(" ");
  const start = words.splice(0, Math.max(1, Math.floor(words.length / 2)));
  const links =
    p.items ??
    ["Weddings", "Corporate", "Media", "Booking"].map((title) => ({
      title,
      href: "/" + title.toLowerCase(),
    }));
  return (
    <div className={styles.page} data-component="CinemaHome">
      <section
        ref={hero}
        className={styles.hero}
        aria-labelledby="cinema-title"
      >
        <div className={styles.heroMedia}>
          <CinemaMotion
            src={p.mediaSrc ?? ""}
            poster={p.poster ?? ""}
            alt={p.mediaAlt ?? ""}
            priority
            position="64% center"
          />
        </div>
        <ShaderField tone="gold" />
        <div className={styles.opening}>
          <p className={styles.eyebrow} data-hero-reveal="">
            <span>{p.eyebrow ?? "Minneapolis / Saint Paul"}</span>
            <span>DJ &amp; emcee</span>
          </p>
          <h1 id="cinema-title" data-hero-reveal="">
            DJ <em>YS</em>
            <span>.</span>
          </h1>
          <div className={styles.openingLine} data-hero-reveal="">
            <p>
              {start.join(" ")} <em>{words.join(" ")}</em>
            </p>
            <Action href={p.ctaHref ?? "/booking"}>
              {p.ctaLabel ?? "Tell me about yours"}
            </Action>
          </div>
          <p className={styles.identity} data-hero-reveal="">
            {p.body}
          </p>
        </div>
        <nav
          className={styles.index}
          aria-label="Explore the DJ YS experiences"
        >
          {links.map((c, i) => (
            <a key={c.title} href={c.href ?? "/media"}>
              <span>0{i + 1}</span>
              {c.title}
            </a>
          ))}
        </nav>
      </section>
    </div>
  );
}
export function WorldSelector({ p }: { p: SectionProps }) {
  const montage = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const match = gsap.matchMedia(montage.current ?? undefined);
    match.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils
        .toArray<HTMLElement>("[data-montage-cut]")
        .forEach((section) => {
          const film = section.querySelector<HTMLElement>(
            "[data-montage-still]",
          );
          if (film) {
            gsap.fromTo(
              film,
              { yPercent: -2.6, scale: 1.08 },
              {
                yPercent: 2.6,
                scale: 1.08,
                ease: "none",
                scrollTrigger: {
                  trigger: section,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 1.15,
                },
              },
            );
          }
          const copy = section.querySelector<HTMLElement>("[data-cut-copy]");
          if (copy) {
            gsap.from(copy, {
              y: 28,
              duration: 0.8,
              ease: "power2.out",
              scrollTrigger: { trigger: section, start: "top 72%" },
            });
          }
        });
    });
    return () => match.revert();
  }, []);

  return (
    <div className={styles.page} data-component="WorldSelector">
      <div
        ref={montage}
        className={styles.montage}
        role="region"
        aria-label={p.headline ?? "Experiences"}
      >
        {p.items?.map((item, i) => {
          const no = String(i + 1).padStart(2, "0");
          const [title, ...accent] = (item.body ?? item.title).split(
            /(?<=\.) /,
          );
          return (
            <section
              key={no}
              className={styles.cut}
              data-montage-cut=""
              id={"cut-" + no}
            >
              <div className={styles.art}>
                {item.image && (
                  <img
                    src={item.image}
                    alt={item.imageAlt ?? ""}
                    data-montage-still=""
                    loading="lazy"
                  />
                )}
              </div>
              <div className={styles.cutCopy} data-cut-copy="">
                <p className={styles.eyebrow}>
                  {no} / {item.title}
                </p>
                <h2>
                  {title} <em>{accent.join(" ")}</em>
                </h2>
                {item.href && (
                  <Action href={item.href}>Explore {item.title}</Action>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
