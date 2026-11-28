export const reservedSlugs = new Set([
  "blog",
  "admin",
  "privacy",
  "cookie",
  "termini",
  "api",
  "_next",
  "images",
  "content",
  "favicon.ico",
  "__empty_pages__",
]);
export function validateSlug(slug: string): string {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || reservedSlugs.has(slug))
    throw new Error(`Reserved or invalid page address: ${slug}`);
  return slug;
}
export function safeUrl(value: string): string {
  if (typeof value !== "string" || /[\u0000-\u0020\\]/.test(value))
    throw new Error("Invalid URL");
  if (/^(\/(?!\/)|#)/.test(value) || /^(https?:|mailto:|tel:)/i.test(value))
    return value;
  throw new Error("Unsupported URL protocol");
}
export const fonts = {
  siemens: "'Siemens Sans', system-ui, sans-serif",
  system: "system-ui, sans-serif",
  serif: "Georgia, serif",
};
export const ranges: Record<string, [number, number]> = {
  baseSize: [16, 22],
  headingScale: [1.1, 1.5],
  spacingUnit: [4, 12],
  sectionSpacing: [6, 16],
  cardRadius: [0, 32],
  buttonRadius: [0, 32],
  contentWidth: [960, 1440],
};
export type Theme = Record<string, string | number>;
export function themeVariables(theme: Theme): Record<string, string> {
  const vars: Record<string, string> = {};
  for (const key of [
    "brand",
    "accent",
    "background",
    "surface",
    "text",
    "secondaryText",
  ]) {
    if (
      typeof theme[key] !== "string" ||
      !/^#[0-9a-f]{6}$/i.test(String(theme[key]))
    )
      throw new Error(`Invalid theme color: ${key}`);
    vars[`--editorial-${key}`] = String(theme[key]);
  }
  for (const key of ["headingFont", "bodyFont"]) {
    if (!Object.prototype.hasOwnProperty.call(fonts, String(theme[key])))
      throw new Error(`Invalid theme font: ${key}`);
    vars[`--editorial-${key}`] = fonts[theme[key] as keyof typeof fonts];
  }
  for (const [key, [min, max]] of Object.entries(ranges)) {
    const n = theme[key];
    if (typeof n !== "number" || !Number.isFinite(n) || n < min || n > max)
      throw new Error(`Invalid theme number: ${key}`);
    vars[`--editorial-${key}`] =
      `${n}${["headingScale", "sectionSpacing"].includes(key) ? "" : "px"}`;
  }
  return vars;
}
export interface EditorialLink {
  label: string;
  url: string;
}
export interface EditorialAction {
  label: string;
  target?: "url" | "phone" | "email";
  url?: string;
}
export function permittedUrl(value: string): string | undefined {
  try {
    return safeUrl(value);
  } catch {
    return undefined;
  }
}
export function actionUrl(
  action: EditorialAction,
  site: SiteSettings,
): string | undefined {
  if (action.target === "phone") {
    const digits = site.phone.replace(/[^+\d]/g, "");
    return digits ? permittedUrl(`tel:${digits}`) : undefined;
  }
  if (action.target === "email")
    return site.email ? permittedUrl(`mailto:${site.email}`) : undefined;
  return permittedUrl(action.url ?? "");
}
export interface SiteSettings {
  name: string;
  logo: string;
  tagline: string;
  email: string;
  phone: string;
  address: string;
  workingHours: string;
  mapUrl?: string;
  navigation: EditorialLink[];
  footerLinks: EditorialLink[];
  socials: EditorialLink[];
  seoTitle: string;
  seoDescription: string;
  shareImage?: string;
}
export interface Block {
  _template: string;
  __typename?: string;
  id?: string;
  title?: string;
  body?: string | object;
  image?: string;
  imageAlt?: string;
  background?: string;
  spacing?: string;
  layout?: string;
  columns?: string;
  links?: EditorialAction[];
  items?: Array<{
    title: string;
    body?: string | object;
    image?: string;
    icon?: string;
    link?: EditorialLink;
  }>;
  showMap?: boolean;
  visibleFields?: string[];
}
export interface EditorialPage {
  title: string;
  slug?: string;
  seoTitle?: string;
  seoDescription?: string;
  shareImage?: string;
  noIndex?: boolean;
  blocks: Block[];
}
export function validatePage(page: EditorialPage): EditorialPage {
  if (!page || !page.title?.trim() || !Array.isArray(page.blocks))
    throw new Error("Invalid page title or blocks");
  if (page.slug !== undefined) validateSlug(page.slug);
  if (page.shareImage) safeUrl(page.shareImage);
  for (const block of page.blocks) {
    const kind =
      block._template ||
      block.__typename
        ?.replace(/^(Page|Homepage)Blocks/, "")
        .replace(/^./, (c) => c.toLowerCase());
    if (
      !kind ||
      ![
        "intro",
        "text",
        "imageText",
        "cards",
        "points",
        "faq",
        "cta",
        "contacts",
      ].includes(kind)
    )
      throw new Error("Unknown block");
    block._template = kind;
    const layouts: Record<string, string[]> = {
      intro: ["centered", "split"],
      text: ["normal", "narrow"],
      imageText: ["left", "right"],
      points: ["simple", "numbered"],
      cta: ["neutral", "highlight"],
    };
    if (block.layout && layouts[kind] && !layouts[kind].includes(block.layout))
      throw new Error("Invalid block layout");
    if (block.columns && !["2", "3"].includes(block.columns))
      throw new Error("Invalid card columns");
    if (block.id && !/^[a-z][a-z0-9-]*$/.test(block.id))
      throw new Error("Invalid section anchor");
    if (
      block.visibleFields?.some(
        (field) =>
          !["email", "phone", "address", "workingHours"].includes(field),
      )
    )
      throw new Error("Invalid contact field");
    if (
      block.background &&
      !["background", "surface", "brand"].includes(block.background)
    )
      throw new Error("Invalid block background");
    if (block.spacing && !["compact", "normal", "wide"].includes(block.spacing))
      throw new Error("Invalid block spacing");
    if ((block.links?.length ?? 0) > (kind === "imageText" ? 1 : 2))
      throw new Error("Too many links");
    for (const link of block.links ?? []) {
      if (link.target && !["url", "phone", "email"].includes(link.target))
        throw new Error("Invalid action target");
      if (!link.target || link.target === "url") safeUrl(link.url ?? "");
      else if (link.url) safeUrl(link.url);
    }
    if (block.image) safeUrl(block.image);
    for (const item of block.items ?? []) {
      if (item.link) safeUrl(item.link.url);
      if (item.image) safeUrl(item.image);
    }
  }
  return page;
}

/** Visible authored content only: arbitrary object keys are not content. */
function visibleText(value: unknown): boolean {
  if (typeof value === "string") return /\S/u.test(value);
  if (!value || typeof value !== "object") return false;
  const node = value as {
    type?: string;
    url?: string;
    text?: unknown;
    children?: unknown[];
  };
  if (node.type === "img" && typeof node.url === "string")
    return Boolean(permittedUrl(node.url));
  return (
    (typeof node.text === "string" && /\S/u.test(node.text)) ||
    (Array.isArray(node.children) && node.children.some(visibleText))
  );
}
export function hasMeaningfulBlocks(
  blocks: Block[],
  site: SiteSettings,
): boolean {
  return blocks.some((block) => {
    if (visibleText(block.title) || visibleText(block.body) || block.image)
      return true;
    if (
      block.items?.some(
        (item) =>
          visibleText(item.title) || visibleText(item.body) || item.image,
      )
    )
      return true;
    if (block.links?.some((link) => visibleText(link.label))) return true;
    if (block._template === "contacts") {
      const fields = block.visibleFields ?? [
        "email",
        "phone",
        "address",
        "workingHours",
      ];
      return (
        fields.some((field) =>
          visibleText(site[field as keyof SiteSettings]),
        ) || Boolean(block.showMap && site.mapUrl)
      );
    }
    return false;
  });
}
