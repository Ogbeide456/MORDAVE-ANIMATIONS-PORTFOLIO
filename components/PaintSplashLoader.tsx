"use client"; // Mark this file as a Client Component so React hooks can be used

import { useEffect, useState } from "react"; // Import React hooks for state and timed side effects

export function PaintSplashLoader({ onComplete }: { onComplete: () => void }) { // Export the paint-drop splash loader component
  const [visible, setVisible] = useState(true); // Track whether the loader overlay is currently visible

  useEffect(() => { // Run a timer when the loader mounts
    const timer = window.setTimeout(() => { // Schedule hiding the loader after the animation finishes
      setVisible(false); // Hide this loader element from the DOM
      onComplete(); // Notify the parent overlay that the animation is complete
    }, 780); // Match the 780ms duration of the CSS paintBounce animation
    return () => window.clearTimeout(timer); // Clear the timer if the component unmounts early
  }, [onComplete]); // Re-run only if the onComplete callback reference changes

  if (!visible) return null; // Render nothing once the animation has finished

  return ( // Return the splash overlay markup while active
    <div className="paint-loader" aria-hidden="true">{/* Full-screen overlay hidden from screen readers */}
      <div className="paint-drop" />{/* Animated circular paint drop that bounces and expands */}
    </div> // Close the splash overlay container
  ); // End return statement
} // End PaintSplashLoader component
