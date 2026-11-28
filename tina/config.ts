import {
  pageCollection,
  siteCollection,
  themeCollection,
} from "./collections/editorial";
import { pageFields } from "./fields/blocks";
import { defineConfig } from "tinacms";

// Your hosting provider likely exposes this as an environment variable
const branch =
  process.env.TINA_BRANCH ||
  process.env.GITHUB_BRANCH ||
  process.env.VERCEL_GIT_COMMIT_REF ||
  process.env.HEAD ||
  "main";

export default defineConfig({
  branch,

  // Get this from tina.io
  clientId: process.env.NEXT_PUBLIC_TINA_CLIENT_ID!,
  // Get this from tina.io
  token: process.env.TINA_TOKEN!,

  build: {
    outputFolder: "admin",
    publicFolder: "public",
  },
  media: {
    tina: {
      mediaRoot: "",
      publicFolder: "public",
    },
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
            delete: false,
          },
        },
        match: {
          include: "home",
        },
        fields: pageFields,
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
            required: true,
          },
          {
            type: "string",
            name: "tags",
            label: "Tag",
            list: true,
            ui: {
              component: "tags",
            },
          },
          {
            type: "datetime",
            name: "date",
            label: "Data Pubblicazione",
            required: true,
          },
          {
            type: "string",
            name: "excerpt",
            label: "Riassunto",
            description: "Breve descrizione dell'articolo (max 200 caratteri)",
            ui: {
              component: "textarea",
            },
          },
          {
            type: "image",
            name: "coverImage",
            label: "Immagine di Copertina",
            description: "Immagine principale dell'articolo (opzionale)",
          },
          {
            type: "rich-text",
            name: "body",
            label: "Body",
            isBody: true,
          },
        ],
        ui: {
          router: ({ document }) => `/blog/${document._sys.filename}`,
        },
      },
    ],
  },
});
