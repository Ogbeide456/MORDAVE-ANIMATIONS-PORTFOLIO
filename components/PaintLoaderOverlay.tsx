"use client"; // Mark this file as a Client Component so it can read context and state

import { useState } from "react"; // Import useState to remember which loaderKey already finished
import { PaintSplashLoader } from "@/components/PaintSplashLoader"; // Import the paint-drop splash component
import { usePaintLoader } from "@/components/PaintLoaderContext"; // Import the hook that supplies loaderKey

export function PaintLoaderOverlay() { // Export the global overlay that renders one splash at a time
  const { loaderKey } = usePaintLoader(); // Read the active replay key from PaintLoaderContext
  const [doneKey, setDoneKey] = useState<number | null>(null); // Store the last loaderKey that finished animating

  if (doneKey === loaderKey) return null; // Hide the overlay when the current key's animation has completed

  return ( // Render a fresh PaintSplashLoader whenever loaderKey changes
    <PaintSplashLoader key={loaderKey} onComplete={() => setDoneKey(loaderKey)} /> // Remount via key and mark done when finished
  ); // End return statement
} // End PaintLoaderOverlay component
