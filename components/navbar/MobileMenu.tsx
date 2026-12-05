"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";

type Item = { href: string; label: string };

/** The header menu for phones and tablets. Hidden on wide screens (see app/mobile.css). */
export default function MobileMenu({ color, models, countries }: { color: string; models: Item[]; countries: Item[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const listeners = new AbortController();
    const { signal } = listeners;
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); }, { signal });
    document.addEventListener("pointerdown", (e) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); }, { signal });
    return () => listeners.abort();
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div className="i4i-menu" ref={ref}>
      <button type="button" className="i4i-menu__button" style={{ color }} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        {open ? <X size={22} /> : <Menu size={22} />}
      </button>
      {open && (
        <nav className="i4i-menu__panel" aria-label="Menu">
          <Link href="/about" onClick={close}>About</Link>
          <details>
            <summary>Models</summary>
            {models.map((m) => <Link key={m.label} href={m.href} onClick={close}>{m.label}</Link>)}
          </details>
          <Link href="/ai-ecosystem" onClick={close}>AI Ecosystem</Link>
          <Link href="/careers" onClick={close}>Careers</Link>
          <Link href="/contact" onClick={close}>Contact Us</Link>
          <div className="i4i-menu__buttons">
            <Link href="/login" onClick={close}>Login</Link>
            <Link href="/contact" className="i4i-menu__cta" onClick={close}>Book Demo</Link>
          </div>
          <div className="i4i-menu__regions">
            {countries.map((c) => <a key={c.label} href={c.href} target="_blank" rel="noopener noreferrer">{c.label}</a>)}
          </div>
        </nav>
      )}
    </div>
  );
}
