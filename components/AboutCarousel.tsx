"use client"; // Mark this file as a Client Component because it uses hooks and GSAP DOM animation

import { useEffect, useRef, useState } from "react"; // Import React hooks for side effects, refs, and state
import { gsap } from "gsap"; // Import GSAP for smooth slide transitions

const IMAGES = [ // List of portfolio images cycled inside the About section carousel
"/Exterior1.jpg", // Exterior render 1
"/Exterior2.jpg", // Exterior render 2
"/Image1.png", // Architectural image 1
"/Living room night.png", // Nighttime living room render
"/Livingroom2.jpg", // Living room render 2
"/Livingroom3.jpg", // Living room render 3
"/Master bedroom day_.png", // Daytime master bedroom render
"/Master bedroom day..png", // Alternate daytime master bedroom render
"/Virtual_me3.jpg", // 3D portrait render 3
"/Virtual_me4.jpg", // 3D portrait render 4
"/Virtual_me5.jpg", // 3D portrait render 5
"/Virtual_me7.jpg" // 3D portrait render 7
]; // End IMAGES array

export function AboutCarousel() { // Export the stacked 3D photo carousel component
  const [activeIndex, setActiveIndex] = useState(0); // Track which image index is currently in front
  const rootRef = useRef<HTMLDivElement>(null); // Reference the carousel wrapper DOM element

  useEffect(() => { // Start an interval that automatically advances to the next image
    const timer = window.setInterval(() => { // Trigger a slide transition every 7 seconds
      const root = rootRef.current; // Read the carousel wrapper element
      const active = root?.querySelector<HTMLElement>(".about-carousel-slide.is-active"); // Find the currently active slide
      const nextIndex = (activeIndex + 1) % IMAGES.length; // Compute the next image index, wrapping around
      const next = root?.querySelector<HTMLElement>( // Find the upcoming slide DOM element by data-index
        `.about-carousel-slide[data-index="${nextIndex}"]`, // Attribute selector for the next slide
      ); // End next slide query
      if (!active || !next) return; // Bail out if either slide element is missing

      gsap.set(next, { x: "38%", y: "35%", scale: 0.82, opacity: 1, zIndex: 4 }); // Stage the next slide below-right
      gsap.timeline({ // Build a coordinated exit/enter animation timeline
        onComplete: () => { // Run once both tweens finish
          gsap.set([active, next], { clearProps: "transform,opacity,zIndex" }); // Remove inline GSAP styles so CSS classes take over
          setActiveIndex(nextIndex); // Advance React state to the new active slide index
        }, // End onComplete callback
      }) // End timeline config
        .to(active, { // Animate the outgoing active slide falling down and left
          x: -220, // Slide left off-center
          y: 420, // Drop downward
          rotation: -28, // Tilt counterclockwise while falling
          opacity: 0, // Fade out completely
          duration: 1.4, // Run for 1.4 seconds
          ease: "power2.in", // Accelerate into the exit
          transformOrigin: "20% 10%", // Pivot near the top-left corner
        }, 0) // Start exit immediately at timeline position 0
        .to(next, { x: "0%", y: "0%", scale: 1, opacity: 1, zIndex: 5, duration: 1.1, ease: "power3.out" }, 0.15); // Bring next slide to center
    }, 7000); // Repeat every 7000ms (7 seconds)

    return () => window.clearInterval(timer); // Clear interval on cleanup or before next activeIndex
  }, [activeIndex]); // Re-register interval whenever activeIndex changes

  useEffect(() => { // Clear stale inline transform/opacity styles after activeIndex updates
    const slides = rootRef.current?.querySelectorAll<HTMLElement>(".about-carousel-slide"); // Select all slide elements
    slides?.forEach((slide) => gsap.set(slide, { clearProps: "transform,opacity" })); // Reset inline transforms so CSS classes apply
  }, [activeIndex]); // Run whenever activeIndex changes

  const positionFor = (index: number) => { // Map each image index to its CSS stacking/depth class
    const delta = (index - activeIndex + IMAGES.length) % IMAGES.length; // Circular distance from active slide
    if (delta === 0) return "is-active"; // Front-most centered image
    if (delta === 1) return "is-next"; // Immediate right card
    if (delta === IMAGES.length - 1) return "is-prev"; // Immediate left card
    if (delta === 2) return "is-far-next"; // Farther right card
    if (delta === IMAGES.length - 2) return "is-far-prev"; // Farther left card
    if (delta === 3) return "is-far-right"; // Furthest right preview card
    return "is-hidden"; // Remaining background cards hidden to the side
  }; // End positionFor helper

  return ( // Return the carousel markup
    <div ref={rootRef} className="about-carousel" aria-label="Mordave photo carousel"> {/* Accessible carousel container */}
      {IMAGES.map((src, index) => ( // Render an img element for each carousel image
        // eslint-disable-next-line @next/next/no-img-element
        <img // Slide image element
          key={src} // Use image path as unique React key
          src={src} // Public folder image URL
          alt="" // Decorative rotating gallery image
          draggable={false} // Prevent accidental browser image dragging
          data-index={index} // Store index for GSAP selector lookup
          className={`about-carousel-img about-carousel-slide ${positionFor(index)}`} // Apply base and depth classes
        /> // End img element
      ))} {/* End IMAGES map */}
    </div> // Close carousel container
  ); // End return statement
} // End AboutCarousel component
