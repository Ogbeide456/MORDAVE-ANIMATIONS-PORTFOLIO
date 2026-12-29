"use client"; // Mark as Client Component because Three.js requires browser WebGL and DOM APIs

import { useEffect, useRef, useState } from "react"; // Import React hooks for refs, state, and lifecycle
import * as THREE from "three"; // Import Three.js core library (r188)
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js"; // Import OrbitControls for drag rotation/zoom

function readIsDark(): boolean { // Check whether the site is currently in dark mode
  if (typeof document === "undefined") return true; // Default to dark during SSR
  return document.documentElement.classList.contains("dark"); // Read Tailwind's .dark class on <html>
} // End readIsDark helper

function createWoodTexture(): THREE.CanvasTexture { // Generate procedural warm oak wood-grain texture
  const canvas = document.createElement("canvas"); // Create offscreen 2D canvas
  canvas.width = 512; // Set texture width in pixels
  canvas.height = 256; // Set texture height in pixels
  const ctx = canvas.getContext("2d")!; // Get 2D drawing context
  ctx.fillStyle = "#c99768"; // Base light-oak fill color
  ctx.fillRect(0, 0, canvas.width, canvas.height); // Paint base wood background

  for (let i = 0; i < 90; i++) { // Draw 90 subtle undulating wood grain lines
    const y = (i / 90) * canvas.height; // Vertical starting position of this grain line
    ctx.strokeStyle = i % 2 === 0 ? "rgba(120, 74, 34, 0.14)" : "rgba(255, 224, 186, 0.12)"; // Alternate dark/light grain
    ctx.lineWidth = 1 + (i % 3); // Vary grain line thickness slightly
    ctx.beginPath(); // Start path for grain curve
    ctx.moveTo(0, y); // Move to left edge of canvas
    for (let x = 0; x <= canvas.width; x += 32) { // Step horizontally across canvas
      ctx.lineTo(x, y + Math.sin(x * 0.02 + i * 0.7) * 2.5); // Add organic sinusoidal wave
    } // End horizontal curve loop
    ctx.stroke(); // Render the wood grain line
  } // End grain lines loop

  const tex = new THREE.CanvasTexture(canvas); // Convert canvas into a Three.js texture
  tex.colorSpace = THREE.SRGBColorSpace; // Mark color map as sRGB for accurate tone mapping
  tex.wrapS = THREE.RepeatWrapping; // Allow horizontal tiling
  tex.wrapT = THREE.RepeatWrapping; // Allow vertical tiling
  return tex; // Return finished wood texture
} // End createWoodTexture

function createTileTexture(isDark: boolean): THREE.CanvasTexture { // Generate architectural floor tile texture for day/night
  const canvas = document.createElement("canvas"); // Create offscreen canvas
  canvas.width = 512; // Set square texture width
  canvas.height = 512; // Set square texture height
  const ctx = canvas.getContext("2d")!; // Get 2D drawing context
  ctx.fillStyle = isDark ? "#232832" : "#dfd9cf"; // Base tile color for night or day
  ctx.fillRect(0, 0, 512, 512); // Fill entire canvas

  const tiles = 4; // Draw a 4x4 grid of tiles per repeat
  const step = 512 / tiles; // Pixel width/height of each tile
  for (let r = 0; r < tiles; r++) { // Loop over tile rows
    for (let c = 0; c < tiles; c++) { // Loop over tile columns
      const shade = ((r + c) % 2 === 0 ? 1 : -1) * (isDark ? 4 : 5); // Checker subtle lightness shift
      ctx.fillStyle = isDark // Pick adjusted RGB shade per theme
        ? `rgb(${35 + shade}, ${40 + shade}, ${50 + shade})` // Dark slate tile tone
        : `rgb(${223 + shade}, ${217 + shade}, ${208 + shade})`; // Light warm stone tile tone
      ctx.fillRect(c * step + 2, r * step + 2, step - 4, step - 4); // Paint tile face inset inside grout
    } // End column loop
  } // End row loop

  ctx.strokeStyle = isDark ? "rgba(10, 12, 18, 0.65)" : "rgba(155, 148, 138, 0.45)"; // Grout line color
  ctx.lineWidth = 3; // Grout thickness
  for (let i = 0; i <= tiles; i++) { // Draw vertical and horizontal grout grid lines
    const pos = i * step; // Pixel coordinate along axis
    ctx.beginPath(); // Start vertical line
    ctx.moveTo(pos, 0); // Top of canvas
    ctx.lineTo(pos, 512); // Bottom of canvas
    ctx.stroke(); // Draw vertical grout line
    ctx.beginPath(); // Start horizontal line
    ctx.moveTo(0, pos); // Left of canvas
    ctx.lineTo(512, pos); // Right of canvas
    ctx.stroke(); // Draw horizontal grout line
  } // End grout loop

  const tex = new THREE.CanvasTexture(canvas); // Wrap canvas in CanvasTexture
  tex.colorSpace = THREE.SRGBColorSpace; // Declare sRGB color space
  tex.wrapS = THREE.RepeatWrapping; // Tile horizontally
  tex.wrapT = THREE.RepeatWrapping; // Tile vertically
  tex.repeat.set(2, 2); // Repeat twice across the office floor
  return tex; // Return tile texture
} // End createTileTexture

function createRugTexture(isDark: boolean): THREE.CanvasTexture { // Generate woven area rug texture
  const canvas = document.createElement("canvas"); // Create offscreen canvas
  canvas.width = 256; // Texture width
  canvas.height = 256; // Texture height
  const ctx = canvas.getContext("2d")!; // Get 2D context
  ctx.fillStyle = isDark ? "#2c3444" : "#b9bcc0"; // Rug base color per theme
  ctx.fillRect(0, 0, 256, 256); // Fill rug background

  for (let y = 0; y < 256; y += 4) { // Draw horizontal woven fabric stripes
    ctx.fillStyle = // Alternate light and dark weave bands
      y % 8 === 0 // Every other stripe
        ? isDark // Dark-mode highlight
          ? "rgba(255,255,255,0.04)" // Subtle light weave in dark mode
          : "rgba(255,255,255,0.22)" // Soft light weave in light mode
        : isDark // Dark-mode shadow band
          ? "rgba(0,0,0,0.12)" // Deeper weave line in dark mode
          : "rgba(60,65,72,0.08)"; // Soft grey weave line in light mode
    ctx.fillRect(0, y, 256, 2); // Paint weave stripe
  } // End weave loop
  ctx.strokeStyle = isDark ? "rgba(255,255,255,0.08)" : "rgba(70,76,82,0.18)"; // Rug border trim color
  ctx.lineWidth = 6; // Border thickness
  ctx.strokeRect(8, 8, 240, 240); // Draw stitched perimeter border

  const tex = new THREE.CanvasTexture(canvas); // Build CanvasTexture
  tex.colorSpace = THREE.SRGBColorSpace; // Set sRGB color space
  return tex; // Return rug texture
} // End createRugTexture

function createMonitorTexture(isDark: boolean): THREE.CanvasTexture { // Draw theme-reactive MORDAVE logo on monitor screen
  const canvas = document.createElement("canvas"); // Create high-res offscreen screen canvas
  canvas.width = 1024; // 16:9 widescreen width
  canvas.height = 576; // 16:9 widescreen height
  const ctx = canvas.getContext("2d")!; // Get 2D context

  if (isDark) { // Dark-mode glowing monitor screen
    const grad = ctx.createRadialGradient(512, 288, 30, 512, 288, 560); // Radial deep-navy background glow
    grad.addColorStop(0, "#0d1b3a"); // Brighter royal-blue center
    grad.addColorStop(0.65, "#070b14"); // Dark mid-tone
    grad.addColorStop(1, "#04060b"); // Near-black bezel edge
    ctx.fillStyle = grad; // Apply radial gradient
    ctx.fillRect(0, 0, 1024, 576); // Fill monitor screen

    ctx.strokeStyle = "rgba(59, 130, 246, 0.28)"; // Subtle glowing inner border
    ctx.lineWidth = 4; // Frame thickness
    ctx.strokeRect(36, 36, 952, 504); // Draw inset border

    ctx.textAlign = "center"; // Center text horizontally
    ctx.textBaseline = "middle"; // Center text vertically
    ctx.font = '700 132px "Futura", "Century Gothic", "Trebuchet MS", sans-serif'; // Bold brand typeface
    ctx.shadowColor = "rgba(59, 130, 246, 0.85)"; // Blue neon-like glow behind logo
    ctx.shadowBlur = 32; // Soft glow radius
    ctx.fillStyle = "#4f86f7"; // Readable royal-blue logo fill
    ctx.fillText("MORDAVE", 512, 282); // Paint centered MORDAVE wordmark

    ctx.shadowBlur = 0; // Turn off glow for subtitle
    ctx.font = '500 26px "Futura", "Century Gothic", "Trebuchet MS", sans-serif'; // Smaller subtitle font
    ctx.fillStyle = "rgba(210, 226, 255, 0.65)"; // Soft light-blue subtitle color
    ctx.fillText("ARCHITECTURAL  VISUALIZATION  ·  3D  STUDIO", 512, 376); // Render studio tagline

    ctx.fillStyle = "#2563eb"; // Accent underline fill
    ctx.fillRect(422, 412, 180, 4); // Draw minimalist bar under tagline
  } else { // Light-mode crisp monitor screen
    const grad = ctx.createLinearGradient(0, 0, 1024, 576); // Soft diagonal off-white gradient
    grad.addColorStop(0, "#f9faf7"); // Top-left bright tint
    grad.addColorStop(1, "#e9efe9"); // Bottom-right sage-tinted white
    ctx.fillStyle = grad; // Apply gradient
    ctx.fillRect(0, 0, 1024, 576); // Fill monitor screen

    ctx.strokeStyle = "rgba(11, 56, 38, 0.22)"; // Forest-green hairline frame
    ctx.lineWidth = 4; // Frame thickness
    ctx.strokeRect(36, 36, 952, 504); // Draw inset border

    ctx.textAlign = "center"; // Center text horizontally
    ctx.textBaseline = "middle"; // Center text vertically
    ctx.font = '700 132px "Futura", "Century Gothic", "Trebuchet MS", sans-serif'; // Bold brand typeface
    ctx.fillStyle = "#0b3826"; // Exact light-mode secondary forest green
    ctx.fillText("MORDAVE", 512, 282); // Paint centered MORDAVE wordmark

    ctx.font = '500 26px "Futura", "Century Gothic", "Trebuchet MS", sans-serif'; // Smaller subtitle font
    ctx.fillStyle = "rgba(11, 56, 38, 0.68)"; // Muted green subtitle
    ctx.fillText("ARCHITECTURAL  VISUALIZATION  ·  3D  STUDIO", 512, 376); // Render studio tagline

    ctx.fillStyle = "#0b3826"; // Green accent bar
    ctx.fillRect(422, 412, 180, 4); // Draw minimalist bar under tagline
  } // End dark/light branch

  const tex = new THREE.CanvasTexture(canvas); // Convert canvas to texture
  tex.colorSpace = THREE.SRGBColorSpace; // Set sRGB color space
  tex.anisotropy = 4; // Improve crispness at oblique viewing angles
  return tex; // Return monitor screen texture
} // End createMonitorTexture

function createSkyTexture(isDark: boolean): THREE.CanvasTexture { // Paint day or night sky + distant skyline outside window
  const canvas = document.createElement("canvas"); // Create offscreen sky canvas
  canvas.width = 512; // Sky panel width
  canvas.height = 384; // Sky panel height
  const ctx = canvas.getContext("2d")!; // Get 2D context

  const grad = ctx.createLinearGradient(0, 0, 0, 384); // Vertical sky gradient
  if (isDark) { // Deep indigo night sky gradient
    grad.addColorStop(0, "#040817"); // Zenith midnight blue
    grad.addColorStop(0.55, "#0d1f47"); // Mid-sky navy
    grad.addColorStop(1, "#1e3a6e"); // Horizon blue glow
  } else { // Bright clear daytime sky gradient
    grad.addColorStop(0, "#2f8be6"); // Zenith azure blue
    grad.addColorStop(0.55, "#83c9ff"); // Mid-sky light blue
    grad.addColorStop(1, "#dff2ff"); // Pale sunlit horizon
  } // End gradient theme branch
  ctx.fillStyle = grad; // Apply sky gradient
  ctx.fillRect(0, 0, 512, 384); // Paint full sky background

  const buildings = [ // Distant architectural skyline building silhouettes
    { x: 10, w: 46, h: 120 }, // Building 1
    { x: 64, w: 38, h: 92 }, // Building 2
    { x: 108, w: 58, h: 148 }, // Building 3
    { x: 174, w: 42, h: 108 }, // Building 4
    { x: 224, w: 66, h: 132 }, // Building 5
    { x: 300, w: 44, h: 162 }, // Building 6
    { x: 352, w: 52, h: 112 }, // Building 7
    { x: 412, w: 48, h: 140 }, // Building 8
    { x: 466, w: 46, h: 104 }, // Building 9
  ]; // End buildings array

  for (const b of buildings) { // Draw each skyline silhouette
    const top = 384 - b.h; // Compute top Y edge from bottom horizon
    ctx.fillStyle = isDark ? "rgba(8, 14, 30, 0.85)" : "rgba(130, 166, 194, 0.45)"; // Silhouette color per mode
    ctx.fillRect(b.x, top, b.w, b.h); // Paint building rectangle

    if (isDark) { // Add tiny warm lit apartment/office windows at night
      ctx.fillStyle = "rgba(255, 224, 140, 0.55)"; // Soft amber window light
      for (let wy = top + 12; wy < 372; wy += 16) { // Step vertically down building
        for (let wx = b.x + 8; wx < b.x + b.w - 8; wx += 12) { // Step horizontally across building
          if ((wx * 7 + wy * 13) % 5 === 0) { // Deterministically light ~20% of windows
            ctx.fillRect(wx, wy, 5, 7); // Draw lit window pane
          } // End lit check
        } // End horizontal window loop
      } // End vertical window loop
    } // End night-mode lit windows
  } // End buildings loop

  const tex = new THREE.CanvasTexture(canvas); // Create Three.js texture from sky canvas
  tex.colorSpace = THREE.SRGBColorSpace; // Mark as sRGB color map
  return tex; // Return sky texture
} // End createSkyTexture

function createHaloTexture(color: string): THREE.CanvasTexture { // Create soft radial glow texture for sun/moon sprites
  const canvas = document.createElement("canvas"); // Create offscreen square canvas
  canvas.width = 128; // Halo width
  canvas.height = 128; // Halo height
  const ctx = canvas.getContext("2d")!; // Get 2D context
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 64); // Center-to-edge radial gradient
  grad.addColorStop(0, color); // Bright core color
  grad.addColorStop(0.45, color.replace(/[\d.]+\)$/, "0.35)")); // Soft semi-transparent mid-glow
  grad.addColorStop(1, "rgba(0,0,0,0)"); // Fully transparent outer edge
  ctx.fillStyle = grad; // Apply radial gradient
  ctx.fillRect(0, 0, 128, 128); // Paint glow circle
  const tex = new THREE.CanvasTexture(canvas); // Create texture
  tex.colorSpace = THREE.SRGBColorSpace; // Mark sRGB
  return tex; // Return halo texture
} // End createHaloTexture

function createRayTexture(isDark: boolean): THREE.CanvasTexture { // Create alpha-fading gradient for window light shaft
  const canvas = document.createElement("canvas"); // Create offscreen canvas
  canvas.width = 128; // Shaft texture width
  canvas.height = 256; // Shaft texture height
  const ctx = canvas.getContext("2d")!; // Get 2D context
  const grad = ctx.createLinearGradient(0, 0, 0, 256); // Top-to-bottom fade gradient
  if (isDark) { // Cool silver-blue moonlight beam
    grad.addColorStop(0, "rgba(186, 214, 255, 0.34)"); // Stronger near window opening
    grad.addColorStop(0.65, "rgba(150, 190, 255, 0.14)"); // Mid-room falloff
    grad.addColorStop(1, "rgba(140, 180, 255, 0.0)"); // Fade out smoothly on desk
  } else { // Warm golden sunlight beam
    grad.addColorStop(0, "rgba(255, 240, 175, 0.46)"); // Bright golden near window
    grad.addColorStop(0.65, "rgba(255, 228, 140, 0.2)"); // Soft mid-room glow
    grad.addColorStop(1, "rgba(255, 220, 120, 0.0)"); // Fade out smoothly on desk
  } // End beam theme branch
  ctx.fillStyle = grad; // Apply beam gradient
  ctx.fillRect(0, 0, 128, 256); // Fill texture

  const tex = new THREE.CanvasTexture(canvas); // Build CanvasTexture
  tex.colorSpace = THREE.SRGBColorSpace; // Mark sRGB
  return tex; // Return light ray texture
} // End createRayTexture

function createArtworkTexture(isDark: boolean): THREE.CanvasTexture { // Draw framed architectural elevation poster for left wall
  const canvas = document.createElement("canvas"); // Create offscreen poster canvas
  canvas.width = 256; // Poster width
  canvas.height = 320; // Poster height
  const ctx = canvas.getContext("2d")!; // Get 2D context
  ctx.fillStyle = isDark ? "#1a2030" : "#f3efe8"; // Poster paper background
  ctx.fillRect(0, 0, 256, 320); // Fill poster background

  ctx.strokeStyle = isDark ? "#4f86f7" : "#0b3826"; // Sketch accent stroke color
  ctx.lineWidth = 4; // Line thickness
  ctx.strokeRect(24, 24, 208, 272); // Draw inner mat border

  ctx.beginPath(); // Start simple pitched-roof house elevation outline
  ctx.moveTo(58, 240); // Bottom-left corner
  ctx.lineTo(58, 128); // Left wall top
  ctx.lineTo(128, 76); // Roof peak
  ctx.lineTo(198, 128); // Right wall top
  ctx.lineTo(198, 240); // Bottom-right corner
  ctx.closePath(); // Close floor line
  ctx.stroke(); // Stroke house elevation sketch

  ctx.fillStyle = isDark ? "rgba(79, 134, 247, 0.28)" : "rgba(11, 56, 38, 0.16)"; // Translucent window/door fill
  ctx.fillRect(88, 152, 80, 56); // Draw sketched upper window
  ctx.fillRect(114, 208, 28, 32); // Draw sketched front door

  const tex = new THREE.CanvasTexture(canvas); // Convert canvas to texture
  tex.colorSpace = THREE.SRGBColorSpace; // Mark sRGB
  return tex; // Return artwork texture
} // End createArtworkTexture

export function OfficeScene() { // Export the interactive 3D rotatable Mordave office component
  const containerRef = useRef<HTMLDivElement>(null); // Container div hosting the WebGL canvas
  const [isDark, setIsDark] = useState(true); // Track theme label displayed in the corner badge
  const [webglError, setWebglError] = useState(false); // Track fallback state if WebGL fails to initialize

  useEffect(() => { // Build, animate, theme-sync, and clean up the Three.js scene
    const container = containerRef.current; // Read host DOM container
    if (!container) return; // Bail out if container is not mounted

    let renderer: THREE.WebGLRenderer; // Declare WebGLRenderer reference
    try { // Guard WebGL creation for unsupported browsers/devices
      renderer = new THREE.WebGLRenderer({ // Instantiate WebGL renderer
        antialias: true, // Smooth jagged polygon edges
        powerPreference: "high-performance", // Prefer GPU rendering
      }); // End renderer options
    } catch { // Fallback gracefully if WebGL is unavailable
      const id = window.requestAnimationFrame(() => setWebglError(true)); // Set error flag outside sync effect
      return () => window.cancelAnimationFrame(id); // Cancel scheduled callback on unmount
    } // End try/catch

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Cap DPR at 2 for smooth performance
    renderer.setSize(container.clientWidth || 480, container.clientHeight || 420); // Size canvas to container
    renderer.toneMapping = THREE.ACESFilmicToneMapping; // Apply cinematic tone mapping
    renderer.toneMappingExposure = 1.05; // Slightly boost overall brightness
    renderer.shadowMap.enabled = true; // Enable real-time shadows
    renderer.shadowMap.type = THREE.PCFShadowMap; // Use soft PCF shadows (r188 non-deprecated type)
    container.appendChild(renderer.domElement); // Mount Three.js canvas into container div

    const scene = new THREE.Scene(); // Create root 3D scene graph

    const camera = new THREE.PerspectiveCamera( // Create perspective view camera
      40, // Field of view in degrees
      (container.clientWidth || 480) / (container.clientHeight || 420), // Aspect ratio matching container
      0.1, // Near clipping plane
      100, // Far clipping plane
    ); // End camera constructor
    camera.position.set(3.45, 2.35, 3.85); // Frame interior closely so office fills container

    const controls = new OrbitControls(camera, renderer.domElement); // Wire mouse/touch orbit rotation controls
    controls.enableDamping = true; // Add smooth inertia when dragging
    controls.dampingFactor = 0.06; // Gentle damping amount
    controls.enablePan = false; // Keep room centered (disable panning off-frame)
    controls.minDistance = 2.8; // Closest allowed zoom distance
    controls.maxDistance = 7.5; // Farthest allowed zoom distance
    controls.minPolarAngle = 0.35; // Prevent flipping directly overhead
    controls.maxPolarAngle = Math.PI / 2 - 0.06; // Prevent dipping below the floor plane
    controls.minAzimuthAngle = -Math.PI * 0.42; // Keep rotation inside left front arc
    controls.maxAzimuthAngle = Math.PI * 0.42; // Keep rotation inside right front arc
    controls.target.set(0, 1.05, -0.35); // Orbit around the desk and monitor
    controls.update(); // Apply initial target/position

    const disposables: { dispose: () => void }[] = []; // Collect GPU resources for cleanup on unmount
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => { // Register a geometry for disposal
      disposables.push(g); // Append geometry to list
      return g; // Return geometry for inline use
    }; // End trackGeo
    const trackMat = <T extends THREE.Material>(m: T): T => { // Register a material for disposal
      disposables.push(m); // Append material to list
      return m; // Return material for inline use
    }; // End trackMat
    const trackTex = <T extends THREE.Texture>(t: T): T => { // Register a texture for disposal
      disposables.push(t); // Append texture to list
      return t; // Return texture for inline use
    }; // End trackTex

    const addBox = ( // Helper creating a shadow-configured BoxGeometry mesh and attaching it to a parent
      parent: THREE.Object3D, // Parent scene/group receiving the mesh
      w: number, // Box width (X axis)
      h: number, // Box height (Y axis)
      d: number, // Box depth (Z axis)
      mat: THREE.Material, // Material applied to box
      x: number, // Local X position
      y: number, // Local Y position
      z: number, // Local Z position
      cast = true, // Whether mesh casts shadows
      receive = true, // Whether mesh receives shadows
    ) => { // Begin helper body
      const mesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, d)), mat); // Create tracked box mesh
      mesh.position.set(x, y, z); // Position mesh locally
      mesh.castShadow = cast; // Configure shadow casting
      mesh.receiveShadow = receive; // Configure shadow receiving
      parent.add(mesh); // Attach to parent object
      return mesh; // Return mesh reference
    }; // End addBox helper

    const floorMat = trackMat(new THREE.MeshStandardMaterial({ roughness: 0.72, metalness: 0.05 })); // Floor tile PBR material
    const wallMat = trackMat(new THREE.MeshStandardMaterial({ roughness: 0.92, metalness: 0.0 })); // Matte plaster wall material
    const trimMat = trackMat(new THREE.MeshStandardMaterial({ roughness: 0.65, metalness: 0.1 })); // Baseboard/beam/sill material
    const rugMat = trackMat(new THREE.MeshStandardMaterial({ roughness: 0.96, metalness: 0.0 })); // Soft matte woven rug material
    const woodTex = trackTex(createWoodTexture()); // Create oak wood texture once
    const woodMat = trackMat( // Warm wooden desk tabletop material
      new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.58, metalness: 0.04 }), // Slightly satin wood finish
    ); // End woodMat
    const darkMetalMat = trackMat( // Matte dark steel material for legs, frames, monitor bezel
      new THREE.MeshStandardMaterial({ color: 0x22262c, roughness: 0.42, metalness: 0.6 }), // Brushed charcoal metal
    ); // End darkMetalMat
    const chairFabricMat = trackMat( // Sage-green upholstered chair material
      new THREE.MeshStandardMaterial({ color: 0x628075, roughness: 0.88, metalness: 0.02 }), // Soft fabric finish
    ); // End chairFabricMat
    const shelfWoodMat = trackMat( // Light oak material for wall bookshelf
      new THREE.MeshStandardMaterial({ color: 0xbfa282, roughness: 0.7, metalness: 0.03 }), // Matte wood finish
    ); // End shelfWoodMat
    const glassMat = trackMat( // Translucent window glass material
      new THREE.MeshStandardMaterial({ // Standard glass approximation
        color: 0xdff2ff, // Cool subtle glass tint
        transparent: true, // Enable alpha blending
        opacity: 0.16, // Keep panes mostly clear
        roughness: 0.08, // Smooth reflective sheen
        metalness: 0.1, // Slight specular reflection
        depthWrite: false, // Prevent blocking rays/sky behind glass
      }), // End glass options
    ); // End glassMat
    const screenMat = trackMat( // Emissive monitor display material
      new THREE.MeshStandardMaterial({ // Lit monitor surface
        roughness: 0.25, // Subtle glass sheen
        metalness: 0.08, // Slight reflectivity
        emissive: new THREE.Color(0xffffff), // White multiplier for emissiveMap
        emissiveIntensity: 0.35, // Default screen glow (updated per theme)
      }), // End screen options
    ); // End screenMat
    const pendantBarMat = trackMat( // Glowing LED strip inside suspended ceiling light
      new THREE.MeshStandardMaterial({ // Self-lit bar material
        color: 0xffffff, // White diffuser base
        emissive: new THREE.Color(0xfff1d6), // Warm light tint
        emissiveIntensity: 1.3, // Bright LED glow
        roughness: 0.2, // Smooth acrylic diffuser
      }), // End pendant bar options
    ); // End pendantBarMat
    const artMat = trackMat(new THREE.MeshStandardMaterial({ roughness: 0.8 })); // Framed artwork material
    const skyMat = trackMat(new THREE.MeshBasicMaterial()); // Unlit sky backdrop material
    const deskPoolMat = trackMat( // Glowing sunlight/moonlight patch on desk
      new THREE.MeshBasicMaterial({ // Unlit additive light patch
        transparent: true, // Enable alpha blending
        opacity: 0.32, // Subtle glow strength
        depthWrite: false, // Prevent z-fighting with desk surface
      }), // End deskPoolMat options
    ); // End deskPoolMat
    const rayMat = trackMat( // Translucent volumetric light beam from window
      new THREE.MeshBasicMaterial({ // Unlit beam shaft
        transparent: true, // Enable transparency
        opacity: 0.55, // Base beam opacity
        side: THREE.DoubleSide, // Visible from all rotation angles
        blending: THREE.AdditiveBlending, // Brightens objects behind the ray naturally
        depthWrite: false, // Avoid occluding desk/chair geometry
      }), // End rayMat options
    ); // End rayMat

    const room = new THREE.Group(); // Root group containing all office geometry
    scene.add(room); // Add room to scene

    addBox(room, 5.4, 0.2, 4.6, floorMat, 0, -0.1, 0, false, true); // Solid floor slab (top at y = 0)

    addBox(room, 0.18, 3.1, 4.6, wallMat, -2.79, 1.55, 0, true, true); // Left structural wall
    addBox(room, 0.04, 0.14, 4.6, trimMat, -2.68, 0.07, 0, false, true); // Left wall baseboard trim

    addBox(room, 5.58, 0.82, 0.18, wallMat, -0.09, 0.41, -2.39, true, true); // Back wall section below window sill
    addBox(room, 5.58, 0.55, 0.18, wallMat, -0.09, 2.825, -2.39, true, true); // Back wall lintel above window
    addBox(room, 1.63, 1.73, 0.18, wallMat, -1.965, 1.685, -2.39, true, true); // Back wall left pier
    addBox(room, 0.95, 1.73, 0.18, wallMat, 2.225, 1.685, -2.39, true, true); // Back wall right pier
    addBox(room, 5.4, 0.14, 0.04, trimMat, 0, 0.07, -2.28, false, true); // Back wall baseboard trim

    addBox(room, 3.02, 0.08, 0.28, trimMat, 0.3, 0.82, -2.34, true, true); // Protruding window sill ledge
    addBox(room, 3.0, 0.07, 0.2, darkMetalMat, 0.3, 2.55, -2.38, true, true); // Window top frame bar
    addBox(room, 0.07, 1.78, 0.2, darkMetalMat, -1.16, 1.685, -2.38, true, true); // Window left jamb
    addBox(room, 0.07, 1.78, 0.2, darkMetalMat, 1.76, 1.685, -2.38, true, true); // Window right jamb
    addBox(room, 0.06, 1.73, 0.16, darkMetalMat, 0.3, 1.685, -2.38, true, true); // Center vertical mullion

    const leftGlass = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.4, 1.66)), glassMat); // Fixed left glass pane
    leftGlass.position.set(-0.43, 1.685, -2.38); // Center in left window bay
    room.add(leftGlass); // Attach fixed pane to room

    const openSash = new THREE.Group(); // Pivot group for the opened right window sash
    openSash.position.set(1.73, 1.685, -2.38); // Place hinge on right outer edge
    openSash.rotation.y = 0.58; // Swing right window sash outward to show it is open
    addBox(openSash, 1.4, 0.05, 0.05, darkMetalMat, -0.7, 0.83, 0, false, false); // Sash top frame bar
    addBox(openSash, 1.4, 0.05, 0.05, darkMetalMat, -0.7, -0.83, 0, false, false); // Sash bottom frame bar
    addBox(openSash, 0.05, 1.7, 0.05, darkMetalMat, -1.4, 0, 0, false, false); // Sash outer vertical edge
    const rightGlass = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.36, 1.62)), glassMat); // Glass inside open sash
    rightGlass.position.set(-0.7, 0, 0); // Center pane within sash frame
    openSash.add(rightGlass); // Attach glass to sash
    room.add(openSash); // Attach hinged sash to room

    const skyPanel = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(4.4, 2.8)), skyMat); // Exterior sky plane behind window
    skyPanel.position.set(0.3, 1.68, -2.95); // Position outside behind window opening
    room.add(skyPanel); // Add sky panel to room

    const dayGroup = new THREE.Group(); // Group shown only in light/day mode
    room.add(dayGroup); // Attach day elements group
    const sunMesh = new THREE.Mesh( // Bright golden sun sphere
      trackGeo(new THREE.SphereGeometry(0.24, 24, 24)), // Sun sphere geometry
      trackMat(new THREE.MeshBasicMaterial({ color: 0xffe47a })), // Warm glowing yellow fill
    ); // End sunMesh
    sunMesh.position.set(1.05, 2.1, -2.76); // Place sun visibly inside open right window
    dayGroup.add(sunMesh); // Add sun to day group

    const sunHaloTex = trackTex(createHaloTexture("rgba(255, 232, 130, 0.9)")); // Soft warm sun halo texture
    const sunHalo = new THREE.Sprite( // Billboard glow sprite behind sun
      trackMat(new THREE.SpriteMaterial({ map: sunHaloTex, transparent: true, depthWrite: false })), // Transparent halo sprite
    ); // End sunHalo
    sunHalo.scale.set(1.25, 1.25, 1); // Scale halo larger than sun disc
    sunHalo.position.copy(sunMesh.position); // Center halo on sun
    dayGroup.add(sunHalo); // Add halo to day group

    const cloudMat = trackMat( // Soft white matte material for drifting clouds
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 }), // Slightly translucent white
    ); // End cloudMat
    const clouds: THREE.Group[] = []; // Track cloud groups for gentle drifting animation
    const buildCloud = (x: number, y: number, scale: number) => { // Build a fluffy 3-puff cloud cluster
      const c = new THREE.Group(); // Cloud group
      const parts = [ // Relative positions and radii of cloud puffs
        { ox: -0.18, oy: 0, r: 0.14 }, // Left puff
        { ox: 0, oy: 0.06, r: 0.19 }, // Center taller puff
        { ox: 0.18, oy: 0, r: 0.13 }, // Right puff
      ]; // End parts array
      for (const p of parts) { // Instantiate each puff sphere
        const s = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(p.r, 14, 14)), cloudMat); // Puff sphere mesh
        s.scale.set(1.2, 0.72, 0.55); // Flatten into soft cloud shape
        s.position.set(p.ox, p.oy, 0); // Offset puff inside cluster
        c.add(s); // Add puff to cloud group
      } // End puff loop
      c.position.set(x, y, -2.72); // Position cloud outside window
      c.scale.setScalar(scale); // Apply overall cloud scale
      dayGroup.add(c); // Add cloud to day sky
      clouds.push(c); // Store reference for animation loop
    }; // End buildCloud helper
    buildCloud(-0.55, 2.02, 0.95); // Left daytime cloud
    buildCloud(0.18, 2.24, 0.75); // Upper center daytime cloud
    buildCloud(-0.1, 1.76, 0.6); // Lower accent cloud

    const nightGroup = new THREE.Group(); // Group shown only in dark/night mode
    room.add(nightGroup); // Attach night elements group
    const moonMesh = new THREE.Mesh( // Pale glowing moon sphere
      trackGeo(new THREE.SphereGeometry(0.2, 24, 24)), // Moon sphere geometry
      trackMat(new THREE.MeshBasicMaterial({ color: 0xf1f5ff })), // Crisp silver-white moon surface
    ); // End moonMesh
    moonMesh.position.set(1.05, 2.1, -2.76); // Place moon visibly inside open window
    nightGroup.add(moonMesh); // Add moon to night group

    const moonHaloTex = trackTex(createHaloTexture("rgba(190, 215, 255, 0.85)")); // Cool silver-blue moon glow
    const moonHalo = new THREE.Sprite( // Billboard glow around moon
      trackMat(new THREE.SpriteMaterial({ map: moonHaloTex, transparent: true, depthWrite: false })), // Transparent halo
    ); // End moonHalo
    moonHalo.scale.set(1.05, 1.05, 1); // Size moon halo around disc
    moonHalo.position.copy(moonMesh.position); // Center halo on moon
    nightGroup.add(moonHalo); // Add halo to night group

    const starCount = 48; // Number of stars twinkling behind the window
    const starPositions = new Float32Array(starCount * 3); // Flat XYZ coordinate buffer
    for (let i = 0; i < starCount; i++) { // Populate deterministic star positions across sky
      const rx = ((i * 73) % 100) / 100; // Deterministic horizontal fraction 0..1
      const ry = ((i * 41 + 17) % 100) / 100; // Deterministic vertical fraction 0..1
      starPositions[i * 3] = -1.1 + rx * 2.85; // Map X across window width
      starPositions[i * 3 + 1] = 1.25 + ry * 1.22; // Map Y across upper sky
      starPositions[i * 3 + 2] = -2.84; // Place in front of sky backdrop
    } // End star loop
    const starGeo = trackGeo(new THREE.BufferGeometry()); // Create points buffer geometry
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3)); // Upload vertex positions
    const starMat = trackMat( // Star point material animated for subtle twinkle
      new THREE.PointsMaterial({ // Point sprite material
        color: 0xe8f1ff, // Crisp cool white star tint
        size: 0.045, // Star point size
        transparent: true, // Allow opacity pulsing
        opacity: 0.9, // Base star brightness
      }), // End starMat options
    ); // End starMat
    const stars = new THREE.Points(starGeo, starMat); // Create starfield points object
    nightGroup.add(stars); // Add stars to night group

    const rayStart = new THREE.Vector3(0.95, 1.98, -2.32); // Origin of light beam at opened window
    const rayEnd = new THREE.Vector3(0.26, 0.79, -0.32); // Target spot where light hits desk surface
    const rayVec = new THREE.Vector3().subVectors(rayEnd, rayStart); // Direction vector from window to desk
    const rayLength = rayVec.length(); // Exact length of light shaft
    const rayMid = new THREE.Vector3().addVectors(rayStart, rayEnd).multiplyScalar(0.5); // Center point for cylinder

    const rayGeo = trackGeo(new THREE.CylinderGeometry(0.36, 0.88, rayLength, 24, 1, true)); // Tapered open-ended beam
    const rayMesh = new THREE.Mesh(rayGeo, rayMat); // Create beam shaft mesh
    rayMesh.position.copy(rayMid); // Place beam halfway between window and desk
    rayMesh.quaternion.setFromUnitVectors( // Rotate cylinder axis to align along light ray
      new THREE.Vector3(0, -1, 0), // Source axis pointing toward wide end
      rayVec.clone().normalize(), // Normalized direction from window to desk
    ); // End orientation quaternion
    room.add(rayMesh); // Add light ray to room

    const deskPool = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.75, 0.98)), deskPoolMat); // Light pool on tabletop
    deskPool.rotation.x = -Math.PI / 2; // Lay flat horizontally
    deskPool.position.set(0.26, 0.796, -0.32); // Sit just above desk mat top to prevent z-fighting
    room.add(deskPool); // Add light pool to room

    addBox(room, 5.4, 0.14, 0.22, trimMat, 0, 3.03, -2.28, true, true); // Back upper structural beam
    addBox(room, 0.22, 0.14, 4.6, trimMat, -2.62, 3.03, 0, true, true); // Left upper structural beam
    const pendantGroup = new THREE.Group(); // Suspended modern linear ceiling light fixture
    pendantGroup.position.set(0.15, 2.48, -0.35); // Hang directly over the wooden desk
    addBox(pendantGroup, 1.85, 0.05, 0.1, darkMetalMat, 0, 0, 0, false, false); // Dark aluminum housing
    addBox(pendantGroup, 1.78, 0.025, 0.075, pendantBarMat, 0, -0.026, 0, false, false); // Glowing LED diffuser bar
    addBox(pendantGroup, 0.02, 0.58, 0.02, darkMetalMat, -0.7, 0.29, 0, false, false); // Left suspension rod
    addBox(pendantGroup, 0.02, 0.58, 0.02, darkMetalMat, 0.7, 0.29, 0, false, false); // Right suspension rod
    room.add(pendantGroup); // Add pendant light to room

    const rug = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(3.4, 2.5)), rugMat); // Textured area rug
    rug.rotation.x = -Math.PI / 2; // Lay flat on floor
    rug.position.set(0.15, 0.006, -0.05); // Slight Y lift above floor tiles
    rug.receiveShadow = true; // Receive desk and chair shadows
    room.add(rug); // Add rug to room

    addBox(room, 0.05, 1.0, 0.8, darkMetalMat, -2.67, 1.85, 0.95, true, true); // Left-wall artwork frame
    const artPlane = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.72, 0.92)), artMat); // Artwork canvas
    artPlane.rotation.y = Math.PI / 2; // Face inward toward desk
    artPlane.position.set(-2.642, 1.85, 0.95); // Inset just inside dark frame
    room.add(artPlane); // Add artwork to room

    const shelfGroup = new THREE.Group(); // Left-wall wooden bookshelf
    shelfGroup.position.set(-2.46, 0, -0.85); // Place against left wall near window
    addBox(shelfGroup, 0.36, 1.9, 0.05, shelfWoodMat, 0, 0.95, -0.68); // Bookshelf back-side upright
    addBox(shelfGroup, 0.36, 1.9, 0.05, shelfWoodMat, 0, 0.95, 0.68); // Bookshelf front-side upright
    [0.08, 0.65, 1.22, 1.88].forEach((sy) => { // Create 4 horizontal shelves
      addBox(shelfGroup, 0.38, 0.05, 1.41, shelfWoodMat, 0, sy, 0); // Shelf plank at height sy
    }); // End shelf planks loop
    const bookColors = [0x3d5a80, 0x0b3826, 0x9c6644, 0x4a5568, 0x7a9e8e, 0xd4a373]; // Curated muted book spine colors
    bookColors.forEach((col, i) => { // Populate decorative upright books on middle shelf
      addBox( // Single book mesh
        shelfGroup, // Attach to bookshelf
        0.22, // Book depth
        0.3 + (i % 3) * 0.06, // Varied book height
        0.075, // Book thickness
        trackMat(new THREE.MeshStandardMaterial({ color: col, roughness: 0.78 })), // Matte book cover
        0.02, // Slightly forward on shelf
        0.84 + ((i % 3) * 0.06) / 2, // Rest flush on shelf surface
        -0.46 + i * 0.12, // Space neatly along shelf
      ); // End addBox call
    }); // End books loop
    const shelfPot = new THREE.Mesh( // Small ceramic planter on bookshelf
      trackGeo(new THREE.CylinderGeometry(0.08, 0.06, 0.14, 14)), // Tapered pot cylinder
      trackMat(new THREE.MeshStandardMaterial({ color: 0xded9cf, roughness: 0.75 })), // Cream ceramic finish
    ); // End shelfPot
    shelfPot.position.set(0.02, 1.31, 0.36); // Sit on upper shelf
    shelfPot.castShadow = true; // Cast subtle shadow
    shelfGroup.add(shelfPot); // Attach pot to shelf
    const shelfLeaf = new THREE.Mesh( // Geometric foliage on shelf plant
      trackGeo(new THREE.DodecahedronGeometry(0.11, 0)), // Stylized low-poly plant crown
      trackMat(new THREE.MeshStandardMaterial({ color: 0x3f704d, roughness: 0.8 })), // Matte leaf green
    ); // End shelfLeaf
    shelfLeaf.position.set(0.02, 1.46, 0.36); // Sit inside top of pot
    shelfLeaf.castShadow = true; // Cast leaf shadow
    shelfGroup.add(shelfLeaf); // Attach leaves to shelf
    room.add(shelfGroup); // Add bookshelf to room

    const desk = new THREE.Group(); // Modern wooden workstation desk group
    desk.position.set(0.15, 0, -0.35); // Center desk in front of the opened window
    addBox(desk, 2.7, 0.08, 1.18, woodMat, 0, 0.74, 0); // Solid oak tabletop (top at y = 0.78)
    const legOffsets: [number, number][] = [ // XZ coordinates for four steel desk legs
      [-1.18, -0.45], // Rear-left leg
      [1.18, -0.45], // Rear-right leg
      [-1.18, 0.45], // Front-left leg
      [1.18, 0.45], // Front-right leg
    ]; // End legOffsets
    for (const [lx, lz] of legOffsets) { // Place each vertical desk leg
      addBox(desk, 0.08, 0.7, 0.08, darkMetalMat, lx, 0.35, lz); // Steel leg reaching floor y = 0
    } // End legs loop
    addBox(desk, 2.36, 0.05, 0.05, darkMetalMat, 0, 0.24, -0.45); // Rear steel stabilizer crossbar
    addBox(desk, 0.06, 0.05, 0.9, darkMetalMat, -1.18, 0.24, 0); // Left side tie bar
    addBox(desk, 0.06, 0.05, 0.9, darkMetalMat, 1.18, 0.24, 0); // Right side tie bar

    addBox( // Charcoal desk mat under keyboard and mouse
      desk, // Attach to desk
      1.15, // Mat width
      0.012, // Mat thickness
      0.56, // Mat depth
      trackMat(new THREE.MeshStandardMaterial({ color: 0x262b33, roughness: 0.92 })), // Matte felt finish
      0, // Centered X
      0.786, // Rest directly on tabletop y = 0.78
      0.16, // Slightly toward front edge
      false, // Flat mat does not cast shadow
      true, // Receives keyboard/monitor shadows
    ); // End desk mat

    addBox(desk, 0.38, 0.025, 0.26, darkMetalMat, 0, 0.793, -0.18); // Monitor stand base plate
    addBox(desk, 0.07, 0.34, 0.05, darkMetalMat, 0, 0.96, -0.22); // Monitor stand vertical neck
    addBox(desk, 1.38, 0.8, 0.06, darkMetalMat, 0, 1.32, -0.18); // Widescreen monitor housing/bezel
    const screen = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.3, 0.73)), screenMat); // Display plane
    screen.position.set(0, 1.32, -0.148); // Mount just in front of monitor bezel
    desk.add(screen); // Attach display to desk

    addBox(desk, 0.52, 0.022, 0.19, darkMetalMat, -0.08, 0.802, 0.16); // Slim mechanical keyboard
    addBox(desk, 0.085, 0.028, 0.13, darkMetalMat, 0.34, 0.805, 0.16); // Wireless mouse

    const mug = new THREE.Mesh( // Ceramic coffee mug on left side of desk
      trackGeo(new THREE.CylinderGeometry(0.065, 0.06, 0.12, 18)), // Tapered mug cylinder
      trackMat(new THREE.MeshStandardMaterial({ color: 0xeae6df, roughness: 0.45 })), // Glossy off-white ceramic
    ); // End mug
    mug.position.set(-0.88, 0.84, 0.18); // Rest on tabletop left side
    mug.castShadow = true; // Cast mug shadow
    desk.add(mug); // Attach mug to desk

    const dPot = new THREE.Mesh( // Mini terracotta pot on right side of desk
      trackGeo(new THREE.CylinderGeometry(0.09, 0.07, 0.14, 14)), // Pot cylinder
      trackMat(new THREE.MeshStandardMaterial({ color: 0xc27b56, roughness: 0.8 })), // Terracotta clay finish
    ); // End dPot
    dPot.position.set(0.95, 0.85, -0.16); // Position rear-right on desk
    dPot.castShadow = true; // Cast pot shadow
    desk.add(dPot); // Attach pot to desk
    const dFoliage = new THREE.Mesh( // Mini plant foliage crown
      trackGeo(new THREE.IcosahedronGeometry(0.14, 1)), // Organic rounded leaf cluster
      trackMat(new THREE.MeshStandardMaterial({ color: 0x3b6e4c, roughness: 0.82 })), // Deep plant green
    ); // End dFoliage
    dFoliage.position.set(0.95, 1.01, -0.16); // Rest on top of pot
    dFoliage.scale.set(1, 0.9, 1); // Slight vertical flatten
    dFoliage.castShadow = true; // Cast leaf shadow
    desk.add(dFoliage); // Attach foliage to desk

    room.add(desk); // Add complete desk group to room

    const chair = new THREE.Group(); // Ergonomic swivel office chair group
    chair.position.set(0.18, 0, 0.72); // Position in front of desk
    chair.rotation.y = Math.PI + 0.34; // Face desk with slight welcoming angle
    const pole = new THREE.Mesh( // Pneumatic height cylinder
      trackGeo(new THREE.CylinderGeometry(0.04, 0.045, 0.4, 12)), // Metal column
      darkMetalMat, // Dark steel finish
    ); // End pole
    pole.position.y = 0.25; // Center between base and seat
    pole.castShadow = true; // Cast cylinder shadow
    chair.add(pole); // Attach pole to chair
    for (let i = 0; i < 5; i++) { // Build 5-spoke star caster base
      const angle = (i / 5) * Math.PI * 2; // Even 72-degree spacing
      const spoke = new THREE.Group(); // Pivot group per leg spoke
      spoke.rotation.y = angle; // Rotate spoke outward
      addBox(spoke, 0.04, 0.035, 0.36, darkMetalMat, 0, 0.06, 0.18); // Horizontal leg arm
      const wheel = new THREE.Mesh( // Small caster wheel at spoke tip
        trackGeo(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 12)), // Wheel disc
        darkMetalMat, // Dark rubber/metal wheel
      ); // End wheel
      wheel.rotation.z = Math.PI / 2; // Orient wheel upright
      wheel.position.set(0, 0.035, 0.34); // Rest flush on floor y = 0
      wheel.castShadow = true; // Cast wheel shadow
      spoke.add(wheel); // Attach wheel to spoke
      chair.add(spoke); // Attach spoke to chair
    } // End caster base loop
    addBox(chair, 0.62, 0.09, 0.56, chairFabricMat, 0, 0.48, 0); // Upholstered seat cushion
    addBox(chair, 0.58, 0.72, 0.09, chairFabricMat, 0, 0.88, -0.25); // Upholstered tall backrest
    addBox(chair, 0.06, 0.2, 0.06, darkMetalMat, -0.32, 0.6, -0.02); // Left armrest post
    addBox(chair, 0.06, 0.2, 0.06, darkMetalMat, 0.32, 0.6, -0.02); // Right armrest post
    addBox(chair, 0.08, 0.04, 0.34, darkMetalMat, -0.32, 0.71, 0.04); // Left armrest pad
    addBox(chair, 0.08, 0.04, 0.34, darkMetalMat, 0.32, 0.71, 0.04); // Right armrest pad
    room.add(chair); // Add chair to room

    const plantGroup = new THREE.Group(); // Tall corner potted floor plant
    plantGroup.position.set(2.05, 0, -1.65); // Position in back-right corner near window
    const pot = new THREE.Mesh( // Floor planter pot
      trackGeo(new THREE.CylinderGeometry(0.24, 0.18, 0.42, 18)), // Large ceramic pot
      trackMat(new THREE.MeshStandardMaterial({ color: 0xded6cb, roughness: 0.75 })), // Neutral stone-cream pot
    ); // End pot
    pot.position.y = 0.21; // Rest flush on floor y = 0
    pot.castShadow = true; // Cast pot shadow
    pot.receiveShadow = true; // Receive light/shadow
    plantGroup.add(pot); // Add pot to plant group
    const stemMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x4b3b2e, roughness: 0.9 })); // Woody trunk material
    const leafMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b6e4c, roughness: 0.78 })); // Shared green foliage
    const leafSpecs = [ // Layered canopy cluster offsets, radii, and squash scales
      { x: 0, y: 0.78, z: 0, r: 0.24, s: [1, 0.75, 1] }, // Lower center cluster
      { x: -0.18, y: 1.02, z: 0.1, r: 0.2, s: [1.1, 0.68, 0.9] }, // Mid-left cluster
      { x: 0.18, y: 1.12, z: -0.08, r: 0.22, s: [1, 0.72, 1.05] }, // Mid-right cluster
      { x: -0.05, y: 1.32, z: 0.02, r: 0.19, s: [1.1, 0.7, 0.9] }, // Top crown cluster
      { x: 0.12, y: 0.92, z: 0.16, r: 0.17, s: [0.95, 0.7, 1.1] }, // Front accent cluster
    ]; // End leafSpecs
    const stem = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.03, 0.04, 0.85, 8)), stemMat); // Main plant stem
    stem.position.y = 0.75; // Rise out of pot into foliage
    plantGroup.add(stem); // Add stem
    for (const l of leafSpecs) { // Create each foliage cluster
      const m = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(l.r, 1)), leafMat); // Soft faceted leaf mass
      m.position.set(l.x, l.y, l.z); // Position relative to pot center
      m.scale.set(l.s[0], l.s[1], l.s[2]); // Shape cluster slightly flat
      m.castShadow = true; // Cast leaf shadows
      plantGroup.add(m); // Add cluster to plant group
    } // End leafSpecs loop
    room.add(plantGroup); // Add floor plant to room

    const sillPot = new THREE.Mesh( // Small pot resting on window sill
      trackGeo(new THREE.CylinderGeometry(0.075, 0.058, 0.12, 12)), // Small pot geometry
      trackMat(new THREE.MeshStandardMaterial({ color: 0xe6dfd3, roughness: 0.75 })), // Light ceramic finish
    ); // End sillPot
    sillPot.position.set(-0.62, 0.92, -2.28); // Sit on left half of sill
    room.add(sillPot); // Add pot to room
    const sillPlant = new THREE.Mesh( // Small succulent foliage on sill
      trackGeo(new THREE.DodecahedronGeometry(0.095, 0)), // Low-poly succulent crown
      leafMat, // Reuse plant leaf material
    ); // End sillPlant
    sillPlant.position.set(-0.62, 1.04, -2.28); // Sit inside sill pot
    room.add(sillPlant); // Add succulent to room

    const hemiLight = new THREE.HemisphereLight(0xdceeff, 0x8a7d6b, 1.1); // Sky-to-floor ambient fill light
    scene.add(hemiLight); // Add hemisphere light

    const windowLight = new THREE.DirectionalLight(0xfff1cc, 2.8); // Main sun/moon directional key light
    windowLight.position.set(2.2, 4.4, -4.8); // Shine from outside window toward desk
    windowLight.target.position.set(0.15, 0.75, -0.35); // Aim directly at wooden desk
    windowLight.castShadow = true; // Cast crisp soft window shadows
    windowLight.shadow.mapSize.set(1024, 1024); // Shadow map resolution
    windowLight.shadow.camera.left = -4.2; // Left shadow frustum bound
    windowLight.shadow.camera.right = 4.2; // Right shadow frustum bound
    windowLight.shadow.camera.top = 4.2; // Top shadow frustum bound
    windowLight.shadow.camera.bottom = -4.2; // Bottom shadow frustum bound
    windowLight.shadow.camera.near = 0.5; // Shadow near plane
    windowLight.shadow.camera.far = 16; // Shadow far plane
    windowLight.shadow.normalBias = 0.025; // Reduce surface shadow acne
    windowLight.shadow.bias = -0.0004; // Fine-tune shadow depth offset
    scene.add(windowLight, windowLight.target); // Add light and its target to scene

    const fillLight = new THREE.DirectionalLight(0xffffff, 0.9); // Soft front fill to keep shadows readable
    fillLight.position.set(5, 4, 5); // Position from viewer front-right
    scene.add(fillLight); // Add fill light

    const pendantLight = new THREE.PointLight(0xffdfa8, 6, 8, 2); // Physically decaying pendant bulb light
    pendantLight.position.set(0.15, 2.25, -0.35); // Sit directly beneath pendant bar
    scene.add(pendantLight); // Add pendant light

    const screenGlow = new THREE.PointLight(0x4f86f7, 2.2, 3.2, 2); // Subtle glow cast from monitor onto desk
    screenGlow.position.set(0.15, 1.32, 0.05); // Just in front of monitor screen
    scene.add(screenGlow); // Add monitor glow light

    let currentFloorTex: THREE.CanvasTexture | null = null; // Active floor texture for disposal on theme switch
    let currentRugTex: THREE.CanvasTexture | null = null; // Active rug texture for disposal
    let currentMonitorTex: THREE.CanvasTexture | null = null; // Active monitor texture for disposal
    let currentSkyTex: THREE.CanvasTexture | null = null; // Active sky texture for disposal
    let currentRayTex: THREE.CanvasTexture | null = null; // Active light-ray texture for disposal
    let currentArtTex: THREE.CanvasTexture | null = null; // Active artwork texture for disposal

    const applySceneTheme = (dark: boolean) => { // Switch every texture, sky element, and light for day/night
      setIsDark(dark); // Update React badge label

      currentFloorTex?.dispose(); // Free old floor texture GPU memory
      currentRugTex?.dispose(); // Free old rug texture GPU memory
      currentMonitorTex?.dispose(); // Free old monitor texture GPU memory
      currentSkyTex?.dispose(); // Free old sky texture GPU memory
      currentRayTex?.dispose(); // Free old beam texture GPU memory
      currentArtTex?.dispose(); // Free old artwork texture GPU memory

      currentFloorTex = createTileTexture(dark); // Generate new tile floor texture
      currentRugTex = createRugTexture(dark); // Generate new rug texture
      currentMonitorTex = createMonitorTexture(dark); // Generate new MORDAVE logo screen texture
      currentSkyTex = createSkyTexture(dark); // Generate new day or night sky texture
      currentRayTex = createRayTexture(dark); // Generate new sun or moon ray texture
      currentArtTex = createArtworkTexture(dark); // Generate new framed artwork texture

      floorMat.map = currentFloorTex; // Bind floor texture
      floorMat.needsUpdate = true; // Signal Three.js to recompile/upload

      rugMat.map = currentRugTex; // Bind rug texture
      rugMat.needsUpdate = true; // Flag material update

      screenMat.map = currentMonitorTex; // Bind logo color map
      screenMat.emissiveMap = currentMonitorTex; // Make screen self-glow with its own logo pixels
      screenMat.emissiveIntensity = dark ? 0.85 : 0.25; // Stronger screen glow at night
      screenMat.needsUpdate = true; // Flag material update

      skyMat.map = currentSkyTex; // Bind sky backdrop texture
      skyMat.needsUpdate = true; // Flag material update

      rayMat.map = currentRayTex; // Bind sun/moon ray gradient
      rayMat.opacity = dark ? 0.48 : 0.42; // Tune shaft visibility per theme
      rayMat.needsUpdate = true; // Flag material update

      artMat.map = currentArtTex; // Bind framed poster texture
      artMat.needsUpdate = true; // Flag material update

      wallMat.color.setHex(dark ? 0x2a303c : 0xe9e4dc); // Shift plaster walls dark/light
      trimMat.color.setHex(dark ? 0x1b2029 : 0xcfc7ba); // Shift baseboards/sill/beams dark/light

      dayGroup.visible = !dark; // Show sun and clouds only in light mode
      nightGroup.visible = dark; // Show moon and stars only in dark mode

      deskPoolMat.color.setHex(dark ? 0x9ec2ff : 0xffe89e); // Cool moon pool or warm sun pool
      deskPoolMat.opacity = dark ? 0.24 : 0.3; // Pool brightness per theme

      scene.background = new THREE.Color(dark ? 0x101622 : 0xdbe3eb); // Fill full canvas edge-to-edge

      if (dark) { // Tune lighting for cozy nighttime studio
        hemiLight.color.setHex(0x6d93d6); // Cool night sky fill
        hemiLight.groundColor.setHex(0x161a24); // Deep slate floor bounce
        hemiLight.intensity = 0.65; // Dim ambient fill

        windowLight.color.setHex(0xa6c8ff); // Cool silver-blue moonlight
        windowLight.intensity = 1.6; // Moderate moonlight key

        fillLight.color.setHex(0x8aa8e8); // Subtle cool fill
        fillLight.intensity = 0.4; // Low fill to preserve night contrast

        pendantBarMat.emissive.setHex(0xffd79a); // Warm golden LED pendant
        pendantBarMat.emissiveIntensity = 1.5; // Bright interior accent glow
        pendantLight.color.setHex(0xffd496); // Warm interior lamp light
        pendantLight.intensity = 9; // Cozy desk illumination

        screenGlow.color.setHex(0x4f86f7); // Blue monitor cast light
        screenGlow.intensity = 2.6; // Visible glow in front of screen
      } else { // Tune lighting for bright daytime studio
        hemiLight.color.setHex(0xeaf4ff); // Bright sky fill
        hemiLight.groundColor.setHex(0xa99e8e); // Warm floor bounce
        hemiLight.intensity = 1.25; // Open airy ambient level

        windowLight.color.setHex(0xfff0c4); // Warm golden sunlight
        windowLight.intensity = 3.0; // Strong sunny key light

        fillLight.color.setHex(0xffffff); // Clean white bounce fill
        fillLight.intensity = 0.9; // Soft bright shadows

        pendantBarMat.emissive.setHex(0xffffff); // Neutral unforced LED strip
        pendantBarMat.emissiveIntensity = 0.55; // Subtle daytime glow
        pendantLight.color.setHex(0xffffff); // Soft white top light
        pendantLight.intensity = 3; // Light interior fill

        screenGlow.color.setHex(0xffffff); // Minimal daytime screen light
        screenGlow.intensity = 0.3; // Keep wood tone natural
      } // End light tuning branch
    }; // End applySceneTheme

    applySceneTheme(readIsDark()); // Apply initial theme on mount

    const handleThemeSync = () => applySceneTheme(readIsDark()); // Callback re-applying current DOM theme
    window.addEventListener("mordave-theme-change", handleThemeSync); // Listen to ThemeToggle custom event
    window.addEventListener("storage", handleThemeSync); // Listen to cross-tab storage theme updates
    const mutationObserver = new MutationObserver(handleThemeSync); // Also watch <html> class/data-theme mutations
    mutationObserver.observe(document.documentElement, { // Configure observer options
      attributes: true, // Watch attribute changes
      attributeFilter: ["class", "data-theme"], // Only react to theme attributes
    }); // End observe

    const handleResize = () => { // Keep camera aspect and renderer dimensions matched to container
      const width = container.clientWidth; // Read updated CSS width
      const height = container.clientHeight; // Read updated CSS height
      if (!width || !height) return; // Skip collapsed/hidden states
      camera.aspect = width / height; // Update perspective aspect ratio
      camera.updateProjectionMatrix(); // Recompute projection matrix
      renderer.setSize(width, height); // Resize WebGL drawing buffer
    }; // End handleResize
    const resizeObserver = new ResizeObserver(handleResize); // Watch container layout resizes
    resizeObserver.observe(container); // Start observing container

    const timer = new THREE.Timer(); // Use r188 THREE.Timer instead of deprecated Clock
    timer.connect(document); // Pause delta accumulation while tab is hidden

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches; // Check OS motion preference

    const animate = () => { // Per-frame render loop callback
      timer.update(); // Advance frame timer
      const delta = timer.getDelta(); // Seconds elapsed since previous frame
      const elapsed = timer.getElapsed(); // Total active seconds elapsed

      if (!prefersReducedMotion) { // Skip ambient animations when reduced motion is enabled
        clouds.forEach((c, i) => { // Gently drift clouds across daytime window
          c.position.x += delta * (0.06 + i * 0.015); // Slightly different speed per cloud
          if (c.position.x > 1.35) c.position.x = -1.15; // Wrap cloud back to left edge
        }); // End cloud loop
        starMat.opacity = 0.72 + Math.sin(elapsed * 2.2) * 0.22; // Soft star twinkle at night
      } // End reduced-motion guard

      controls.update(delta); // Apply damping inertia to camera orbit
      renderer.render(scene, camera); // Render 3D scene to canvas
    }; // End animate function

    renderer.setAnimationLoop(animate); // Start managed animation loop

    return () => { // Clean up all listeners, animations, and GPU memory on unmount
      window.removeEventListener("mordave-theme-change", handleThemeSync); // Remove theme event listener
      window.removeEventListener("storage", handleThemeSync); // Remove storage listener
      mutationObserver.disconnect(); // Stop watching <html> attributes
      resizeObserver.disconnect(); // Stop watching container size
      renderer.setAnimationLoop(null); // Stop rendering loop
      timer.dispose(); // Disconnect frame timer
      controls.dispose(); // Remove OrbitControls listeners

      currentFloorTex?.dispose(); // Dispose active floor texture
      currentRugTex?.dispose(); // Dispose active rug texture
      currentMonitorTex?.dispose(); // Dispose active monitor texture
      currentSkyTex?.dispose(); // Dispose active sky texture
      currentRayTex?.dispose(); // Dispose active ray texture
      currentArtTex?.dispose(); // Dispose active artwork texture

      disposables.forEach((item) => item.dispose()); // Dispose all tracked geometries, materials, textures
      renderer.dispose(); // Free WebGLRenderer GPU buffers
      renderer.forceContextLoss(); // Release WebGL context cleanly
      if (renderer.domElement.parentNode === container) { // Verify canvas is still attached
        container.removeChild(renderer.domElement); // Remove canvas from DOM
      } // End DOM removal guard
    }; // End cleanup callback
  }, []); // Run setup once on mount

  if (webglError) { // Show friendly fallback when WebGL is unavailable
    return ( // Return fallback UI
      <div className="office-scene-card office-scene-fallback"> {/* Styled fallback container */}
        <p>Interactive 3D office view requires WebGL support.</p> {/* Helpful message */}
      </div> // Close fallback container
    ); // End fallback return
  } // End error check

  return ( // Render the interactive 3D office container
    <div className="office-scene-card" aria-label="Interactive 3D rotatable Mordave office setup"> {/* Accessible 3D frame */}
      <div ref={containerRef} className="office-scene-canvas" /> {/* WebGL canvas mount point */}
      <div className="office-scene-badge" aria-hidden="true"> {/* Subtle corner interaction hint */}
        <span>Drag to rotate</span> {/* Control hint text */}
        <span className="office-scene-dot" /> {/* Separator dot */}
        <span>{isDark ? "Night Studio" : "Day Studio"}</span> {/* Live day/night indicator */}
      </div> {/* Close badge */}
    </div> // Close office-scene-card
  ); // End return statement
} // End OfficeScene component
