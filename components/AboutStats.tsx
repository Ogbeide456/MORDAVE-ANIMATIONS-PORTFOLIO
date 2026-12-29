"use client"; // Mark this file as a Client Component because it uses hooks and browser APIs

import { useEffect, useRef, useState } from "react"; // Import React hooks for effects, DOM refs, and state

interface StatItem { // Define the structure for a single stat entry
  target: number; // Final numeric value the counter animates up to
  label: string; // Descriptive caption displayed below the number
} // End StatItem interface

const STATS: StatItem[] = [ // Configure the three statistics shown below the About carousel
  { target: 4, label: "Years of Experience" }, // First stat: 04+ Years of Experience
  { target: 10, label: "Projects built" }, // Second stat: 10+ Projects built
  { target: 20, label: "Tools & Softwares learnt and used" }, // Third stat: 20+ Tools & Softwares learnt and used
]; // End STATS array

function formatTwoDigits(value: number) { // Format a number with a leading zero below 10 (e.g., 00, 04)
  return String(Math.round(value)).padStart(2, "0"); // Round to integer and pad to at least 2 digits
} // End formatTwoDigits helper

export function AboutStats() { // Export the animated counting statistics component
  const containerRef = useRef<HTMLDivElement>(null); // Reference the stats container observed for visibility
  const [counts, setCounts] = useState<number[]>(() => STATS.map(() => 0)); // Initialize all displayed counts at 0

  useEffect(() => { // Set up IntersectionObserver to replay the count animation whenever visible
    const el = containerRef.current; // Read the observed DOM element
    if (!el) return; // Bail out if ref is not attached yet

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches; // Respect OS motion setting
    if (prefersReducedMotion) { // Skip counting animation when reduced motion is enabled
      const id = window.requestAnimationFrame(() => { // Schedule state update outside synchronous effect body
        setCounts(STATS.map((s) => s.target)); // Display final targets immediately
      }); // End requestAnimationFrame callback
      return () => window.cancelAnimationFrame(id); // Cancel frame if component unmounts
    } // End reduced-motion guard

    let rafId = 0; // Track active animation frame ID for cleanup

    const startCount = () => { // Begin a fresh count-up from 0 to each target
      if (rafId) window.cancelAnimationFrame(rafId); // Cancel any prior in-progress animation
      setCounts(STATS.map(() => 0)); // Reset all counters to 00

      const duration = 1800; // Total count-up duration in milliseconds (1.8s)
      const start = performance.now(); // Record animation start timestamp

      const tick = (now: number) => { // Per-frame animation callback
        const progress = Math.min(1, (now - start) / duration); // Normalize elapsed time to 0..1
        const eased = 1 - Math.pow(1 - progress, 3); // Apply cubic ease-out so counting slows near target
        setCounts(STATS.map((s) => s.target * eased)); // Update each counter proportionally
        if (progress < 1) { // Continue animating until progress reaches 1
          rafId = window.requestAnimationFrame(tick); // Request the next animation frame
        } else { // Finalize values once animation completes
          setCounts(STATS.map((s) => s.target)); // Snap cleanly to exact target integers
          rafId = 0; // Clear stored frame ID
        } // End progress check
      }; // End tick function

      rafId = window.requestAnimationFrame(tick); // Kick off the first frame
    }; // End startCount helper

    const observer = new IntersectionObserver( // Observe when the stats card enters or leaves the viewport
      (entries) => { // Handle intersection state changes
        const entry = entries[0]; // Read the single observed element entry
        if (!entry) return; // Guard against empty entry list
        if (entry.isIntersecting) { // Card scrolled into view (from above or below)
          startCount(); // Replay the count-up animation from 00+
        } else { // Card scrolled out of view
          if (rafId) { // Stop any active animation frame
            window.cancelAnimationFrame(rafId); // Cancel the queued frame
            rafId = 0; // Clear stored frame ID
          } // End active frame guard
          setCounts(STATS.map(() => 0)); // Reset to 00+ so returning triggers a fresh count-up
        } // End intersecting check
      }, // End observer callback
      { threshold: 0.2 }, // Trigger when at least 20% of the stats row is visible
    ); // End IntersectionObserver creation

    observer.observe(el); // Start observing the stats container
    return () => { // Clean up observer and animation on unmount
      observer.disconnect(); // Stop observing DOM element
      if (rafId) window.cancelAnimationFrame(rafId); // Cancel any pending frame
    }; // End cleanup callback
  }, []); // Register observer once on mount

  return ( // Render the three-column statistics row
    <div ref={containerRef} className="about-stats-card" aria-label="Career statistics"> {/* Accessible stats container */}
      {STATS.map((stat, index) => ( // Render each stat item with its number and label
        <div key={stat.label} className="about-stat-item"> {/* Individual stat column */}
          <span className="about-stat-number"> {/* Large accent-colored number display */}
            {formatTwoDigits(counts[index])}+ {/* Show zero-padded value followed by plus sign */}
          </span> {/* Close number span */}
          <span className="about-stat-label">{stat.label}</span> {/* Descriptive caption below the number */}
        </div> // Close stat column
      ))} {/* End STATS map */}
    </div> // Close stats container
  ); // End return statement
} // End AboutStats component
