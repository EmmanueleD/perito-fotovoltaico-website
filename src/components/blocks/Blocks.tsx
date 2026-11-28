import { Fragment, type ReactNode } from "react";
import {
  Sun,
  Shield,
  Wrench,
  Check,
  Lightbulb,
  Calculator,
  Settings,
  BarChart3,
} from "lucide-react";
import RichText from "../editorial/RichText";
import { safeUrl, actionUrl } from "../../lib/editorial/model";
import type {
  Block,
  EditorialAction,
  SiteSettings,
} from "../../lib/editorial/model";
const icons = {
  Sun,
  Shield,
  Wrench,
  Check,
  Lightbulb,
  Calculator,
  Settings,
  BarChart3,
};
function Links({
  links,
  site,
}: {
  links?: EditorialAction[];
  site: SiteSettings;
}) {
  return links?.length ? (
    <div className="editorial-links">
      {links.map((link, i) => (
        <a className="editorial-button" key={i} href={actionUrl(link, site)}>
          {link.label}
        </a>
      ))}
    </div>
  ) : null;
}
export default function Blocks({
  blocks,
  site,
  afterFirst,
}: {
  blocks: Block[];
  site: SiteSettings;
  afterFirst?: ReactNode;
}) {
  return (
    <>
      {blocks.map((block, index) => {
        const kind =
          block._template ||
          block.__typename
            ?.replace(/^(Page|Homepage)Blocks/, "")
            .replace(/^./, (c) => c.toLowerCase());
        const heading = block.title ? (
          kind === "intro" ? (
            <h1>{block.title}</h1>
          ) : (
            <h2>{block.title}</h2>
          )
        ) : null;
        return (
          <Fragment key={index}>
            <section
              id={block.id}
              key={index}
              className="editorial-section"
              data-block={kind}
              data-background={block.background ?? "background"}
              data-spacing={block.spacing ?? "normal"}
              data-layout={block.layout}
            >
              <div className="editorial-container">
                {kind === "intro" || kind === "imageText" ? (
                  <div
                    className={`editorial-split ${block.layout === "centered" ? "editorial-centered" : ""} ${block.layout === "left" ? "editorial-image-left" : ""}`}
                  >
                    <div>
                      {heading}
                      <RichText content={block.body} />
                      <Links links={block.links} site={site} />
                    </div>
                    {block.image && (
                      <img
                        src={safeUrl(block.image)}
                        alt={block.imageAlt ?? ""}
                      />
                    )}
                  </div>
                ) : (
                  <>
                    {heading}
                    <RichText content={block.body} />
                  </>
                )}
                {kind === "cards" && (
                  <div
                    className="editorial-grid"
                    data-columns={block.columns ?? "3"}
                  >
                    {block.items?.map((item, i) => {
                      const Icon = icons[item.icon as keyof typeof icons];
                      return (
                        <article className="editorial-card" key={i}>
                          {item.image ? (
                            <img src={safeUrl(item.image)} alt="" />
                          ) : Icon ? (
                            <Icon aria-hidden />
                          ) : null}
                          <h3>{item.title}</h3>
                          <RichText content={item.body} />
                          {item.link && (
                            <a href={safeUrl(item.link.url)}>
                              {item.link.label}
                            </a>
                          )}
                        </article>
                      );
                    })}
                  </div>
                )}
                {kind === "points" &&
                  (block.layout === "numbered" ? (
                    <ol className="editorial-points">
                      {block.items?.map((item, i) => (
                        <li key={i}>
                          <h3>{item.title}</h3>
                          <RichText content={item.body} />
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <ul className="editorial-points">
                      {block.items?.map((item, i) => (
                        <li key={i}>
                          <h3>{item.title}</h3>
                          <RichText content={item.body} />
                        </li>
                      ))}
                    </ul>
                  ))}
                {kind === "faq" &&
                  block.items?.map((item, i) => (
                    <details key={i}>
                      <summary>{item.title}</summary>
                      <RichText content={item.body} />
                    </details>
                  ))}
                {kind === "cta" && <Links links={block.links} site={site} />}
                {kind === "contacts" && (
                  <div className="editorial-contact">
                    <address>
                      {(
                        block.visibleFields ?? [
                          "email",
                          "phone",
                          "address",
                          "workingHours",
                        ]
                      ).map((field) => (
                        <p key={field}>
                          {field === "email" ? (
                            <a href={`mailto:${site.email}`}>{site.email}</a>
                          ) : field === "phone" ? (
                            <a
                              href={`tel:${site.phone.replace(/[^+\d]/g, "")}`}
                            >
                              {site.phone}
                            </a>
                          ) : field === "address" ? (
                            site.address
                          ) : field === "workingHours" ? (
                            site.workingHours
                          ) : null}
                        </p>
                      ))}
                    </address>
                    {block.showMap && site.mapUrl && (
                      <iframe
                        title="Mappa dello studio"
                        src={site.mapUrl}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                      />
                    )}
                  </div>
                )}
              </div>
            </section>
            {index === 0 && afterFirst}
          </Fragment>
        );
      })}
    </>
  );
}
