import type { Collection, TinaField } from "tinacms";
import { pageFields } from "../fields/blocks";
import { ranges, validateSlug } from "../../src/lib/editorial/model";
const singleton = { allowedActions: { create: false, delete: false } };
const text = (name: string, label: string, required = false): TinaField => ({
  type: "string",
  name,
  label,
  required,
});
const linkList = (name: string, label: string): TinaField => ({
  type: "object",
  name,
  label,
  list: true,
  fields: [text("label", "Etichetta", true), text("url", "Indirizzo", true)],
});
export const pageCollection: Collection = {
  name: "page",
  label: "Pagine",
  path: "content/pages",
  format: "json",
  ui: {
    router: ({ document }) => `/${document._sys.filename}`,
    filename: { slugify: (values) => String(values?.slug ?? "") },
  },
  fields: [
    ...pageFields,
    {
      type: "string",
      name: "slug",
      label: "Indirizzo (uguale al nome file)",
      required: true,
      ui: {
        validate: (value) => {
          try {
            validateSlug(value);
            return undefined;
          } catch {
            return "Usa lettere minuscole, numeri e trattini; indirizzo non riservato.";
          }
        },
      },
    },
  ],
};
export const siteCollection: Collection = {
  name: "site",
  label: "Impostazioni sito",
  path: "content/settings",
  format: "json",
  match: { include: "site" },
  ui: singleton,
  fields: [
    text("name", "Nome studio", true),
    { type: "image", name: "logo", label: "Logo", required: true },
    text("tagline", "Sottotitolo"),
    text("email", "Email", true),
    text("phone", "Telefono", true),
    text("address", "Indirizzo", true),
    text("workingHours", "Orari", true),
    text("mapUrl", "Indirizzo mappa Google incorporata"),
    linkList("navigation", "Menu principale"),
    linkList("footerLinks", "Collegamenti footer"),
    linkList("socials", "Social"),
    text("seoTitle", "Titolo SEO predefinito", true),
    text("seoDescription", "Descrizione SEO predefinita", true),
    {
      type: "image",
      name: "shareImage",
      label: "Immagine condivisione predefinita",
    },
  ],
};
export const themeCollection: Collection = {
  name: "theme",
  label: "Tema",
  path: "content/settings",
  format: "json",
  match: { include: "theme" },
  ui: singleton,
  fields: [
    ...Object.entries({
      brand: "Colore principale",
      accent: "Accento",
      background: "Sfondo",
      surface: "Superficie schede",
      text: "Testo",
      secondaryText: "Testo secondario",
    }).map(([name, label]): TinaField => ({
      type: "string",
      name,
      label,
      required: true,
      ui: {
        component: "color",
        colorFormat: "hex",
        widget: "sketch",
        validate: (value) =>
          /^#[0-9a-f]{6}$/i.test(value ?? "")
            ? undefined
            : "Usa # e sei cifre esadecimali",
      },
    })),
    ...["headingFont", "bodyFont"].map((name): TinaField => ({
      type: "string",
      name,
      label: name === "headingFont" ? "Carattere titoli" : "Carattere testo",
      options: [
        { value: "siemens", label: "Siemens Sans (incluso)" },
        { value: "system", label: "Sistema sans-serif" },
        { value: "serif", label: "Georgia / serif" },
      ],
      required: true,
    })),
    ...Object.entries(ranges).map(([name, [min, max]]): TinaField => ({
      type: "number",
      name,
      label: (
        {
          baseSize: "Testo base (px)",
          headingScale: "Scala titoli",
          spacingUnit: "Unità spaziatura (px)",
          sectionSpacing: "Spazio sezioni (unità)",
          cardRadius: "Raggio schede (px)",
          buttonRadius: "Raggio pulsanti (px)",
          contentWidth: "Larghezza massima (px)",
        } as Record<string, string>
      )[name],
      required: true,
      description: `Da ${min} a ${max}`,
      ui: {
        validate: (value) =>
          typeof value === "number" && value >= min && value <= max
            ? undefined
            : `Valore tra ${min} e ${max}`,
      },
    })),
  ],
};
