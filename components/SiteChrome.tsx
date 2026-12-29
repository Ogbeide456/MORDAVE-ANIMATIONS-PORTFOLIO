"use client"; // Mark this file as a Client Component because it manages mobile menu state and clicks

import { useState } from "react"; // Import useState for toggling the mobile navigation menu
import Link from "next/link"; // Import Next.js Link for client-side navigation
import { Mail, Menu, X } from "lucide-react"; // Import standard UI icons from lucide-react
import { ThemeToggle } from "@/components/ThemeToggle"; // Import the shared light/dark theme toggle button
import { usePaintLoader } from "@/components/PaintLoaderContext"; // Import hook to replay paint-ball splash on logo click

const NAV_ITEMS = ["Home", "About", "Services", "Experience", "Projects", "Contact"]; // Primary navigation link labels

function GitHubIcon() { // Inline SVG component for the GitHub logo
  return ( // Return GitHub SVG markup
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"> {/* Decorative SVG inheriting text color */}
      <path d="M12 .7a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.24c-3.34.73-4.04-1.42-4.04-1.42-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.21.08 1.84 1.24 1.84 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1-.32 3.3 1.23A11.5 11.5 0 0 1 12 6.3c1.02 0 2.04.14 3 .4 2.28-1.55 3.29-1.23 3.29-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.62-5.93.43.37.81 1.1.81 2.22v3.3c0 .32.21.7.82.58A12 12 0 0 0 12 .7Z" /> {/* GitHub mark path */}
    </svg> // Close SVG
  ); // End return statement
} // End GitHubIcon component

function LinkedInIcon() { // Inline SVG component for the LinkedIn logo
  return ( // Return LinkedIn SVG markup
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"> {/* Decorative SVG inheriting text color */}
      <path d="M5.34 7.94H1.67V22h3.67V7.94ZM3.51 1A2.13 2.13 0 1 0 3.5 5.26 2.13 2.13 0 0 0 3.51 1ZM22.33 13.77c0-4.24-2.26-6.21-5.28-6.21a4.56 4.56 0 0 0-4.13 2.27V7.94H9.25V22h3.67v-6.97c0-1.84.35-3.63 2.64-3.63 2.25 0 2.28 2.11 2.28 3.75V22h3.67l.82-8.23Z" /> {/* LinkedIn mark path */}
    </svg> // Close SVG
  ); // End return statement
} // End LinkedInIcon component

function InstagramIcon() { // Inline SVG component for the Instagram logo
  return ( // Return Instagram SVG markup
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"> {/* Stroked outline SVG */}
      <rect x="3" y="3" width="18" height="18" rx="5" /> {/* Rounded outer camera square */}
      <circle cx="12" cy="12" r="4" /> {/* Center camera lens circle */}
      <circle cx="17.5" cy="6.5" r=".8" fill="currentColor" stroke="none" /> {/* Top-right flash dot */}
    </svg> // Close SVG
  ); // End return statement
} // End InstagramIcon component

function XIcon() { // Inline SVG component for the X (formerly Twitter) logo
  return ( // Return X SVG markup
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"> {/* Decorative SVG inheriting text color */}
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /> {/* Standard X mark path */}
    </svg> // Close SVG
  ); // End return statement
} // End XIcon component

export function SiteHeader() { // Export the shared sticky navigation bar used across pages
  const [menuOpen, setMenuOpen] = useState(false); // Track whether the mobile dropdown menu is open
  const { triggerLoader } = usePaintLoader(); // Get function to replay the paint-ball loader animation

  const goHome = (e: React.MouseEvent) => { // Handle clicking the MORDAVE logo
    triggerLoader(); // Replay the paint-ball animation
    if (window.location.pathname === "/") { // If already on the home route
      e.preventDefault(); // Prevent redundant Link navigation
      window.location.reload(); // Force a full page refresh as requested
    } // End home path check
  }; // End goHome handler

  return ( // Return the header JSX
    <header className="topbar"> {/* Sticky blurred top navigation bar */}
      <Link className="brand" href="/" aria-label="Mordave home" onClick={goHome}> {/* Brand logo link */}
        <span className="brand-prefix">MOR</span><span>DAVE</span> {/* Styled two-part MORDAVE wordmark */}
      </Link> {/* Close brand link */}

      <nav className={`nav-links ${menuOpen ? "nav-open" : ""}`} aria-label="Primary navigation"> {/* Responsive nav links */}
        {NAV_ITEMS.map((item) => ( // Render each navigation item
          <Link // Next.js navigation link (no paint-ball trigger on nav items)
            key={item} // Use label as unique key
            href={item === "Home" ? "/" : `/${item.toLowerCase()}`} // Map Home to "/" and others to "/<section>"
            onClick={() => setMenuOpen(false)} // Close mobile dropdown after clicking a link
          > {/* End Link opening tag */}
            {item} {/* Visible link text */}
          </Link> // Close Link
        ))} {/* End NAV_ITEMS map */}
      </nav> {/* Close nav */}

      <div className="nav-actions"> {/* Right-aligned action controls */}
        <ThemeToggle /> {/* Light/dark theme switcher button */}
        <button // Mobile hamburger menu button (hidden on desktop via CSS)
          className="menu-button" // CSS class controlling responsive visibility
          type="button" // Prevent form submission behavior
          aria-label={menuOpen ? "Close navigation" : "Open navigation"} // Accessible button label
          aria-expanded={menuOpen} // Indicate dropdown open/closed state
          onClick={() => setMenuOpen((open) => !open)} // Toggle mobile menu state
        > {/* End button opening tag */}
          {menuOpen ? <X /> : <Menu />} {/* Show X when open, hamburger Menu when closed */}
        </button> {/* Close menu button */}
      </div> {/* Close nav-actions */}
    </header> // Close header
  ); // End return statement
} // End SiteHeader component

export function SiteFooter() { // Export the shared site footer used across pages
  const { triggerLoader } = usePaintLoader(); // Get function to replay the paint-ball loader animation

  const goHome = (e: React.MouseEvent) => { // Handle clicking the footer MORDAVE logo
    triggerLoader(); // Replay the paint-ball animation
    if (window.location.pathname === "/") { // If already on the home route
      e.preventDefault(); // Prevent redundant Link navigation
      window.location.reload(); // Force a full page refresh
    } // End home path check
  }; // End goHome handler

  return ( // Return the footer JSX
    <footer className="footer"> {/* Main footer container */}
      <div className="footer-top"> {/* Upper row: brand logo and navigation links */}
        <Link className="brand" href="/" aria-label="Mordave home" onClick={goHome}> {/* Footer logo link */}
          <span className="brand-prefix">MOR</span><span>DAVE</span> {/* Two-part MORDAVE wordmark */}
        </Link> {/* Close logo link */}
        <nav className="footer-nav" aria-label="Footer navigation"> {/* Footer navigation links */}
          {NAV_ITEMS.map((item) => ( // Render each navigation link
            <Link key={item} href={item === "Home" ? "/" : `/${item.toLowerCase()}`}> {/* Route to home or section */}
              {item} {/* Visible link text */}
            </Link> // Close Link
          ))} {/* End NAV_ITEMS map */}
        </nav> {/* Close footer nav */}
      </div> {/* Close footer-top */}
      <div className="footer-bottom"> {/* Lower row: copyright and social icons */}
        <p>© 2026 Shittu Moradeyo Oluwafikayomi</p> {/* Copyright notice */}
        <div className="socials"> {/* Social media icon button row */}
          <a href="mailto:mordave7722@gmail.com" aria-label="Email Mordave"><Mail /></a> {/* Direct email link */}
          <a href="tel:+2348149668402" aria-label="Call Mordave"><span className="phone-icon">☎</span></a> {/* Phone call link */}
          <a href="https://instagram.com/mordave_h" target="_blank" rel="noreferrer" aria-label="Instagram"><InstagramIcon /></a> {/* Instagram profile link */}
          <a href="https://x.com/Mordave_h" target="_blank" rel="noreferrer" aria-label="X"><XIcon /></a> {/* X profile link */}
          {/* <a href="https://github.com/" target="_blank" rel="noreferrer" aria-label="GitHub"><GitHubIcon /></a> */}
          <a href="https://linkedin.com/" target="_blank" rel="noreferrer" aria-label="LinkedIn"><LinkedInIcon /></a> {/* LinkedIn profile link */}
        </div> {/* Close socials row */}
      </div> {/* Close footer-bottom */}
    </footer> // Close footer
  ); // End return statement
} // End SiteFooter component
