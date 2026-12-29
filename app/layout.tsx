import type { Metadata } from "next"; // Import Next.js Metadata type for SEO head tags
import "./globals.css"; // Import global styles, Tailwind directives, and projects.css
import { PaintLoaderProvider } from "@/components/PaintLoaderContext"; // Import global paint-loader state provider
import { PaintLoaderOverlay } from "@/components/PaintLoaderOverlay"; // Import global paint-drop splash overlay

export const metadata: Metadata = { // Configure default HTML document title and description
  title: "Mordave Portfolio", // Browser tab title and search result heading
  description: "Portfolio of Shittu Moradeyo Oluwafikayomi", // Meta description for SEO
}; // End metadata object

export default function RootLayout({ children }: { children: React.ReactNode }) { // Root layout wrapping every route
  return ( // Return top-level HTML document structure
    <html // Root HTML element
      lang="en" // Set document language to English for accessibility and SEO
      className="h-full antialiased" // Ensure full viewport height and smooth font rendering
      suppressHydrationWarning // Allow head theme script to mutate class/data-theme before hydration
    >{/* End html opening tag */}
      <head>{/* Document head containing pre-paint theme initialization script */}
        <script // Inline blocking script applying saved theme before first paint (prevents flash)
          dangerouslySetInnerHTML={{ // Inject raw inline JS safely
            __html: // Read mordave-theme from localStorage, default to dark mode, and set .dark + data-theme
              "try{var t=localStorage.getItem('mordave-theme');var isDark=t!=='light';document.documentElement.classList.toggle('dark',isDark);document.documentElement.setAttribute('data-theme',isDark?'dark':'light')}catch(e){document.documentElement.classList.add('dark');document.documentElement.setAttribute('data-theme','dark')}", // Pre-paint theme initializer
          }} // End script content
        />{/* End inline script */}
      </head>{/* Close head */}
      <body className="min-h-full bg-background text-foreground selection:bg-secondary selection:text-secondary-foreground">{/* Styled body element */}
        <PaintLoaderProvider>{/* Provide triggerLoader() and loaderKey to all descendants */}
          <PaintLoaderOverlay />{/* Render single paint-ball splash overlay above page content */}
          {children}{/* Render the active route's page content */}
        </PaintLoaderProvider>{/* Close PaintLoaderProvider */}
      </body>{/* Close body */}
    </html> // Close html
  ); // End return statement
} // End RootLayout component
