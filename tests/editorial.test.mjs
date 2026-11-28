import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const scratch = mkdtempSync(path.join(tmpdir(), "editorial-tests-"));
console.log(`Editorial fixture retained: ${scratch}`);
const model = new URL("../src/lib/editorial/model.ts", import.meta.url).href;
const loaders = new URL("../src/lib/editorial/loaders.ts", import.meta.url)
  .href;
function query(expression, cwd = scratch) {
  return spawnSync(
    process.execPath,
    [
      "--experimental-strip-types",
      "--input-type=module",
      "-e",
      `import * as m from ${JSON.stringify(model)};import * as l from ${JSON.stringify(loaders)}; console.log(JSON.stringify(await (${expression})));`,
    ],
    { cwd, encoding: "utf8" },
  );
}
const theme = JSON.parse(
  readFileSync(new URL("../content/settings/theme.json", import.meta.url)),
);
const site = JSON.parse(
  readFileSync(new URL("../content/settings/site.json", import.meta.url)),
);
test("reserved/colliding addresses and traversal are rejected; simple addresses work", () => {
  for (const slug of [
    "blog",
    "admin",
    "privacy",
    "cookie",
    "api",
    "../outside",
    "nested/page",
    "Hello",
    "",
  ])
    assert.notEqual(query(`m.validateSlug(${JSON.stringify(slug)})`).status, 0);
  assert.equal(query('m.validateSlug("progettazione")').status, 0);
});
test("unsafe URL protocols and CSS values are rejected", () => {
  for (const url of [
    "javascript:alert(1)",
    "//evil.test",
    "data:text/html,hi",
    "https:\\evil.test",
  ])
    assert.notEqual(query(`m.safeUrl(${JSON.stringify(url)})`).status, 0);
  for (const patch of [
    { brand: "red; display:none" },
    { baseSize: 100 },
    { headingFont: "url(evil)" },
    { headingFont: "constructor" },
    { sectionSpacing: 0 },
  ])
    assert.notEqual(
      query(`m.themeVariables(${JSON.stringify({ ...theme, ...patch })})`)
        .status,
      0,
    );
  const result = query(`m.themeVariables(${JSON.stringify(theme)})`);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(result.stdout)["--editorial-brand"], theme.brand);
});
test("empty pages export a not-found sentinel, valid pages load SEO and order without changing navigation", () => {
  assert.deepEqual(JSON.parse(query("l.getPageStaticParams()").stdout), [
    { slug: "__empty_pages__" },
  ]);
  const root = path.join(scratch, "pages");
  mkdirSync(path.join(root, "content/pages"), { recursive: true });
  const page = {
    title: "Progettazione",
    slug: "progettazione",
    seoTitle: "SEO",
    seoDescription: "Descrizione",
    noIndex: true,
    shareImage: "/images/logo.png",
    blocks: [
      { _template: "text", body: "Prima" },
      { _template: "cta", title: "Dopo" },
    ],
  };
  writeFileSync(
    path.join(root, "content/pages/progettazione.json"),
    JSON.stringify(page),
  );
  assert.deepEqual(
    JSON.parse(query('l.getPageBySlug("progettazione")', root).stdout),
    page,
  );
  assert.deepEqual(JSON.parse(query("l.getPageStaticParams()", root).stdout), [
    { slug: "progettazione" },
  ]);
  writeFileSync(
    path.join(root, "content/pages/blog.json"),
    JSON.stringify({ ...page, slug: "blog" }),
  );
  assert.notEqual(query("l.getPageSlugs()", root).status, 0);
  assert.equal(
    site.navigation.some((link) => link.url === "/progettazione"),
    false,
  );
});
test("site settings validate contacts and map, and current homepage preserves all real sections", () => {
  const root = path.join(scratch, "site");
  mkdirSync(path.join(root, "content/settings"), { recursive: true });
  writeFileSync(
    path.join(root, "content/settings/site.json"),
    JSON.stringify(site),
  );
  assert.equal(query("l.getSiteSettings()", root).status, 0);
  for (const patch of [
    { email: "bad" },
    { phone: "" },
    { mapUrl: "https://evil.test" },
  ]) {
    writeFileSync(
      path.join(root, "content/settings/site.json"),
      JSON.stringify({ ...site, ...patch }),
    );
    assert.notEqual(query("l.getSiteSettings()", root).status, 0);
  }
  const home = JSON.parse(
    readFileSync(new URL("../content/homepage/home.json", import.meta.url)),
  );
  assert.deepEqual(
    home.blocks.slice(0, 4).map((b) => b.id),
    ["hero", "chi-sono", "servizi", "contatti"],
  );
  assert.equal(home.blocks[2].items.length, home.servizi.services.length);
  assert.equal(home.blocks[1].body, home.chiSono.description);
});
const bundle = path.join(scratch, "render.cjs");
buildSync({
  stdin: {
    contents: `import React from 'react';import {renderToStaticMarkup} from 'react-dom/server';import Blocks from './src/components/blocks/Blocks';import RichText from './src/components/editorial/RichText';export const renderBlocks=(blocks,site)=>renderToStaticMarkup(React.createElement(Blocks,{blocks,site}));export const renderRich=content=>renderToStaticMarkup(React.createElement(RichText,{content}));`,
    resolveDir: process.cwd(),
    loader: "tsx",
  },
  bundle: true,
  platform: "node",
  format: "cjs",
  outfile: bundle,
  jsx: "automatic",
  logLevel: "silent",
});
const { renderBlocks, renderRich } = require(bundle);
test("Markdown and Tina rich text render links, lists, bold and images safely", () => {
  const html = renderRich(
    "**Forte** [Link](https://example.com)\n\n- Punto\n\n![Foto](/images/logo.png)\n\n<script>alert(1)</script>",
  );
  for (const pattern of [
    /<strong>Forte<\/strong>/,
    /<a href="https:\/\/example.com">Link<\/a>/,
    /<ul>/,
    /<li>Punto<\/li>/,
    /<img.*src="\/images\/logo.png"/,
  ])
    assert.match(html, pattern);
  assert.doesNotMatch(html, /<script/);
  const tina = renderRich({
    type: "root",
    children: [
      {
        type: "p",
        children: [
          { text: "Forte", bold: true },
          {
            type: "a",
            url: "https://example.com",
            children: [{ text: "Link" }],
          },
        ],
      },
      {
        type: "ul",
        children: [
          {
            type: "li",
            children: [{ type: "lic", children: [{ text: "Punto" }] }],
          },
        ],
      },
      { type: "img", url: "/images/logo.png", alt: "Foto" },
    ],
  });
  for (const pattern of [/<strong>/, /<a href=/, /<ul>/, /<img/])
    assert.match(tina, pattern);
  assert.doesNotMatch(
    renderRich({
      type: "root",
      children: [
        {
          type: "p",
          children: [
            {
              type: "a",
              url: "javascript:alert(1)",
              children: [{ text: "unsafe" }],
            },
          ],
        },
      ],
    }),
    /href="javascript/,
  );
});
test("all eight blocks render their variants in order; contacts always use centralized values", () => {
  const kinds = [
    "intro",
    "text",
    "imageText",
    "cards",
    "points",
    "faq",
    "cta",
    "contacts",
  ];
  const blocks = kinds.map((_template) => ({
    _template,
    title: _template,
    body: "**Testo**",
    links:
      _template === "intro" || _template === "cta"
        ? [{ label: "Link", url: "/blog" }]
        : undefined,
    items: [{ title: "Domanda", body: "Risposta", icon: "Sun" }],
    image: _template === "imageText" ? "/images/logo.png" : undefined,
    layout:
      _template === "points"
        ? "numbered"
        : _template === "imageText"
          ? "left"
          : _template === "intro"
            ? "centered"
            : "highlight",
    columns: "2",
    showMap: true,
  }));
  const html = renderBlocks(blocks, site);
  let before = -1;
  for (const kind of kinds) {
    const at = html.indexOf(`data-block="${kind}"`);
    assert.ok(at > before);
    before = at;
  }
  for (const pattern of [
    /<ol/,
    /<details>/,
    /<summary>Domanda/,
    /data-columns="2"/,
    /editorial-image-left/,
    /editorial-centered/,
    /<iframe/,
    new RegExp(site.email),
  ])
    assert.match(html, pattern);
  const hidden = renderBlocks(
    [{ _template: "contacts", visibleFields: ["email"], showMap: false }],
    site,
  );
  assert.match(hidden, new RegExp(site.email));
  assert.doesNotMatch(hidden, /<iframe|Via Violone/);
});
