"use client";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { useSite } from "./editorial/SiteContext";
export default function Header() {
  const site = useSite();
  const [open, setOpen] = useState(false);
  return (
    <header className="editorial-header">
      <div className="editorial-container editorial-header-inner">
        <a href="/" className="editorial-brand">
          <span>
            <strong>{site.name}</strong>
            <small>{site.tagline}</small>
          </span>
          <img src={site.logo} alt="" width="48" height="48" />
        </a>
        <button
          className="editorial-menu-toggle"
          aria-label={open ? "Chiudi menu" : "Apri menu"}
          aria-expanded={open}
          aria-controls="main-navigation"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav id="main-navigation" aria-label="Menu principale" data-open={open}>
          {site.navigation.map((link, i) => (
            <a key={i} href={link.url} onClick={() => setOpen(false)}>
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
