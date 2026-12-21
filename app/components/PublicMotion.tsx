"use client";

import { useLayoutEffect } from "react";
import { gsap } from "gsap";

export function PublicMotion({ root }: { root?: string }) {
  useLayoutEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const scope = root ? document.querySelector(root) : document;
    if (!scope) return;
    const nodes = scope.querySelectorAll<HTMLElement>("[data-reveal]");
    if (!nodes.length) return;
    const ctx = gsap.context(() => {
      gsap.from(nodes, { y: 26, duration: 0.9, stagger: 0.07, ease: "power3.out", clearProps: "transform" });
    });
    return () => ctx.revert();
  }, [root]);
  return null;
}
