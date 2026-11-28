// tina/fields/blocks.ts
var str = (name, label, required = false) => ({
  type: "string",
  name,
  label,
  required
});
var choice = (name, label, options) => ({
  type: "string",
  name,
  label,
  options
});
var body = { type: "rich-text", name: "body", label: "Testo" };
var image = [
  { type: "image", name: "image", label: "Immagine" },
  str("imageAlt", "Descrizione immagine")
];
var links = {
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
        { label: "Email dello studio", value: "email" }
      ]
    },
    {
      ...str("url", "Indirizzo"),
      description: "Solo per indirizzi web; telefono ed email provengono dalle impostazioni sito."
    }
  ],
  ui: {
    validate: (value) => (value?.length ?? 0) > 2 ? "Massimo due collegamenti" : void 0
  }
};
var common = [
  str("id", "Ancora sezione"),
  choice("background", "Sfondo", ["background", "surface", "brand"]),
  choice("spacing", "Spaziatura", ["compact", "normal", "wide"])
];
var title = str("title", "Titolo");
var items = (fields) => ({
  type: "object",
  name: "items",
  label: "Elementi",
  list: true,
  fields,
  ui: { itemProps: (item) => ({ label: item?.title }) }
});
var definitions = [
  {
    name: "intro",
    label: "Presentazione",
    fields: [
      title,
      body,
      ...image,
      links,
      choice("layout", "Disposizione", ["centered", "split"])
    ]
  },
  {
    name: "text",
    label: "Testo",
    fields: [title, body, choice("layout", "Larghezza", ["normal", "narrow"])]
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
          validate: (value) => (value?.length ?? 0) > 1 ? "Massimo un collegamento" : void 0
        }
      },
      choice("layout", "Posizione immagine", ["left", "right"])
    ]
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
          "BarChart3"
        ]),
        {
          type: "object",
          name: "link",
          label: "Collegamento",
          fields: [
            str("label", "Etichetta", true),
            str("url", "Indirizzo", true)
          ]
        }
      ])
    ]
  },
  {
    name: "points",
    label: "Elenco di punti",
    fields: [
      title,
      body,
      choice("layout", "Stile", ["simple", "numbered"]),
      items([title, body])
    ]
  },
  {
    name: "faq",
    label: "FAQ",
    fields: [title, items([str("title", "Domanda"), body])]
  },
  {
    name: "cta",
    label: "Invito all\u2019azione",
    fields: [
      title,
      body,
      links,
      choice("layout", "Stile", ["neutral", "highlight"])
    ]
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
        options: ["email", "phone", "address", "workingHours"]
      },
      { type: "boolean", name: "showMap", label: "Mostra mappa" }
    ]
  }
];
var templates = definitions.map((t) => ({
  ...t,
  fields: [...t.fields, ...common]
}));
var blocks = {
  type: "object",
  name: "blocks",
  label: "Blocchi della pagina",
  list: true,
  templates
};
var pageFields = [
  str("title", "Titolo", true),
  str("seoTitle", "Titolo per i motori di ricerca"),
  str("seoDescription", "Descrizione per i motori di ricerca"),
  { type: "image", name: "shareImage", label: "Immagine di condivisione" },
  { type: "boolean", name: "noIndex", label: "Escludi dall\u2019indicizzazione" },
  blocks
];

// src/lib/editorial/model.ts
var reservedSlugs = /* @__PURE__ */ new Set([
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
  "__empty_pages__"
]);
function validateSlug(slug) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || reservedSlugs.has(slug))
    throw new Error(`Reserved or invalid page address: ${slug}`);
  return slug;
}
var ranges = {
  baseSize: [16, 22],
  headingScale: [1.1, 1.5],
  spacingUnit: [4, 12],
  sectionSpacing: [6, 16],
  cardRadius: [0, 32],
  buttonRadius: [0, 32],
  contentWidth: [960, 1440]
};

// tina/collections/editorial.ts
var singleton = { allowedActions: { create: false, delete: false } };
var text = (name, label, required = false) => ({
  type: "string",
  name,
  label,
  required
});
var linkList = (name, label) => ({
  type: "object",
  name,
  label,
  list: true,
  fields: [text("label", "Etichetta", true), text("url", "Indirizzo", true)]
});
var pageCollection = {
  name: "page",
  label: "Pagine",
  path: "content/pages",
  format: "json",
  ui: {
    router: ({ document }) => `/${document._sys.filename}`,
    filename: { slugify: (values) => String(values?.slug ?? "") }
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
            return void 0;
          } catch {
            return "Usa lettere minuscole, numeri e trattini; indirizzo non riservato.";
          }
        }
      }
    }
  ]
};
var siteCollection = {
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
      label: "Immagine condivisione predefinita"
    }
  ]
};
var themeCollection = {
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
      secondaryText: "Testo secondario"
    }).map(([name, label]) => ({
      type: "string",
      name,
      label,
      required: true,
      ui: {
        component: "color",
        colorFormat: "hex",
        widget: "sketch",
        validate: (value) => /^#[0-9a-f]{6}$/i.test(value ?? "") ? void 0 : "Usa # e sei cifre esadecimali"
      }
    })),
    ...["headingFont", "bodyFont"].map((name) => ({
      type: "string",
      name,
      label: name === "headingFont" ? "Carattere titoli" : "Carattere testo",
      options: [
        { value: "siemens", label: "Siemens Sans (incluso)" },
        { value: "system", label: "Sistema sans-serif" },
        { value: "serif", label: "Georgia / serif" }
      ],
      required: true
    })),
    ...Object.entries(ranges).map(([name, [min, max]]) => ({
      type: "number",
      name,
      label: {
        baseSize: "Testo base (px)",
        headingScale: "Scala titoli",
        spacingUnit: "Unit\xE0 spaziatura (px)",
        sectionSpacing: "Spazio sezioni (unit\xE0)",
        cardRadius: "Raggio schede (px)",
        buttonRadius: "Raggio pulsanti (px)",
        contentWidth: "Larghezza massima (px)"
      }[name],
      required: true,
      description: `Da ${min} a ${max}`,
      ui: {
        validate: (value) => typeof value === "number" && value >= min && value <= max ? void 0 : `Valore tra ${min} e ${max}`
      }
    }))
  ]
};

// tina/config.ts
import { defineConfig } from "tinacms";
var branch = process.env.TINA_BRANCH || process.env.GITHUB_BRANCH || process.env.VERCEL_GIT_COMMIT_REF || process.env.HEAD || "main";
var config_default = defineConfig({
  branch,
  // Get this from tina.io
  clientId: process.env.NEXT_PUBLIC_TINA_CLIENT_ID,
  // Get this from tina.io
  token: process.env.TINA_TOKEN,
  build: {
    outputFolder: "admin",
    publicFolder: "public"
  },
  media: {
    tina: {
      mediaRoot: "",
      publicFolder: "public"
    }
  },
  // See docs on content modeling for more info on how to setup new content models: https://tina.io/docs/schema/
  schema: {
    collections: [
      pageCollection,
      siteCollection,
      themeCollection,
      {
        name: "homepage",
        label: "Homepage",
        path: "content/homepage",
        format: "json",
        ui: {
          router: () => "/",
          allowedActions: {
            create: false,
            delete: false
          }
        },
        match: {
          include: "home"
        },
        fields: pageFields
      },
      {
        name: "post",
        label: "Articoli",
        path: "content/posts",
        fields: [
          {
            type: "string",
            name: "title",
            label: "Title",
            isTitle: true,
            required: true
          },
          {
            type: "string",
            name: "tags",
            label: "Tag",
            list: true,
            ui: {
              component: "tags"
            }
          },
          {
            type: "datetime",
            name: "date",
            label: "Data Pubblicazione",
            required: true
          },
          {
            type: "string",
            name: "excerpt",
            label: "Riassunto",
            description: "Breve descrizione dell'articolo (max 200 caratteri)",
            ui: {
              component: "textarea"
            }
          },
          {
            type: "image",
            name: "coverImage",
            label: "Immagine di Copertina",
            description: "Immagine principale dell'articolo (opzionale)"
          },
          {
            type: "rich-text",
            name: "body",
            label: "Body",
            isBody: true
          }
        ],
        ui: {
          router: ({ document }) => `/blog/${document._sys.filename}`
        }
      }
    ]
  }
});
export {
  config_default as default
};
