"use client"; // Mark this file as a Client Component because it uses hooks, GSAP, Supabase, and EmailJS

import emailjs from "@emailjs/browser"; // Import EmailJS browser SDK to send contact form emails
import { useEffect, useState, useRef } from "react"; // Import React hooks for state, refs, and lifecycle effects
import type { CSSProperties } from "react"; // Import CSSProperties type for inline CSS custom properties
import Image from "next/image"; // Import Next.js optimized Image component for the hero portrait
import Link from "next/link"; // Import Next.js Link component for client-side route navigation
import { gsap } from "gsap"; // Import GSAP animation library
import { ScrollTrigger } from "gsap/ScrollTrigger"; // Import GSAP ScrollTrigger plugin for scroll-linked animations
gsap.registerPlugin(ScrollTrigger); // Register ScrollTrigger so GSAP can animate timeline items on scroll
import { // Import UI icons from lucide-react
  Box, // 3D box icon for 3D Artist & Architectural Modelling
  Compass, // Compass icon for Architectural Visualizer
  Laptop, // Laptop icon for Freelancer
  Layers, // Layers icon for Motion Designer
  Paintbrush, // Paintbrush icon for Product Designer
  Axis3d, // 3D axis icon for 3D Animator
  Film, // Film icon for 3D Animation service
  Map, // Map icon for Spatial Planning service
  PenTool, // Pen tool icon for Architectural Design service
  Ruler, // Ruler icon for Rendering & Post-Production service
  ExternalLink, // External link icon for the View Project button
} from "lucide-react"; // End lucide-react icon imports
import { SiteFooter, SiteHeader } from "@/components/SiteChrome"; // Import shared sticky header and footer
import { ToolsCarousel } from "@/components/ToolsCarousel"; // Import infinite software tools marquee carousel
import { AboutCarousel } from "@/components/AboutCarousel"; // Import stacked 3D photo carousel for About section
import { AboutStats } from "@/components/AboutStats"; // Import animated counting stats row for About section
import { OfficeScene } from "@/components/OfficeScene"; // Import interactive Three.js 3D office space scene

const ROLES = [ // Rotating professional role titles shown in the hero section
  { title: "PRODUCT DESIGNER", icon: Paintbrush }, // Product Designer role entry
  { title: "MOTION DESIGNER", icon: Layers }, // Motion Designer role entry
  { title: "3D ANIMATOR", icon: Axis3d }, // 3D Animator role entry
  { title: "FREELANCER", icon: Laptop }, // Freelancer role entry
  { title: "ARCHITECTURAL VISUALIZER", icon: Compass }, // Architectural Visualizer role entry
  { title: "3D ARTIST", icon: Box }, // 3D Artist role entry
]; // End ROLES array

function RoleScroller({ // Component that smoothly cycles the hero role title with GSAP
  role, // Currently active role object to display
  onAnimationComplete, // Callback fired after the transition timeline completes
  ready, // Flag delaying the initial slide-in until headline typing finishes
}: { // TypeScript props definition for RoleScroller
  role: (typeof ROLES)[number]; // Single entry type from ROLES array
  onAnimationComplete: () => void; // No-argument completion callback
  ready: boolean; // Boolean gate for entrance and transition animations
}) { // End props type
  const elRef = useRef<HTMLDivElement>(null); // Outer wrapper ref for initial horizontal slide-in
  const contentRef = useRef<HTMLDivElement>(null); // Inner content ref for vertical role swap animation
  const prevRoleRef = useRef(role); // Remember the previous role to skip duplicate animations
  const initialSlideRef = useRef(false); // Ensure the initial entrance animation runs only once
  const [displayRole, setDisplayRole] = useState(role); // Role currently visible in the DOM

  useEffect(() => { // Animate the role pill sliding in from the left once ready
    if (!elRef.current || !ready || initialSlideRef.current) return; // Guard until mounted, ready, and unplayed
    initialSlideRef.current = true; // Mark entrance animation as played
    gsap.fromTo( // Slide in horizontally and fade in
      elRef.current, // Target outer wrapper
      { x: -60, opacity: 0 }, // Start shifted left and invisible
      { x: 0, opacity: 1, duration: 0.55, ease: "power2.out" }, // Settle in place smoothly
    ); // End gsap.fromTo
  }, [ready]); // Re-check when ready turns true

  useEffect(() => { // Swap role text and icon vertically whenever role prop changes
    if (!contentRef.current || prevRoleRef.current === role) return; // Skip if ref missing or role unchanged
    const el = elRef.current; // Reference outer element
    const content = contentRef.current; // Reference inner content element
    prevRoleRef.current = role; // Record the new role as previous
    if (!el || !ready) return; // Skip animating before initial entrance finishes

    gsap.timeline({ onComplete: onAnimationComplete }) // Sequence exit, text swap, and enter
      .to(content, { y: 30, opacity: 0, duration: 0.25, ease: "power2.in" }) // Drop old role out downward
      .call(() => setDisplayRole(role)) // Switch displayed role while hidden
      .set(content, { y: -30, opacity: 0 }) // Position new role above center
      .to(content, { y: 0, opacity: 1, duration: 0.25, ease: "power2.out" }); // Slide new role into place
  }, [role, onAnimationComplete, ready]); // Run when role, callback, or ready changes

  const Icon = displayRole.icon; // Extract icon component for the currently visible role

  return ( // Render the animated role pill
    <div // Outer animated container
      ref={elRef} // Attach ref for horizontal entrance tween
      className="role-pill" // Role pill typography and layout class
      aria-live="polite" // Announce role changes politely to screen readers
    > {/* End outer div opening tag */}
      <div ref={contentRef} className="role-content"> {/* Inner container swapped vertically */}
        <Icon aria-hidden="true" /> {/* Decorative icon matching the active role */}
        <span>{displayRole.title}</span> {/* Active role label text */}
      </div> {/* Close inner container */}
    </div> // Close outer container
  ); // End return statement
} // End RoleScroller component

const SKILLS = [ // List of design/3D skills with proficiency percentages and SVG icon paths
  { name: "Blender", percentage: 90, icon: "/tools/blender.svg" }, // Blender proficiency bar
  { name: "Autodesk Maya", percentage: 75, icon: "/tools/maya.svg" }, // Autodesk Maya proficiency bar
  { name: "DaVinci Resolve", percentage: 70, icon: "/tools/davinci-resolve.svg" }, // DaVinci Resolve proficiency bar
  { name: "Revit", percentage: 91, icon: "/tools/revit.svg" }, // Revit proficiency bar
  { name: "3ds Max", percentage: 73, icon: "/tools/3ds-max.svg" }, // 3ds Max proficiency bar
  { name: "Twinmotion", percentage: 93, icon: "/tools/twinmotion.svg", invertDark: true }, // Twinmotion (white in dark mode)
  { name: "Unreal Engine", percentage: 50, icon: "/tools/unreal-engine.svg", invertDark: true }, // Unreal Engine (white in dark mode)
]; // End SKILLS array

function getSkillColorClass(percentage: number) { // Return the progress-bar color class for a skill score
  if (percentage <= 25) return "skill-fill-yellow"; // 0-25% uses yellow fill
  if (percentage <= 50) return "skill-fill-green"; // 26-50% uses green fill
  if (percentage <= 75) return "skill-fill-blue"; // 51-75% uses blue fill
  return "skill-fill-purple"; // 76-100% uses purple fill
} // End getSkillColorClass helper

const SERVICES = [ // Services offered by Mordave Animations rendered as a responsive card grid
  { title: "Product Design", icon: Paintbrush, description: "End-to-end product design from concept to final deliverable, blending usability, aesthetics, and brand expression." }, // Product Design card
  { title: "3D Animation", icon: Film, description: "Cinematic 3D animations that bring concepts, products, and spaces to life with motion and storytelling." }, // 3D Animation card
  { title: "3D Architectural Visualization", icon: Compass, description: "Photorealistic 3D visualizations of architectural designs for clear client communication and marketing." }, // Architectural Visualization card
  { title: "Motion Design", icon: Layers, description: "Dynamic motion graphics and visual effects that elevate brand identity and digital content." }, // Motion Design card
  { title: "Architectural Modelling", icon: Box, description: "Detailed and accurate 3D architectural models built for visualization, documentation, and presentation." }, // Architectural Modelling card
  { title: "Architectural Design", icon: PenTool, description: "Thoughtful architectural design solutions balancing functionality, sustainability, and aesthetic vision." }, // Architectural Design card
  { title: "Rendering & Post-Production", icon: Ruler, description: "High-quality rendering and polished post-production that refines visuals to a professional finish." }, // Rendering & Post-Production card
  { title: "Spatial Planning", icon: Map, description: "Efficient and human-centered spatial planning that optimizes flow, function, and experience." }, // Spatial Planning card
]; // End SERVICES array

import { createClient } from "@/lib/supabase/client"; // Import browser Supabase client factory

export function PortfolioContent({ // Export main portfolio page component
  initialSection = "home", // Section to focus or display alone
  singleSection = false, // When true, render only initialSection with Navbar and Footer
}: { // TypeScript props type
  initialSection?: string; // Optional section slug
  singleSection?: boolean; // Optional standalone-section mode flag
}) { // Begin component body
  const [activeRoleIndex, setActiveRoleIndex] = useState(0); // Index of the currently rotating hero role
  const [headlineText, setHeadlineText] = useState(""); // Typewriter substring of the hero headline
  const [headlineComplete, setHeadlineComplete] = useState(false); // Whether the hero headline finished typing
  const [introText, setIntroText] = useState(""); // Typewriter substring of the hero intro sentence
  const [roleReady, setRoleReady] = useState(false); // Gate to begin hero role rotation after headline completes
  const [dbProjects, setDbProjects] = useState<any[]>([]); // Projects fetched dynamically from Supabase
  const formRef = useRef<HTMLFormElement>(null); // Ref to the contact <form> for reading and resetting fields
  const [nameVal, setNameVal] = useState(""); // Controlled value of the Name input field
  const [emailVal, setEmailVal] = useState(""); // Controlled value of the Email input field
  const [nameError, setNameError] = useState(""); // Validation error text for the Name field
  const [emailError, setEmailError] = useState(""); // Validation error text for the Email field
  const [isSubmitting, setIsSubmitting] = useState(false); // Tracks whether EmailJS submission is in progress
  const [submitStatus, setSubmitStatus] = useState(""); // Feedback message shown after send attempt

  const handleSubmitContact = (e: React.FormEvent) => { // Validate and send contact form via EmailJS
    e.preventDefault(); // Prevent default full-page form submission
    setNameError(""); // Clear any previous name error
    setEmailError(""); // Clear any previous email error
    setSubmitStatus(""); // Clear any previous status banner

    const trimmedName = nameVal.trim(); // Remove leading/trailing whitespace from name
    const trimmedEmail = emailVal.trim(); // Remove leading/trailing whitespace from email
    const formData = new FormData(formRef.current!); // Collect form field values including message textarea
    const trimmedMessage = String(formData.get("message") ?? "").trim(); // Read and trim the message text

    if (!trimmedName || /\d/.test(trimmedName)) { // Reject empty names or names containing digits
      setNameError("Pls enter the correct name"); // Display requested name validation message
      return; // Stop submission before calling EmailJS
    } // End name validation

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // Standard email format pattern
    if (!emailRegex.test(trimmedEmail)) { // Reject malformed email addresses
      setEmailError("Enter a correct email address"); // Display requested email validation message
      return; // Stop submission before calling EmailJS
    } // End email validation

    setIsSubmitting(true); // Disable submit button and show Sending state
    const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID || "service_rhxdv1q"; // EmailJS service ID with fallback
    const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID || "template_q4kl4fo"; // EmailJS template ID with fallback
    const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY || "uTfsYIgmUHgKtHNF6"; // EmailJS public key with fallback

    const templateParams = { // Map every placeholder variable used by the EmailJS template
      name: trimmedName, // Populates {{name}}
      from_name: trimmedName, // Populates {{from_name}}
      email: trimmedEmail, // Populates {{email}}
      from_email: trimmedEmail, // Populates {{from_email}}
      reply_to: trimmedEmail, // Populates {{reply_to}}
      message: trimmedMessage, // Populates {{message}}
      to_name: "Mordave", // Populates {{to_name}}
      title: `New message from ${trimmedName}`, // Populates {{title}} in email subject
      time: new Date().toLocaleString(), // Populates {{time}} timestamp
    }; // End templateParams object

    emailjs.send(serviceId, templateId, templateParams, publicKey) // Send email through EmailJS API
      .then(() => { // Handle successful delivery
        setSubmitStatus("Message sent successfully!"); // Show confirmation message
        setIsSubmitting(false); // Re-enable submit button
        setNameVal(""); // Clear controlled name state
        setEmailVal(""); // Clear controlled email state
        if (formRef.current) formRef.current.reset(); // Clear uncontrolled textarea
      }) // End success handler
      .catch((err) => { // Handle API or network failure
        setSubmitStatus("Failed to send message. Please try again."); // Show retry error message
        setIsSubmitting(false); // Re-enable submit button
        console.error(err); // Log detailed error for debugging
      }); // End catch handler
  }; // End handleSubmitContact

  useEffect(() => { // Load saved portfolio projects from Supabase on mount
    const supabase = createClient(); // Create browser Supabase client
    supabase.from("projects").select("*").then(({ data }) => { // Query all rows from public.projects
      setDbProjects(data || []); // Save rows into state (default empty array if null)
    }); // End query promise
  }, []); // Run once on mount

  const headline = "Hi, I'm Mordave"; // Full hero greeting text for typewriter effect
  const mordaveStart = headline.indexOf("Mordave"); // Start index of highlighted name
  const mordaveEnd = mordaveStart + "Mordave".length; // End index of highlighted name
  const intro = "I design detailed models for creative brands"; // Full hero subtitle text

  useEffect(() => { // Type out the hero headline character by character
    let index = 0; // Current character count
    const interval = window.setInterval(() => { // Append one character every 28ms
      index += 1; // Advance character cursor
      setHeadlineText(headline.slice(0, index)); // Update displayed headline substring
      if (index >= headline.length) { // Stop once the full headline is shown
        window.clearInterval(interval); // Clear typing interval
        setHeadlineComplete(true); // Trigger role scroller and intro typing
      } // End completion check
    }, 28); // Typing speed in milliseconds per character
    return () => window.clearInterval(interval); // Clean up interval on unmount
  }, []); // Run once on mount

  useEffect(() => { // Delay showing/animating the role scroller slightly after headline finishes
    if (!headlineComplete) return; // Wait until headline finishes typing
    const readyTimer = window.setTimeout(() => setRoleReady(true), 400); // Enable role scroller after 400ms
    return () => window.clearTimeout(readyTimer); // Clear timer on unmount
  }, [headlineComplete]); // Re-run when headlineComplete becomes true

  useEffect(() => { // Type out the hero intro sentence after the headline finishes
    if (!headlineComplete) return; // Wait for headline completion
    let index = 0; // Current intro character count
    let typing = 0; // Interval ID for intro typing
    const startTimer = window.setTimeout(() => { // Pause 400ms before starting intro text
      typing = window.setInterval(() => { // Append one character every 12ms
        index += 1; // Advance character cursor
        setIntroText(intro.slice(0, index)); // Update visible intro substring
        if (index >= intro.length) window.clearInterval(typing); // Stop when complete
      }, 12); // Intro typing interval in ms
    }, 400); // Delay before intro typing begins

    return () => { // Clean up both timers on unmount
      window.clearTimeout(startTimer); // Cancel pending start timeout
      window.clearInterval(typing); // Cancel active typing interval
    }; // End cleanup callback
  }, [headlineComplete]); // Re-run when headlineComplete changes

  useEffect(() => { // Spawn subtle ambient floating background particles using GSAP
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; // Skip for reduced-motion users

    const field = document.createElement("div"); // Create fixed particle container element
    field.className = "particle-field"; // Apply full-viewport pointer-events-none styling
    field.setAttribute("aria-hidden", "true"); // Hide decorative particles from assistive tech
    document.body.appendChild(field); // Mount particle container onto document body

    const particles: HTMLSpanElement[] = []; // Track particle nodes for cleanup
    for (let i = 0; i < 28; i += 1) { // Generate 28 floating particles
      const particle = document.createElement("span"); // Create single particle dot
      particle.className = "floating-particle"; // Style dot color, glow, and size
      field.appendChild(particle); // Add particle into the container
      particles.push(particle); // Save reference for killing tweens on unmount
      gsap.set(particle, { // Randomize initial position and scale
        x: gsap.utils.random(0, window.innerWidth), // Random horizontal position
        y: gsap.utils.random(window.innerHeight * 0.15, window.innerHeight), // Random lower-screen start
        scale: gsap.utils.random(0.45, 1.2), // Varied dot size
      }); // End initial gsap.set
      gsap.to(particle, { // Drift particle upward while fading out forever
        y: gsap.utils.random(-150, -50), // Target vertical drift above viewport
        x: gsap.utils.random(-30, 30), // Slight horizontal wander
        opacity: 0, // Fade out as it rises
        duration: gsap.utils.random(3, 6), // Random cycle duration
        repeat: -1, // Loop indefinitely
      }); // End particle float tween
    } // End particle creation loop

    return () => { // Clean up all particle animations and DOM element on unmount
      particles.forEach((particle) => gsap.killTweensOf(particle)); // Stop each particle tween
      field.remove(); // Remove container from body
    }; // End cleanup callback
  }, []); // Run once on mount

  useEffect(() => { // Cycle through professional roles every 4.5 seconds
    if (!headlineComplete || !roleReady) return; // Wait until hero intro is ready
    let cycleTimer = 0; // Interval ID for cycling roles
    let switchTimer = 0; // Short timeout ID before switching index

    const runCycle = () => { // Advance role index after a brief pause
      switchTimer = window.setTimeout(() => { // Delay state switch slightly
        setActiveRoleIndex((current) => (current + 1) % ROLES.length); // Wrap back to 0 after last role
      }, 250); // 250ms buffer
    }; // End runCycle helper

    cycleTimer = window.setInterval(runCycle, 4500); // Trigger role switch every 4.5 seconds

    return () => { // Clear both timers on unmount
      window.clearInterval(cycleTimer); // Stop interval
      window.clearTimeout(switchTimer); // Cancel pending timeout
    }; // End cleanup callback
  }, [headlineComplete, roleReady]); // Run when hero headline and role scroller are ready

  const handleAnimationComplete = () => { }; // Placeholder completion callback for RoleScroller

  useEffect(() => { // Reveal each [data-reveal] section as the user scrolls down to it
    const observer = new IntersectionObserver( // Watch section visibility in viewport
      (entries) => // Callback receiving intersection updates
        entries.forEach((entry) => { // Inspect each observed section
          if (entry.isIntersecting) entry.target.classList.add("is-visible"); // Add fade-in class on reveal
        }), // End entries loop
      { threshold: 0, rootMargin: "0px 0px -85% 0px" }, // Trigger as section crosses upper viewport area
    ); // End IntersectionObserver creation

    document.querySelectorAll("[data-reveal]").forEach((section) => observer.observe(section)); // Observe all sections
    return () => observer.disconnect(); // Disconnect observer on unmount
  }, []); // Run once on mount

  const showSection = (name: string) => !singleSection || initialSection === name; // Show all sections on / or only the active section on /[section]
  const revealClass = (base: string) => (singleSection ? `${base} is-visible` : base); // Make standalone section immediately visible without waiting for scroll

  useEffect(() => { // Set up GSAP ScrollTrigger animations for the Experience timeline
    if (singleSection) { // On standalone /experience route, reveal cards cleanly on mount
      gsap.utils.toArray<HTMLElement>(".timeline-item").forEach((item) => { // Loop over each timeline item
        const card = item.querySelector<HTMLElement>(".timeline-card"); // Find card element
        const icon = item.querySelector<HTMLElement>(".timeline-icon"); // Find circular logo marker
        if (card) gsap.set(card, { opacity: 1, y: 0 }); // Keep card visible
        if (icon) gsap.set(icon, { opacity: 1, scale: 1 }); // Keep icon visible
      }); // End item loop
      gsap.set(".timeline-fill", { scaleY: 1 }); // Show full timeline bar on standalone route
      return; // Skip ScrollTrigger setup in single-section mode
    } // End singleSection timeline handling

    gsap.utils.toArray<HTMLElement>(".timeline-item").forEach((item) => { // Loop over each timeline item
      const card = item.querySelector<HTMLElement>(".timeline-card"); // Find card element inside item
      const icon = item.querySelector<HTMLElement>(".timeline-icon"); // Find circular logo icon element
      const iconImg = icon?.querySelector<HTMLElement>("img"); // Optional inner logo image element
      if (!card || !icon) return; // Skip malformed timeline items
      gsap.set(card, { opacity: 0, y: 40 }); // Start card hidden and shifted downward
      gsap.set(icon, { opacity: 0, scale: 0.65 }); // Start icon hidden and scaled down

      const tl = gsap.timeline({ // Build scroll-triggered reveal timeline per item
        scrollTrigger: { // Configure ScrollTrigger boundaries
          trigger: item, // Trigger off the timeline item row
          start: "top 78%", // Begin revealing when top hits 78% of viewport height
          end: "bottom 24%", // Reverse when scrolling far past
          toggleActions: "play reverse play reverse", // Replay on scroll up or down
        }, // End scrollTrigger config
      }) // End timeline config
        .to(card, { opacity: 1, y: 0, duration: 0.55, ease: "power2.out" }) // Fade and slide card up
        .to(icon, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(1.7)" }, "<"); // Pop icon in alongside card

      if (iconImg) { // Retain placeholder guard for optional logo animation
        tl // No-op timeline reference
      } // End iconImg check
    }); // End timeline-item loop

    gsap.to(".timeline-fill", { // Scrub vertical glowing progress line down the timeline center
      scaleY: 1, // Grow vertically from 0 to full height
      ease: "none", // Linearly tied to scroll position
      scrollTrigger: { // Link fill animation directly to scroll progress
        trigger: ".timeline", // Track the full timeline section
        start: "top 70%", // Start filling as timeline enters lower-middle viewport
        end: "bottom 30%", // Finish filling near end of timeline
        scrub: 1, // Smooth 1-second catch-up scrubbing
      }, // End scrollTrigger config
    }); // End timeline-fill tween

    return () => { // Clean up all ScrollTrigger instances on unmount
      ScrollTrigger.getAll().forEach((t) => t.kill()); // Destroy every ScrollTrigger
    }; // End cleanup callback
  }, [singleSection]); // Re-run if singleSection changes

  useEffect(() => { // Scroll to top for single-section pages, or to initialSection on full page
    if (singleSection) { // Dedicated section route starts cleanly at top below Navbar
      window.scrollTo({ top: 0, behavior: "auto" }); // Scroll straight to top
      return; // Done for singleSection mode
    } // End singleSection scroll handling

    const scrollToInitialSection = () => { // Compute offset scroll accounting for sticky header
      const target = document.getElementById(initialSection); // Find section element by ID
      if (!target) { // If no matching section exists
        if (initialSection === "home") window.scrollTo({ top: 0, behavior: "auto" }); // Scroll to top for home
        return; // Stop if section not found
      } // End missing target check

      const header = document.querySelector(".topbar"); // Measure sticky navbar height
      const headerHeight = header?.getBoundingClientRect().height ?? 0; // Default to 0 if absent
      const top = target.getBoundingClientRect().top + window.scrollY - headerHeight - 12; // Offset below header
      window.scrollTo({ top: Math.max(0, top), behavior: "auto" }); // Jump cleanly without negative scroll
    }; // End scrollToInitialSection helper

    const frame = window.requestAnimationFrame(scrollToInitialSection); // Run after initial paint
    const retry = window.setTimeout(scrollToInitialSection, 180); // Retry once layout/fonts settle
    return () => { // Clean up frame and timeout on unmount
      window.cancelAnimationFrame(frame); // Cancel pending animation frame
      window.clearTimeout(retry); // Cancel retry timeout
    }; // End cleanup callback
  }, [initialSection, singleSection]); // Re-run when route section or mode changes

  const currentRole = ROLES[activeRoleIndex]; // Look up the active role object for rendering

  return ( // Render the full portfolio page
    <div className="site-shell"> {/* Main background wrapper matching secondary/primary theme */}
      <SiteHeader /> {/* Shared sticky top navigation bar */}

      <main> {/* Primary semantic page content container */}
        {showSection("home") && (
          <section id="home" className={revealClass("hero")} data-reveal> {/* Hero landing section */}
            <div className="hero-visual"> {/* Left column holding portrait image */}
              <div className="portrait-wrap"> {/* Aspect-ratio container for portrait and ambient glow */}
                <div className="portrait-glow" aria-hidden="true" /> {/* Soft blurred accent glow behind portrait */}
                <Image // Optimized Next.js hero portrait image
                  src="/mordave picture.png" // Portrait image file in public/
                  alt="Shittu Moradeyo Oluwafikayomi" // Accessible alt text
                  fill // Fill parent .portrait-wrap container
                  priority // Preload hero image for fast LCP
                  sizes="(max-width: 560px) 280px, (max-width: 900px) 340px, 440px" // Responsive image sizing hints
                  className="portrait" // Styling and hover zoom class
                /> {/* End Image */}
              </div> {/* Close portrait-wrap */}
            </div> {/* Close hero-visual */}

            <div className="hero-copy"> {/* Right column holding greeting, role, intro, and CTA buttons */}
              <div className="availability"> {/* Availability status badge */}
                <span /> {/* Pulsing indicator dot */}
                Available for Projects {/* Status text */}
              </div> {/* Close availability badge */}

              <h1> {/* Main typed hero headline */}
                {headlineText.slice(0, mordaveStart)} {/* "Hi, I'm " portion */}
                <span className="brand-highlight"> {/* Highlighted accent styling for Mordave */}
                  {headlineText.slice(mordaveStart, mordaveEnd)} {/* "Mordave" portion */}
                </span> {/* Close highlight span */}
                {headlineText.slice(mordaveEnd)} {/* Any trailing characters */}
                <span className={headlineComplete ? "type-cursor done" : "type-cursor"} /> {/* Blinking typing cursor */}
              </h1> {/* Close h1 */}

              <div className="role-scroller-wrap"> {/* Container preventing layout jump during role swap */}
                <RoleScroller // Rotating role title and icon
                  role={currentRole} // Active role object
                  onAnimationComplete={handleAnimationComplete} // Optional completion callback
                  ready={roleReady} // Delay until headline typing finishes
                /> {/* End RoleScroller */}
              </div> {/* Close role-scroller-wrap */}

              <p className="hero-intro"> {/* Typed intro tagline */}
                {introText} {/* Visible intro substring */}
                {introText.length < intro.length && <span className="type-cursor" />} {/* Cursor while typing */}
              </p> {/* Close hero-intro */}

              <div className="hero-actions"> {/* Row of landing page CTA buttons */}
                <Link className="hero-button hero-button-primary" href="/contact">Contact Me</Link> {/* Primary CTA to Contact */}
                <a className="hero-button" href="/CV.pdf" target="_blank" rel="noreferrer">Beyond the Lines</a> {/* Secondary CTA opening CV */}
              </div> {/* Close hero-actions */}
            </div> {/* Close hero-copy */}

            <ToolsCarousel /> {/* Full-width infinite scrolling software icons strip */}
          </section>
        )} {/* Close hero section */}

        {showSection("about") && (
          <section id="about" className={revealClass("content-section")} data-reveal> {/* About Me section */}
            {/* <p className="section-kicker">01 — About</p> */}
            <h2>About</h2> {/* Section heading */}
            <div className="about-body"> {/* Two-column About layout: carousel/stats on left, copy/skills on right */}
              <div className="about-media-column"> {/* Left column stacking photo carousel and stats */}
                <AboutCarousel /> {/* Stacked 3D rotating photo gallery */}
                <AboutStats /> {/* Animated 00+ -> target counting statistics */}
              </div> {/* Close about-media-column */}
              <div className="about-copy-column"> {/* Right column holding bio text and skills card */}
                <p>Hi, I&apos;m Shittu Moradeyo Oluwafikayomi and I&apos;m the CEO of Mordave Animations. Through my studio I help client tell visual stories and showcase ideas through 3D animations, motion designs, product designs and architectural visualizations. <br /><br />Since launching my creative journey on March 2025, and building on my background as a graduate of Architecture from Covenant University, I have honed my craft in Autodesk, Maya, Blender and a couple of other design softwares that help deliver clean brand expressive visual works</p> {/* Justified About bio paragraph */}
                <div className="skills-card"> {/* Glassmorphism card listing software proficiency bars */}
                  <h3 className="skills-heading">Skills</h3> {/* Skills subheading */}
                  <div className="skills-grid"> {/* Vertical stack of skill bar rows */}
                    {SKILLS.map((skill) => ( // Render each skill row
                      <div key={skill.name} className="skill-item"> {/* Individual skill bar row */}
                        <div className="skill-info"> {/* Row header with icon, name, and percentage */}
                          <div className="skill-name-wrap"> {/* Icon + skill name wrapper */}
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img className={`skill-icon${skill.invertDark ? " skill-icon-dark-invert" : ""}`} src={skill.icon} alt="" /> {/* Tool SVG icon */}
                            <span className="skill-name">{skill.name}</span> {/* Tool name label */}
                          </div> {/* Close skill-name-wrap */}
                          <span className="skill-percentage">{skill.percentage}%</span> {/* Percentage shown on hover */}
                        </div> {/* Close skill-info */}
                        <div className="skill-progress-bg"> {/* Progress bar track */}
                          <div // Colored animated progress bar fill
                            className={`skill-progress-fill ${getSkillColorClass(skill.percentage)}`} // Pick fill color by score
                            style={{ "--progress-width": `${skill.percentage}%` } as CSSProperties} // Pass target width as CSS var
                          /> {/* End progress fill */}
                        </div> {/* Close progress track */}
                      </div> // Close skill item
                    ))} {/* End SKILLS map */}
                  </div> {/* Close skills-grid */}
                </div> {/* Close skills-card */}
              </div> {/* Close about-copy-column */}
            </div> {/* Close about-body */}
          </section>
        )} {/* Close About section */}

        {showSection("services") && (
          <section id="services" className={revealClass("content-section")} data-reveal> {/* Services section */}
            <h2>Services</h2> {/* Section heading */}
            <div className="services-list"> {/* Responsive grid of service cards */}
              {SERVICES.map((service) => { // Render each offered service
                const Icon = service.icon; // Extract lucide-react icon component
                return ( // Return service card JSX
                  <div key={service.title} className="skills-card service-card"> {/* Service card reusing glass style */}
                    <Icon aria-hidden="true" className="service-icon" /> {/* Service icon */}
                    <h3 className="skills-heading">{service.title}</h3> {/* Service title */}
                    <p>{service.description}</p> {/* Service description text */}
                  </div> // Close service card
                ); // End map return
              })} {/* End SERVICES map */}
            </div> {/* Close services-list */}
          </section>
        )} {/* Close Services section */}

        {showSection("experience") && (
          <section id="experience" className="experience-timeline"> {/* Experience timeline section */}
            <h2>Experience</h2> {/* Section heading */}
            <div className="timeline"> {/* Centered timeline wrapper */}
              <div className="timeline-track" aria-hidden="true"> {/* Vertical background timeline track */}
                <div className="timeline-fill"></div> {/* Scroll-scrubbed progress bar fill */}
              </div> {/* Close timeline-track */}

              <article className="timeline-item"> {/* First timeline entry: Anetorplus internship */}
                <div className="timeline-icon"> {/* Circular logo marker on timeline */}
                  <img src="/anetorplus-logo.png" alt="Anetorplus" /> {/* Company logo */}
                </div> {/* Close timeline-icon */}
                <div className="timeline-card"> {/* Content card for internship details */}
                  <h3>Architectural Intern / 3D Visualizer</h3> {/* Role title */}
                  <p>Anetorplus Limited — 6 Months</p> {/* Company and duration */}
                  <ul> {/* Bullet list of responsibilities */}
                    <li>Assisted with architectural design and visualization tasks for various projects.</li> {/* Responsibility 1 */}
                    <li>Developed 3D models and architectural visualizations to communicate design concepts.</li> {/* Responsibility 2 */}
                    <li>Produced architectural presentations and visual materials for design development and client communication.</li> {/* Responsibility 3 */}
                    <li>Collaborated with architects and other members of the design team.</li> {/* Responsibility 4 */}
                    <li>Gained practical exposure to architectural practice, design development, and professional workflows.</li> {/* Responsibility 5 */}
                    <li>Participated in a design competition and emerged as a winner, demonstrating creativity, design thinking, and effective visual communication.</li> {/* Responsibility 6 */}
                  </ul> {/* Close bullet list */}
                </div> {/* Close timeline-card */}
              </article> {/* Close first timeline-item */}

              <article className="timeline-item"> {/* Second timeline entry: Covenant University degree */}
                <div className="timeline-icon"> {/* Circular logo marker on timeline */}
                  <img src="/cu-logo.png" alt="Covenant University" /> {/* University logo */}
                </div> {/* Close timeline-icon */}
                <div className="timeline-card"> {/* Content card for degree details */}
                  <h3>Bachelor&apos;s Degree in Architecture</h3> {/* Degree title */}
                  <p>Covenant University, Ota, Nigeria — 2022 – 2026</p> {/* Institution, location, and years */}
                  <ul> {/* Bullet list of coursework and research */}
                    <li>Studied architectural design, building technology, environmental design, construction, structures, and architectural theory.</li> {/* Bullet 1 */}
                    <li>Developed practical skills in architectural representation, digital modelling, visualization, and presentation.</li> {/* Bullet 2 */}
                    <li>Completed undergraduate research examining the relationship between workplace architecture, user wellbeing, and staff efficiency.</li> {/* Bullet 3 */}
                    <li>General research into salutogenic design strategies in workplace architecture, investigating natural lighting, ventilation, biophilic elements, spatial quality, materials, and office layouts.</li> {/* Bullet 4 */}
                  </ul> {/* Close bullet list */}
                </div> {/* Close timeline-card */}
              </article> {/* Close second timeline-item */}
            </div> {/* Close timeline */}
          </section>
        )} {/* Close Experience section */}

        {showSection("projects") && (
          <section id="projects" className={revealClass("content-section")} data-reveal> {/* Projects gallery section */}
            <h2>Projects</h2> {/* Section heading */}
            <div className="projects-grid"> {/* Responsive grid of project cards */}
              {dbProjects.map((project) => ( // Render each project fetched from Supabase
                <div key={project.id} className="project-card group"> {/* Card wrapper (non-clickable image/title) */}
                  <div className="project-img-wrap"> {/* Cover image container */}
                    <img src={project.cover_image} alt={project.project_title} /> {/* Project cover image */}
                  </div> {/* Close project-img-wrap */}
                  <div className="project-card-body"> {/* Card content below cover image */}
                    <h3 className="project-title">{project.project_title}</h3> {/* Project title */}
                    {project.project_description && ( // Show main description when present
                      <p className="project-description">{project.project_description}</p> // Clamped project description
                    )} {/* End conditional description */}
                    <Link // Button linking to the project's dedicated route
                      href={`/projects/${project.slug}`} // Dynamic project detail route URL
                      className="project-view-btn" // Button styling class
                      aria-label={`View ${project.project_title} details`} // Accessible button label
                    > {/* End Link opening tag */}
                      <ExternalLink size={15} aria-hidden="true" className="project-view-icon" /> {/* Lucide external-link icon */}
                      <span>View Project</span> {/* Button text */}
                    </Link> {/* Close View Project link */}
                  </div> {/* Close project-card-body */}
                </div> // Close project-card
              ))} {/* End dbProjects map */}
            </div> {/* Close projects-grid */}
          </section>
        )} {/* Close Projects section */}

        {showSection("contact") && (
          <section id="contact" className={revealClass("content-section contact-section")} data-reveal> {/* Contact section */}
            {/*  <p className="section-kicker">04 — Contact</p> */}
            <h2>Contact</h2> {/* Section heading */}
            <div className="contact-layout"> {/* Grid: form col 1, 3D office col 2, Instagram button row 2 col 1 */}
              <form ref={formRef} onSubmit={handleSubmitContact} className="contact-form"> {/* EmailJS contact form */}
                <div className="contact-field"> {/* Name field group */}
                  <div className="contact-label-row"> {/* Label + inline validation error row */}
                    <label htmlFor="name">Name</label> {/* Name input label */}
                    {nameError && <span className="contact-error">{nameError}</span>} {/* Show error if invalid */}
                  </div> {/* Close label row */}
                  <input // Text input for sender's name
                    type="text" // Plain text field
                    name="from_name" // Field name attribute
                    id="name" // Connects to label htmlFor="name"
                    value={nameVal} // Controlled input value
                    onChange={(e) => { setNameVal(e.target.value); setNameError(""); }} // Update value and clear error
                    placeholder="Enter your Name" // Placeholder text
                    required // Mark field as required
                  /> {/* End name input */}
                </div> {/* Close name field */}
                <div className="contact-field"> {/* Email field group */}
                  <div className="contact-label-row"> {/* Label + inline validation error row */}
                    <label htmlFor="email">Email</label> {/* Email input label */}
                    {emailError && <span className="contact-error">{emailError}</span>} {/* Show error if invalid */}
                  </div> {/* Close label row */}
                  <input // Email input for sender's address
                    type="email" // Browser email input type
                    name="reply_to" // Field name attribute
                    id="email" // Connects to label htmlFor="email"
                    value={emailVal} // Controlled input value
                    onChange={(e) => { setEmailVal(e.target.value); setEmailError(""); }} // Update value and clear error
                    placeholder="Enter your Email-address" // Placeholder text
                    required // Mark field as required
                  /> {/* End email input */}
                </div> {/* Close email field */}
                <div className="contact-field"> {/* Message field group */}
                  <label htmlFor="message">Message</label> {/* Message textarea label */}
                  <textarea name="message" id="message" placeholder="Enter your Message" required></textarea> {/* Message box */}
                </div> {/* Close message field */}
                {submitStatus && <p className="contact-status">{submitStatus}</p>} {/* Display send success/failure status */}
                <button type="submit" disabled={isSubmitting} className="contact-submit"> {/* Form submit button */}
                  {isSubmitting ? "Sending..." : "Submit"} {/* Dynamic button label while sending */}
                </button> {/* Close submit button */}
              </form> {/* Close contact form */}

              <OfficeScene /> {/* Interactive Three.js 3D rotatable office space beside the form */}

              <a // Centered Instagram DM link button underneath the contact form
                className="contact-instagram-btn" // Styling with dominant/secondary mix and centered placement
                href="https://www.instagram.com/h_mordave/" // Mordave Instagram URL
                target="_blank" // Open in new browser tab
                rel="noopener noreferrer" // Security best practice for external links
              > {/* End anchor opening tag */}
                Or send me a message on{" "} {/* Leading button copy */}
                <i className="contact-instagram-icon" aria-hidden="true"> {/* Icon wrapper element */}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18"> {/* Inline Instagram SVG */}
                    <rect x="3" y="3" width="18" height="18" rx="5" /> {/* Rounded outer camera square */}
                    <circle cx="12" cy="12" r="4" /> {/* Center camera lens */}
                    <circle cx="17.5" cy="6.5" r=".8" fill="currentColor" stroke="none" /> {/* Top-right camera flash */}
                  </svg> {/* Close Instagram SVG */}
                </i> {/* Close icon wrapper */}
                Instagram {/* Trailing button text */}
              </a> {/* Close Instagram button */}
            </div> {/* Close contact-layout */}

            {/* <a href="mailto:shittumuradeyo@gmail.com">shittumuradeyo@gmail.com</a> */}
          </section>
        )} {/* Close Contact section */}
      </main> {/* Close main */}

      <SiteFooter /> {/* Shared site footer */}
    </div> // Close site-shell
  ); // End return statement
} // End PortfolioContent component
