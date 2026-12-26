"use client";

import { useEffect, useState, useRef } from "react";
import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);
import {
  Box,
  Compass,
  Laptop,
  Layers,
  Mail,
  Menu,
  Paintbrush,
  Axis3d,
  Film,
  Map,
  PenTool,
  Ruler,
  X,
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ToolsCarousel } from "@/components/ToolsCarousel";
import { AboutCarousel } from "@/components/AboutCarousel";

const NAV_ITEMS = ["Home", "About", "Services", "Experience", "Projects", "Contact"];

const ROLES = [
  { title: "PRODUCT DESIGNER", icon: Paintbrush },
  { title: "MOTION DESIGNER", icon: Layers },
  { title: "3D ANIMATOR", icon: Axis3d },
  { title: "FREELANCER", icon: Laptop},
  { title: "ARCHITECTURAL VISUALIZER", icon: Compass },
  { title: "3D ARTIST", icon: Box },
  
];

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .7a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.24c-3.34.73-4.04-1.42-4.04-1.42-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.21.08 1.84 1.24 1.84 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1-.32 3.3 1.23A11.5 11.5 0 0 1 12 6.3c1.02 0 2.04.14 3 .4 2.28-1.55 3.29-1.23 3.29-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.62-5.93.43.37.81 1.1.81 2.22v3.3c0 .32.21.7.82.58A12 12 0 0 0 12 .7Z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M5.34 7.94H1.67V22h3.67V7.94ZM3.51 1A2.13 2.13 0 1 0 3.5 5.26 2.13 2.13 0 0 0 3.51 1ZM22.33 13.77c0-4.24-2.26-6.21-5.28-6.21a4.56 4.56 0 0 0-4.13 2.27V7.94H9.25V22h3.67v-6.97c0-1.84.35-3.63 2.64-3.63 2.25 0 2.28 2.11 2.28 3.75V22h3.67l.82-8.23Z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r=".8" fill="currentColor" stroke="none" />
    </svg>
  );
}

function RoleScroller({
  role,
  onAnimationComplete,
  ready,
}: {
  role: (typeof ROLES)[number];
  onAnimationComplete: () => void;
  ready: boolean;
}) {
  const elRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const prevRoleRef = useRef(role);
  const initialSlideRef = useRef(false);
  const [displayRole, setDisplayRole] = useState(role);

  useEffect(() => {
    if (!elRef.current || !ready || initialSlideRef.current) return;
    initialSlideRef.current = true;
    gsap.fromTo(
      elRef.current,
      { x: -60, opacity: 0 },
      { x: 0, opacity: 1, duration: 0.55, ease: "power2.out" },
    );
  }, [ready]);

  useEffect(() => {
    if (!contentRef.current || prevRoleRef.current === role) return;
    const el = elRef.current;
    const content = contentRef.current;
    prevRoleRef.current = role;
    if (!el || !ready) return;

    gsap.timeline({ onComplete: onAnimationComplete })
      .to(content, { y: 30, opacity: 0, duration: 0.25, ease: "power2.in" })
      .call(() => setDisplayRole(role))
      .set(content, { y: -30, opacity: 0 })
      .to(content, { y: 0, opacity: 1, duration: 0.25, ease: "power2.out" });
  }, [role, onAnimationComplete, ready]);

  const Icon = displayRole.icon;

  return (
    <div
      ref={elRef}
      className="role-pill"
      aria-live="polite"
    >
      <div ref={contentRef} className="role-content">
        <Icon aria-hidden="true" />
        <span>{displayRole.title}</span>
      </div>
    </div>
  );
}

const SKILLS = [
  { name: "Blender", percentage: 90, icon: "/tools/blender.svg" },
  { name: "Autodesk Maya", percentage: 75, icon: "/tools/maya.svg" },
  { name: "DaVinci Resolve", percentage: 70, icon: "/tools/davinci-resolve.svg" },
  { name: "Revit", percentage: 91, icon: "/tools/revit.svg" },
  { name: "3ds Max", percentage: 73, icon: "/tools/3ds-max.svg" },
  { name: "Twinmotion", percentage: 93, icon: "/tools/twinmotion.svg", invertDark: true },
  { name: "Unreal Engine", percentage: 50, icon: "/tools/unreal-engine.svg", invertDark: true },
];

function getSkillColorClass(percentage: number) {
  if (percentage <= 25) return "skill-fill-yellow";
  if (percentage <= 50) return "skill-fill-green";
  if (percentage <= 75) return "skill-fill-blue";
  return "skill-fill-purple";
}

const SERVICES = [
  { title: "Product Design", icon: Paintbrush, description: "End-to-end product design from concept to final deliverable, blending usability, aesthetics, and brand expression." },
  { title: "3D Animation", icon: Film, description: "Cinematic 3D animations that bring concepts, products, and spaces to life with motion and storytelling." },
  { title: "3D Architectural Visualization", icon: Compass, description: "Photorealistic 3D visualizations of architectural designs for clear client communication and marketing." },
  { title: "Motion Design", icon: Layers, description: "Dynamic motion graphics and visual effects that elevate brand identity and digital content." },
  { title: "Architectural Modelling", icon: Box, description: "Detailed and accurate 3D architectural models built for visualization, documentation, and presentation." },
  { title: "Architectural Design", icon: PenTool, description: "Thoughtful architectural design solutions balancing functionality, sustainability, and aesthetic vision." },
  { title: "Rendering & Post-Production", icon: Ruler, description: "High-quality rendering and polished post-production that refines visuals to a professional finish." },
  { title: "Spatial Planning", icon: Map, description: "Efficient and human-centered spatial planning that optimizes flow, function, and experience." },
];

import { createClient } from "@/lib/supabase/client";

export function PortfolioContent({ initialSection = "home" }: { initialSection?: string }) {
  const [activeRoleIndex, setActiveRoleIndex] = useState(0);
  const [headlineText, setHeadlineText] = useState("");
  const [headlineComplete, setHeadlineComplete] = useState(false);
  const [introText, setIntroText] = useState("");
  const [roleReady, setRoleReady] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dbProjects, setDbProjects] = useState<any[]>([]);

  useEffect(() => {
    const supabase = createClient();
    supabase.from("projects").select("*").then(({ data }) => {
      setDbProjects(data || []);
    });
  }, []);

  const headline = "Hi, I'm Mordave";
  const mordaveStart = headline.indexOf("Mordave");
  const mordaveEnd = mordaveStart + "Mordave".length;
  const intro = "I design detailed models for creative brands";

  useEffect(() => {
    let index = 0;
    const interval = window.setInterval(() => {
      index += 1;
      setHeadlineText(headline.slice(0, index));
      if (index >= headline.length) {
        window.clearInterval(interval);
        setHeadlineComplete(true);
      }
    }, 28);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!headlineComplete) return;
    const readyTimer = window.setTimeout(() => setRoleReady(true), 400);
    return () => window.clearTimeout(readyTimer);
  }, [headlineComplete]);

  useEffect(() => {
    if (!headlineComplete) return;
    let index = 0;
    let typing = 0;
    const startTimer = window.setTimeout(() => {
      typing = window.setInterval(() => {
        index += 1;
        setIntroText(intro.slice(0, index));
        if (index >= intro.length) window.clearInterval(typing);
      }, 12);
    }, 400);

    return () => {
      window.clearTimeout(startTimer);
      window.clearInterval(typing);
    };
  }, [headlineComplete]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const field = document.createElement("div");
    field.className = "particle-field";
    field.setAttribute("aria-hidden", "true");
    document.body.appendChild(field);

    const particles: HTMLSpanElement[] = [];
    for (let i = 0; i < 28; i += 1) {
      const particle = document.createElement("span");
      particle.className = "floating-particle";
      field.appendChild(particle);
      particles.push(particle);
      gsap.set(particle, {
        x: gsap.utils.random(0, window.innerWidth),
        y: gsap.utils.random(window.innerHeight * 0.15, window.innerHeight),
        scale: gsap.utils.random(0.45, 1.2),
      });
      gsap.to(particle, {
        y: gsap.utils.random(-150, -50),
        x: gsap.utils.random(-30, 30),
        opacity: 0,
        duration: gsap.utils.random(3, 6),
        repeat: -1,
      });
    }

    return () => {
      particles.forEach((particle) => gsap.killTweensOf(particle));
      field.remove();
    };
  }, []);

  useEffect(() => {
    if (!headlineComplete || !roleReady) return;
    let cycleTimer = 0;
    let switchTimer = 0;

    const runCycle = () => {
      switchTimer = window.setTimeout(() => {
        setActiveRoleIndex((current) => (current + 1) % ROLES.length);
      }, 250);
    };

    cycleTimer = window.setInterval(runCycle, 4500);

    return () => {
      window.clearInterval(cycleTimer);
      window.clearTimeout(switchTimer);
    };
  }, [headlineComplete, roleReady]);

  const handleAnimationComplete = () => {};

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("is-visible");
        }),
      { threshold: 0, rootMargin: "0px 0px -85% 0px" },
    );

    document.querySelectorAll("[data-reveal]").forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    gsap.utils.toArray<HTMLElement>(".timeline-item").forEach((item) => {
      const card = item.querySelector<HTMLElement>(".timeline-card");
      const icon = item.querySelector<HTMLElement>(".timeline-icon");
      const iconImg = icon?.querySelector<HTMLElement>("img");
      if (!card || !icon) return;
      gsap.set(card, { opacity: 0, y: 40 });
      gsap.set(icon, { opacity: 0, scale: 0.65 });
      

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: item,
          start: "top 78%",
          end: "bottom 24%",
          toggleActions: "play reverse play reverse",
        },
      })
        .to(card, { opacity: 1, y: 0, duration: 0.55, ease: "power2.out" })
        .to(icon, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(1.7)" }, "<");

      if (iconImg) {
        tl
      }
    });

    gsap.to(".timeline-fill", {
      scaleY: 1,
      ease: "none",
      scrollTrigger: {
        trigger: ".timeline",
        start: "top 70%",
        end: "bottom 30%",
        scrub: 1,
      },
    });

    return () => {
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  useEffect(() => {
    const scrollToInitialSection = () => {
      const target = document.getElementById(initialSection);
      if (!target) {
        if (initialSection === "home") window.scrollTo({ top: 0, behavior: "auto" });
        return;
      }

      const header = document.querySelector(".topbar");
      const headerHeight = header?.getBoundingClientRect().height ?? 0;
      const top = target.getBoundingClientRect().top + window.scrollY - headerHeight - 12;
      window.scrollTo({ top: Math.max(0, top), behavior: "auto" });
    };

    const frame = window.requestAnimationFrame(scrollToInitialSection);
    const retry = window.setTimeout(scrollToInitialSection, 180);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(retry);
    };
  }, [initialSection]);

  const currentRole = ROLES[activeRoleIndex];
  const markNavigation = () => {
    window.sessionStorage.setItem("mordave-navigation", "true");
    setMenuOpen(false);
  };

  return (
    <div className="site-shell">
      <header className="topbar">
        <Link className="brand" href="/" aria-label="Mordave home" onClick={markNavigation}>
          <span className="brand-prefix">MOR</span><span>DAVE</span>
        </Link>

        <nav className={`nav-links ${menuOpen ? "nav-open" : ""}`} aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item}
              href={item === "Home" ? "/" : `/${item.toLowerCase()}`}
              onClick={markNavigation}
            >
              {item}
            </Link>
          ))}
        </nav>

        <div className="nav-actions">
          <ThemeToggle />
          <button
            className="menu-button"
            type="button"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      <main>
        <section id="home" className="hero" data-reveal>
          <div className="hero-visual">
            <div className="portrait-wrap">
              <div className="portrait-glow" aria-hidden="true" />
              <Image
                src="/mordave picture.png"
                alt="Shittu Moradeyo Oluwafikayomi"
                fill
                priority
                sizes="(max-width: 560px) 280px, (max-width: 900px) 340px, 440px"
                className="portrait"
              />
            </div>
          </div>

          <div className="hero-copy">
            <div className="availability">
              <span />
              Available for Projects
            </div>

            <h1>
              {headlineText.slice(0, mordaveStart)}
              <span className="brand-highlight">
                {headlineText.slice(mordaveStart, mordaveEnd)}
              </span>
              {headlineText.slice(mordaveEnd)}
              <span className={headlineComplete ? "type-cursor done" : "type-cursor"} />
            </h1>

            <div className="role-scroller-wrap">
              <RoleScroller
                role={currentRole}
                onAnimationComplete={handleAnimationComplete}
                ready={roleReady}
              />
            </div>

            <p className="hero-intro">
              {introText}
              {introText.length < intro.length && <span className="type-cursor" />}
            </p>

            <div className="hero-actions">
              <Link className="hero-button hero-button-primary" href="/contact" onClick={markNavigation}>Contact Me</Link>
              <a className="hero-button" href="/CV.pdf" target="_blank" rel="noreferrer">Beyond the Lines</a>
            </div>
          </div>

          <ToolsCarousel />
        </section>

        <section id="about" className="content-section" data-reveal>
          {/* <p className="section-kicker">01 — About</p> */}
          <h2>About</h2>
          <div className="about-body">
            <AboutCarousel />
            <div className="about-copy-column">
              <p>Hi, I&apos;m Shittu Moradeyo Oluwafikayomi and I&apos;m the CEO of Mordave Animations. Through my studio I help client tell visual stories and showcase ideas through 3D animations, motion designs, product designs and architectural visualizations. <br /><br />Since launching my creative journey on March 2025, and building on my background as a graduate of Architecture from Covenant University, I have honed my craft in Autodesk, Maya, Blender and a couple of other design softwares that help deliver clean brand expressive visual works</p>
              <div className="skills-card">
                <h3 className="skills-heading">Skills</h3>
                <div className="skills-grid">
                  {SKILLS.map((skill) => (
                    <div key={skill.name} className="skill-item">
                      <div className="skill-info">
                        <div className="skill-name-wrap">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img className={`skill-icon${skill.invertDark ? " skill-icon-dark-invert" : ""}`} src={skill.icon} alt="" />
                          <span className="skill-name">{skill.name}</span>
                        </div>
                        <span className="skill-percentage">{skill.percentage}%</span>
                      </div>
                      <div className="skill-progress-bg">
                        <div
                          className={`skill-progress-fill ${getSkillColorClass(skill.percentage)}`}
                          style={{ "--progress-width": `${skill.percentage}%` } as CSSProperties}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="services" className="content-section" data-reveal>
          <h2>Services</h2>
          <div className="services-list">
            {SERVICES.map((service) => {
              const Icon = service.icon;
              return (
                <div key={service.title} className="skills-card service-card">
                  <Icon aria-hidden="true" className="service-icon" />
                  <h3 className="skills-heading">{service.title}</h3>
                  <p>{service.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section id="experience" className="experience-timeline">
          <h2>Experience</h2>
          <div className="timeline">
            <div className="timeline-track" aria-hidden="true">
              <div className="timeline-fill"></div>
            </div>

            <article className="timeline-item">
              <div className="timeline-icon">
                <img src="/anetorplus-logo.png" alt="Anetorplus" />
              </div>
              <div className="timeline-card">
                <h3>Architectural Intern / 3D Visualizer</h3>
                <p>Anetorplus Limited — 6 Months</p>
                <ul>
                  <li>Assisted with architectural design and visualization tasks for various projects.</li>
                  <li>Developed 3D models and architectural visualizations to communicate design concepts.</li>
                  <li>Produced architectural presentations and visual materials for design development and client communication.</li>
                  <li>Collaborated with architects and other members of the design team.</li>
                  <li>Gained practical exposure to architectural practice, design development, and professional workflows.</li>
                  <li>Participated in a design competition and emerged as a winner, demonstrating creativity, design thinking, and effective visual communication.</li>
                </ul>
              </div>
            </article>

            <article className="timeline-item">
              <div className="timeline-icon">
                <img src="/cu-logo.png" alt="Covenant University" />
              </div>
              <div className="timeline-card">
                <h3>Bachelor&apos;s Degree in Architecture</h3>
                <p>Covenant University, Ota, Nigeria — 2022 – 2026</p>
                <ul>
                  <li>Studied architectural design, building technology, environmental design, construction, structures, and architectural theory.</li>
                  <li>Developed practical skills in architectural representation, digital modelling, visualization, and presentation.</li>
                  <li>Completed undergraduate research examining the relationship between workplace architecture, user wellbeing, and staff efficiency.</li>
                  <li>General research into salutogenic design strategies in workplace architecture, investigating natural lighting, ventilation, biophilic elements, spatial quality, materials, and office layouts.</li>
                </ul>
              </div>
            </article>
          </div>
        </section>

        <section id="projects" className="content-section" data-reveal>
          <h2>Projects</h2>
          <div className="projects-grid">
            {dbProjects.map((project) => (
              <Link
                key={project.id}
                href={`/projects/${project.slug}`}
                className="project-card group"
              >
                <div className="project-img-wrap">
                  <img src={project.cover_image} alt={project.project_title} />
                </div>
                <h3 className="project-title">{project.project_title}</h3>
              </Link>
            ))}
          </div>
        </section>

        <section id="contact" className="content-section contact-section" data-reveal>
          <p className="section-kicker">04 — Contact</p>
          <h2>Let&apos;s create something spatial.</h2>
          <a href="mailto:shittumuradeyo@gmail.com">shittumuradeyo@gmail.com</a>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-top">
          <Link className="brand" href="/" aria-label="Mordave home" onClick={markNavigation}><span className="brand-prefix">MOR</span><span>DAVE</span></Link>
          <nav className="footer-nav" aria-label="Footer navigation">
            {NAV_ITEMS.map((item) => (
              <Link key={item} href={item === "Home" ? "/" : `/${item.toLowerCase()}`} onClick={markNavigation}>{item}</Link>
            ))}
          </nav>
        </div>
        <div className="footer-bottom">
          <p>© 2026 Shittu Moradeyo Oluwafikayomi</p>
          <div className="socials">
            <a href="mailto:mordave7722@gmail.com" aria-label="Email Mordave"><Mail /></a>
            <a href="tel:+2348149668402" aria-label="Call Mordave"><span className="phone-icon">☎</span></a>
            <a href="https://instagram.com/mordave_h" target="_blank" rel="noreferrer" aria-label="Instagram"><InstagramIcon /></a>
            <a href="https://github.com/" target="_blank" rel="noreferrer" aria-label="GitHub"><GitHubIcon /></a>
            <a href="https://linkedin.com/" target="_blank" rel="noreferrer" aria-label="LinkedIn"><LinkedInIcon /></a>
          </div>
        </div>
      </footer>
    </div>
  );
}
