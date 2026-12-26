"use client";

import { useEffect, useState } from "react";

export function PaintSplashLoader({ onComplete }: { onComplete: () => void }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setVisible(false);
      onComplete();
    }, 780);
    return () => window.clearTimeout(timer);
  }, [onComplete]);

  if (!visible) return null;

  return (
    <div className="paint-loader" aria-hidden="true">
      <div className="paint-drop" />
    </div>
  );
}
