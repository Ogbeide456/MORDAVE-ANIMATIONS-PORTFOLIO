"use client"; // Mark this file as a Client Component because it uses React Context and state

import { createContext, useCallback, useContext, useState } from "react"; // Import React context and state hooks

interface PaintLoaderContextValue { // Define the shape of the shared paint-loader context value
  loaderKey: number; // Counter incremented whenever the splash animation should replay
  triggerLoader: () => void; // Function that triggers a replay of the splash animation
} // End PaintLoaderContextValue interface

const noop: PaintLoaderContextValue = { loaderKey: 0, triggerLoader: () => {} }; // Safe default used during SSR/prerender

const PaintLoaderContext = createContext<PaintLoaderContextValue>(noop); // Create the React context with the safe default

export function PaintLoaderProvider({ children }: { children: React.ReactNode }) { // Export provider wrapping the app
  const [loaderKey, setLoaderKey] = useState(0); // Track the current replay counter (starts at 0 for initial load)
  const triggerLoader = useCallback(() => setLoaderKey((k) => k + 1), []); // Memoized helper to increment loaderKey

  return ( // Render the context provider around all child elements
    <PaintLoaderContext.Provider value={{ loaderKey, triggerLoader }}>{/* Share loaderKey and triggerLoader */}
      {children}{/* Render the rest of the application inside the provider */}
    </PaintLoaderContext.Provider> // Close the context provider
  ); // End return statement
} // End PaintLoaderProvider component

export function usePaintLoader(): PaintLoaderContextValue { // Export custom hook to consume the loader context
  return useContext(PaintLoaderContext); // Return the nearest provider value (or the no-op fallback)
} // End usePaintLoader hook
