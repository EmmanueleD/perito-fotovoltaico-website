import type { TinaField, Template } from "tinacms";
const str = (name: string, label: string, required = false): TinaField => ({
  type: "string",
  name,
  label,
  required,
});
const choice = (name: string, label: string, options: string[]): TinaField => ({
  type: "string",
  name,
  label,
  options,
});
const body: TinaField = { type: "rich-text", name: "body", label: "Testo" };
const image: TinaField[] = [
  { type: "image", name: "image", label: "Immagine" },
  str("imageAlt", "Descrizione immagine"),
];
const links: TinaField = {
  type: "object",
  name: "links",
  label: "Collegamenti (massimo due)",
  list: true,
  fields: [
    str("label", "Etichetta", true),
    {
      type: "string",
      name: "target",
      label: "Destinazione",
      options: [
        { label: "Indirizzo web", value: "url" },
        { label: "Telefono dello studio", value: "phone" },
        { label: "Email dello studio", value: "email" },
      ],
    },
    {
      ...str("url", "Indirizzo"),
      description:
        "Solo per indirizzi web; telefono ed email provengono dalle impostazioni sito.",
    },
  ],
  ui: {
    validate: (value) =>
      (value?.length ?? 0) > 2 ? "Massimo due collegamenti" : undefined,
  },
};
const common: TinaField[] = [
  str("id", "Ancora sezione"),
  choice("background", "Sfondo", ["background", "surface", "brand"]),
  choice("spacing", "Spaziatura", ["compact", "normal", "wide"]),
];
const title = str("title", "Titolo");
const items = (fields: TinaField[]): TinaField => ({
  type: "object",
  name: "items",
  label: "Elementi",
  list: true,
  fields,
  ui: { itemProps: (item) => ({ label: item?.title }) },
});
const definitions: Template[] = [
  {
    name: "intro",
    label: "Presentazione",
    fields: [
      title,
      body,
      ...image,
      links,
      choice("layout", "Disposizione", ["centered", "split"]),
    ],
  },
  {
    name: "text",
    label: "Testo",
    fields: [title, body, choice("layout", "Larghezza", ["normal", "narrow"])],
  },
  {
    name: "imageText",
    label: "Testo e immagine",
    fields: [
      title,
      body,
      ...image,
      {
        ...links,
        label: "Collegamento (massimo uno)",
        ui: {
          validate: (value: unknown[]) =>
            (value?.length ?? 0) > 1 ? "Massimo un collegamento" : undefined,
        },
      },
      choice("layout", "Posizione immagine", ["left", "right"]),
    ],
  },
  {
    name: "cards",
    label: "Griglia di schede",
    fields: [
      title,
      body,
      choice("columns", "Colonne desktop", ["2", "3"]),
      items([
        title,
        body,
        ...image,
        choice("icon", "Icona", [
          "Sun",
          "Shield",
          "Wrench",
          "Check",
          "Lightbulb",
          "Calculator",
          "Settings",
          "BarChart3",
        ]),
        {
          type: "object",
          name: "link",
          label: "Collegamento",
          fields: [
            str("label", "Etichetta", true),
            str("url", "Indirizzo", true),
          ],
        },
      ]),
    ],
  },
  {
    name: "points",
    label: "Elenco di punti",
    fields: [
      title,
      body,
      choice("layout", "Stile", ["simple", "numbered"]),
      items([title, body]),
    ],
  },
  {
    name: "faq",
    label: "FAQ",
    fields: [title, items([str("title", "Domanda"), body])],
  },
  {
    name: "cta",
    label: "Invito all’azione",
    fields: [
      title,
      body,
      links,
      choice("layout", "Stile", ["neutral", "highlight"]),
    ],
  },
  {
    name: "contacts",
    label: "Contatti",
    fields: [
      title,
      body,
      {
        type: "string",
        name: "visibleFields",
        label: "Campi visibili",
        list: true,
        options: ["email", "phone", "address", "workingHours"],
      },
      { type: "boolean", name: "showMap", label: "Mostra mappa" },
    ],
  },
];
const templates = definitions.map((t) => ({
  ...t,
  fields: [...t.fields, ...common],
}));
export const blocks: TinaField = {
  type: "object",
  name: "blocks",
  label: "Blocchi della pagina",
  list: true,
  templates,
};
export const pageFields: TinaField[] = [
  str("title", "Titolo", true),
  str("seoTitle", "Titolo per i motori di ricerca"),
  str("seoDescription", "Descrizione per i motori di ricerca"),
  { type: "image", name: "shareImage", label: "Immagine di condivisione" },
  { type: "boolean", name: "noIndex", label: "Escludi dall’indicizzazione" },
  blocks,
];
