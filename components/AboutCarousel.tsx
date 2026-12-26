"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";

const IMAGES = [
"/Exterior1.jpg",
"/Exterior2.jpg",
"/Image1.png",
"/Living room night.png",
"/Livingroom2.jpg",
"/Livingroom3.jpg",
"/Master bedroom day_.png",
"/Master bedroom day..png",
"/Virtual_me3.jpg",
"/Virtual_me4.jpg",
"/Virtual_me5.jpg",
"/Virtual_me7.jpg"
];

export function AboutCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const root = rootRef.current;
      const active = root?.querySelector<HTMLElement>(".about-carousel-slide.is-active");
      const nextIndex = (activeIndex + 1) % IMAGES.length;
      const next = root?.querySelector<HTMLElement>(
        `.about-carousel-slide[data-index="${nextIndex}"]`,
      );
      if (!active || !next) return;

      gsap.set(next, { x: "38%", y: "35%", scale: 0.82, opacity: 1, zIndex: 4 });
      gsap.timeline({
        onComplete: () => {
          gsap.set([active, next], { clearProps: "transform,opacity,zIndex" });
          setActiveIndex(nextIndex);
        },
      })
        .to(active, {
          x: -220,
          y: 420,
          rotation: -28,
          opacity: 0,
          duration: 1.4,
          ease: "power2.in",
          transformOrigin: "20% 10%",
        }, 0)
        .to(next, { x: "0%", y: "0%", scale: 1, opacity: 1, zIndex: 5, duration: 1.1, ease: "power3.out" }, 0.15);
    }, 7000);

    return () => window.clearInterval(timer);
  }, [activeIndex]);

  useEffect(() => {
    const slides = rootRef.current?.querySelectorAll<HTMLElement>(".about-carousel-slide");
    slides?.forEach((slide) => gsap.set(slide, { clearProps: "transform,opacity" }));
  }, [activeIndex]);

  const positionFor = (index: number) => {
    const delta = (index - activeIndex + IMAGES.length) % IMAGES.length;
    if (delta === 0) return "is-active";
    if (delta === 1) return "is-next";
    if (delta === IMAGES.length - 1) return "is-prev";
    if (delta === 2) return "is-far-next";
    if (delta === IMAGES.length - 2) return "is-far-prev";
    if (delta === 3) return "is-far-right";
    return "is-hidden";
  };

  return (
    <div ref={rootRef} className="about-carousel" aria-label="Mordave photo carousel">
      {IMAGES.map((src, index) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={src}
          src={src}
          alt=""
          draggable={false}
          data-index={index}
          className={`about-carousel-img about-carousel-slide ${positionFor(index)}`}
        />
      ))}
    </div>
  );
}
