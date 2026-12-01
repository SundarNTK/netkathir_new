"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";

function Screen() {
  return (
    <div className="nf404">
      <div className="nf404-scan" aria-hidden />
      <div className="nf404-stack">
        <p className="nf404-code" data-text="404">404</p>
        <h1 className="nf404-title" data-text="This page is not available">This page is not available</h1>
        <Link href="/" className="nf404-back">Return home</Link>
      </div>
    </div>
  );
}

export default function NotFound() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return <Screen />;
  return createPortal(<Screen />, document.body);
}
