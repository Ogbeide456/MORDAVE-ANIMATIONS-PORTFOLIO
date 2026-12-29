"use client"; // Mark this file as a Client Component because it uses refs, effects, and GSAP

import { useEffect, useRef } from "react"; // Import React hooks for animation lifecycle and DOM ref
import { gsap } from "gsap"; // Import GSAP for smooth infinite marquee scrolling

const TOOLS = [ // Define the software tools displayed in the infinite carousel
  { name: "Revit", icon: "/tools/revit.svg" }, // Revit logo
  { name: "AutoCAD", icon: "/tools/autocad.svg" }, // AutoCAD logo
  { name: "Autodesk Maya", icon: "/tools/maya.svg" }, // Autodesk Maya logo
  { name: "Blender", icon: "/tools/blender.svg" }, // Blender logo
  { name: "Twinmotion", icon: "/tools/twinmotion.svg", darkInvert: true }, // Twinmotion logo (inverted white in dark mode)
  { name: "DaVinci Resolve", icon: "/tools/davinci-resolve.svg" }, // DaVinci Resolve logo
  { name: "3ds Max", icon: "/tools/3ds-max.svg" }, // 3ds Max logo
]; // End TOOLS array

// Repeat per half so a single half always exceeds ultrawide viewports.
const COPIES_PER_GROUP = 4; // Number of full tool cycles inside each half of the track
const GROUP_ITEMS = Array.from({ length: COPIES_PER_GROUP }, () => TOOLS).flat(); // Flattened list of 28 icons per half

export function ToolsCarousel() { // Export the seamless infinite tools marquee component
  const containerRef = useRef<HTMLDivElement>(null); // Reference the outer container element
  const trackRef = useRef<HTMLDivElement>(null); // Reference the scrolling flex track containing two identical halves

  useEffect(() => { // Initialize and clean up the GSAP infinite marquee tween
    const track = trackRef.current; // Read the track DOM element
    if (!track) return; // Bail out if the track is not mounted yet

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; // Skip motion if user prefers reduced motion

    // Two identical groups let xPercent: -50 loop infinitely with zero jump or gap.
    const tween = gsap.fromTo( // Create the continuous horizontal scrolling tween
      track, // Target the flex track element
      { xPercent: 0 }, // Start at 0% horizontal offset
      { // Target state
        xPercent: -50, // Shift left by exactly one full group (50% of total track width)
        duration: 42, // Complete one seamless half-track cycle every 42 seconds
        ease: "none", // Linear constant speed with no easing hiccups at loop boundaries
        repeat: -1, // Repeat infinitely
      }, // End target config
    ); // End gsap.fromTo

    return () => { // Clean up tween when component unmounts
      tween.kill(); // Stop and destroy the GSAP tween
    }; // End cleanup callback
  }, []); // Start once on mount

  return ( // Return the carousel markup
    <div ref={containerRef} className="tools-carousel-container" aria-label="Software tools"> {/* Clipped marquee viewport */}
      <div ref={trackRef} className="tools-carousel-track"> {/* Continuously translating flex track */}
        {[0, 1].map((groupIndex) => ( // Render two identical halves for seamless -50% looping
          <div // Single half-track group container
            key={groupIndex} // Key by half index (0 or 1)
            className="tools-carousel-group" // Flex row with matching gap and trailing padding-right
            aria-hidden={groupIndex === 1} // Hide duplicated second half from screen readers
          > {/* End group opening tag */}
            {GROUP_ITEMS.map((tool, index) => ( // Render each tool icon inside this group
              <div key={`${groupIndex}-${tool.name}-${index}`} className="tool-item" title={tool.name}> {/* Tool icon wrapper with tooltip */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img // Original full-color SVG logo
                  className={tool.darkInvert ? "tool-icon tool-icon-dark-invert" : "tool-icon"} // Invert monochrome logos in dark mode
                  src={tool.icon} // Public SVG icon path
                  alt={groupIndex === 0 && index < TOOLS.length ? `${tool.name} icon` : ""} // Alt text only on first unique set
                  draggable={false} // Prevent accidental browser image drag
                /> {/* End img element */}
              </div> // Close tool item wrapper
            ))} {/* End GROUP_ITEMS map */}
          </div> // Close group container
        ))} {/* End halves map */}
      </div> // Close track
    </div> // Close carousel container
  ); // End return statement
} // End ToolsCarousel component
