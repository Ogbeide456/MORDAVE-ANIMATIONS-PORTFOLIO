"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

const TOOLS = [
  { name: "Revit", icon: "/tools/revit.svg" },
 // { name: "AutoCAD", icon: "/tools/autocad.svg" },
  { name: "Autodesk Maya", icon: "/tools/maya.svg" },
  { name: "Blender", icon: "/tools/blender.svg" },
  { name: "Twinmotion", icon: "/tools/twinmotion.svg", darkInvert: true },
  { name: "DaVinci Resolve", icon: "/tools/davinci-resolve.svg" },
  { name: "3ds Max", icon: "/tools/3ds-max.svg" },
  { name: "Unreal Engine", icon: "/tools/unreal-engine.svg", darkInvert: true },
];

// Repeat per half so a single half always exceeds ultrawide viewports.
const COPIES_PER_GROUP = 4;
const GROUP_ITEMS = Array.from({ length: COPIES_PER_GROUP }, () => TOOLS).flat();

export function ToolsCarousel() {
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Two identical groups let xPercent: -50 loop infinitely with zero jump or gap.
    const tween = gsap.fromTo(
      track,
      { xPercent: 0 },
      {
        xPercent: -50,
        duration: 42,
        ease: "none",
        repeat: -1,
      },
    );

    return () => {
      tween.kill();
    };
  }, []);

  return (
    <div className="tools-carousel-container" aria-label="Software tools">
      <div ref={trackRef} className="tools-carousel-track">
        {[0, 1].map((groupIndex) => (
          <div
            key={groupIndex}
            className="tools-carousel-group"
            aria-hidden={groupIndex === 1}
          >
            {GROUP_ITEMS.map((tool, index) => (
              <div key={`${groupIndex}-${tool.name}-${index}`} className="tool-item" title={tool.name}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className={tool.darkInvert ? "tool-icon tool-icon-dark-invert" : "tool-icon"}
                  src={tool.icon}
                  alt={groupIndex === 0 && index < TOOLS.length ? `${tool.name} icon` : ""}
                  draggable={false}
                />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
