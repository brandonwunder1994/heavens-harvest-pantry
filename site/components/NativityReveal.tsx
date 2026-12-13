"use client";

import { useEffect, useRef, useState } from "react";
import { Nativity } from "@/components/Nativity";

/**
 * Lights the nativity in order the first time it scrolls into view: the star
 * appears, its beam reaches down, the stable fills with light, the Child's
 * halo glows. Shown whole straight away if it is already on screen, if the
 * browser can't watch scrolling, or if motion is turned off.
 */
export function NativityReveal({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"still" | "wait" | "in">("still");

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = el.getBoundingClientRect();
    if (box.top < window.innerHeight * 0.8) {
      setState("wait");
      requestAnimationFrame(() => requestAnimationFrame(() => setState("in")));
      return;
    }
    setState("wait");
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setState("in");
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} data-nv={state} className={className}>
      <Nativity className="block w-full" />
    </div>
  );
}
