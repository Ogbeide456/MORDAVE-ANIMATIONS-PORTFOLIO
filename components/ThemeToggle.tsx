"use client"; // Mark this file as a Client Component because it accesses localStorage, window, and hooks

import { useEffect, useState } from "react"; // Import React hooks for state and theme synchronization
import { Moon, Sun } from "lucide-react"; // Import sun and moon icons from lucide-react

const THEME_STORAGE_KEY = "mordave-theme"; // localStorage key persisting the chosen theme
const THEME_EVENT = "mordave-theme-change"; // Custom window event to sync theme within the same tab

function applyTheme(dark: boolean) { // Apply dark or light class and data-theme attribute to <html>
  const root = window.document.documentElement; // Reference the document root (<html>)
  root.classList.toggle("dark", dark); // Add/remove the Tailwind .dark class
  root.setAttribute("data-theme", dark ? "dark" : "light"); // Set data-theme for custom CSS selectors
} // End applyTheme helper

function readStoredDark(): boolean { // Read the persisted theme preference safely
  try { // Guard against browsers blocking localStorage
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY); // Fetch saved theme string
    if (saved === "light") return false; // Return false when user picked light mode
    if (saved === "dark") return true; // Return true when user picked dark mode
  } catch { // Handle storage access errors silently
    // Fallback to current DOM state if storage is unavailable.
  } // End try/catch
  return window.document.documentElement.classList.contains("dark"); // Default to current <html> class
} // End readStoredDark helper

export function ThemeToggle() { // Export the light/dark mode toggle button component
  const [isDark, setIsDark] = useState(true); // Track current theme mode (default dark)

  useEffect(() => { // Keep this toggle synced across route changes, components, and browser tabs
    const sync = () => { // Read stored theme and update both React state and DOM
      const dark = readStoredDark(); // Fetch current stored preference
      setIsDark(dark); // Update icon/aria state
      applyTheme(dark); // Ensure <html> reflects the preference
    }; // End sync helper

    const onStorage = (event: StorageEvent) => { // Listen for theme changes from other browser tabs
      if (event.key === null || event.key === THEME_STORAGE_KEY) sync(); // Sync when our key changes or storage clears
    }; // End onStorage handler

    sync(); // Sync immediately on mount
    window.addEventListener("storage", onStorage); // Subscribe to cross-tab storage events
    window.addEventListener(THEME_EVENT, sync); // Subscribe to same-tab custom theme events
    return () => { // Clean up event listeners on unmount
      window.removeEventListener("storage", onStorage); // Remove storage listener
      window.removeEventListener(THEME_EVENT, sync); // Remove custom event listener
    }; // End cleanup callback
  }, []); // Run once on mount

  const toggleTheme = () => { // Switch between light and dark mode on button click
    const next = !isDark; // Invert current theme boolean
    setIsDark(next); // Update local React state immediately
    applyTheme(next); // Apply theme classes immediately to avoid delay
    try { // Persist choice safely
      window.localStorage.setItem(THEME_STORAGE_KEY, next ? "dark" : "light"); // Save new mode to localStorage
    } catch { // Ignore storage errors (e.g., private mode quota)
      // Ignore storage quota/privacy errors.
    } // End try/catch
    window.dispatchEvent(new Event(THEME_EVENT)); // Notify other ThemeToggle instances and OfficeScene
  }; // End toggleTheme handler

  return ( // Render the toggle icon button
    <button // Interactive theme switch button
      type="button" // Prevent accidental form submission
      onClick={toggleTheme} // Toggle light/dark mode when clicked
      className="rounded-full hover:bg-secondary/20 transition-colors" // Circular button styling (padding reset so icon fits centered)
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`} // Accessible action label
      aria-pressed={isDark} // Expose pressed state to assistive tech
    > {/* End button opening tag */}
      {isDark ? ( // Render Sun in dark mode, Moon in light mode
        <Sun className="w-[18px] h-[18px] text-secondary" /> // Sun icon sized to fit cleanly inside circle
      ) : ( // Otherwise show Moon icon
        <Moon className="w-[18px] h-[18px] text-secondary" /> // Moon icon sized to fit cleanly inside circle
      )} {/* End conditional icon */}
    </button> // Close button
  ); // End return statement
} // End ThemeToggle component
