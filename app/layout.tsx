import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mordave Portfolio",
  description: "Portfolio of Shittu Moradeyo Oluwafikayomi",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var t=localStorage.getItem('mordave-theme');var isDark=t!=='light';document.documentElement.classList.toggle('dark',isDark);document.documentElement.setAttribute('data-theme',isDark?'dark':'light')}catch(e){document.documentElement.classList.add('dark');document.documentElement.setAttribute('data-theme','dark')}",
          }}
        />
      </head>
      <body className="min-h-full bg-background text-foreground selection:bg-secondary selection:text-secondary-foreground">
        {children}
      </body>
    </html>
  );
}
