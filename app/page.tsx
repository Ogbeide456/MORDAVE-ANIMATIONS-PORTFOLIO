"use client";

import { useEffect, useState } from "react";
import { PaintSplashLoader } from "@/components/PaintSplashLoader";
import { PortfolioContent } from "@/components/PortfolioContent";

export default function Page() {
  const [loading, setLoading] = useState(true);
  const [checkedNavigation, setCheckedNavigation] = useState(false);

  useEffect(() => {
    const cameFromNavigation = window.sessionStorage.getItem("mordave-navigation") === "true";
    const timer = window.setTimeout(() => {
      if (cameFromNavigation) {
        window.sessionStorage.removeItem("mordave-navigation");
        setLoading(false);
      }
      setCheckedNavigation(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  if (!checkedNavigation) return null;

  return (
    <>
      {loading ? (
        <PaintSplashLoader onComplete={() => setLoading(false)} />
      ) : (
        <div className="page-enter">
          <PortfolioContent initialSection="home" />
        </div>
      )}
    </>
  );
}
