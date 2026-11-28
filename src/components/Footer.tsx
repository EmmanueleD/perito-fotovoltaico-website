"use client";
import { useSite } from "./editorial/SiteContext";
export default function Footer(_props: { data?: unknown }) {
  const site = useSite();
  return (
    <footer className="editorial-footer">
      <div className="editorial-container">
        <strong>{site.name}</strong>
        <p>{site.tagline}</p>
        <address>
          <p>{site.address}</p>
          <p>
            <a href={`mailto:${site.email}`}>{site.email}</a>
          </p>
          <p>
            <a href={`tel:${site.phone.replace(/[^+\d]/g, "")}`}>
              {site.phone}
            </a>
          </p>
          <p>{site.workingHours}</p>
        </address>
        <nav aria-label="Collegamenti footer">
          {[...site.footerLinks, ...site.socials].map((link, i) => (
            <a key={i} href={link.url}>
              {link.label}
            </a>
          ))}
        </nav>
        <p>
          © {new Date().getFullYear()} {site.name}. Tutti i diritti riservati.
        </p>
      </div>
    </footer>
  );
}
