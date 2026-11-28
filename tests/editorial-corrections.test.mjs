import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";
const scratch = mkdtempSync(path.join(tmpdir(), "editorial-corrections-"));
console.log(`Correction scratch retained: ${scratch}`);
const site = JSON.parse(
  readFileSync(new URL("../content/settings/site.json", import.meta.url)),
);
const home = JSON.parse(
  readFileSync(new URL("../content/homepage/home.json", import.meta.url)),
);
const bundle = path.join(scratch, "render.cjs");
buildSync({
  stdin: {
    contents: `import React from 'react';import {renderToStaticMarkup} from 'react-dom/server';import Blocks from './src/components/blocks/Blocks';import RichText from './src/components/editorial/RichText';import MarkdownContent from './src/components/MarkdownContent';import Privacy from './src/app/privacy/page';import Cookie from './src/app/cookie/page';import {SiteProvider} from './src/components/editorial/SiteContext';export const blocks=(blocks,site)=>renderToStaticMarkup(<Blocks blocks={blocks} site={site}/>);export const rich=content=>renderToStaticMarkup(<RichText content={content}/>);export const markdown=content=>renderToStaticMarkup(<MarkdownContent content={content}/>);export const policies=site=>[Privacy,Cookie].map(Page=>renderToStaticMarkup(<SiteProvider site={site}><Page/></SiteProvider>));`,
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
const render = createRequire(import.meta.url)(bundle);
test("F2 appointment retains both actions and resolves changed centralized contacts", () => {
  const cta = home.blocks.find((b) => b.id === "consulenza");
  for (const settings of [
    site,
    { ...site, email: "changed@example.test", phone: "+39 012 3456789" },
  ]) {
    const html = render.blocks([cta], settings);
    assert.ok(
      html.includes(`href="tel:${settings.phone.replace(/[^+\d]/g, "")}"`),
      html,
    );
    assert.ok(html.includes(`href="mailto:${settings.email}"`), html);
    assert.match(html, />Chiama ora<\/a>/);
    assert.match(html, />Invia email<\/a>/);
  }
  assert.equal(
    cta.links.some(
      (l) => l.url?.includes(site.email) || l.url?.includes(site.phone),
    ),
    false,
  );
  // Ordinary URL actions still work through the same renderer.
  assert.match(
    render.blocks(
      [{ _template: "cta", links: [{ label: "Blog", url: "/blog" }] }],
      site,
    ),
    /href="\/blog"/,
  );
});
test("F3 each active policy follows changed site email phone address and links", () => {
  const changed = {
    ...site,
    email: "changed@example.test",
    phone: "+39 012 3456789",
    address: "Changed studio address",
  };
  for (const html of render.policies(changed)) {
    assert.ok(html.includes(changed.email));
    assert.ok(html.includes(changed.phone));
    assert.ok(html.includes(`href="mailto:${changed.email}"`));
    assert.ok(
      html.includes(`href="tel:${changed.phone.replace(/[^+\d]/g, "")}"`),
    );
    assert.doesNotMatch(
      html,
      /info@studiofulminis\.it|333 123 4567|Via Roma 123/,
    );
  }
  assert.ok(render.policies(changed)[0].includes(changed.address));
});
test("F4 both Markdown paths preserve contact/http links while rejecting unsafe URL forms", () => {
  for (const fn of [render.markdown, render.rich]) {
    for (const url of [
      "tel:+3912345678",
      "mailto:team@example.com",
      "http://example.com",
      "https://example.com",
      "/blog",
      "#contatti",
    ])
      assert.ok(
        fn(`[Link](${url})`).includes(`href="${url}"`),
        `${url}: ${fn(`[Link](${url})`)}`,
      );
    for (const url of [
      "javascript:alert",
      "data:text/html,bad",
      "//evil.test",
      "https:\\evil.test",
    ]) {
      // Markdown requires an escaped backslash to represent a literal backslash URL.
      const markdownUrl = url.replaceAll("\\", "\\\\");
      assert.doesNotMatch(
        fn(`[Unsafe](${markdownUrl})`),
        /href="(?:javascript|data|\/\/|https:\\)/,
      );
    }
  }
});
test("F5 homepage rejects all-empty blocks and accepts meaningful native content without fixed sections", () => {
  const root = path.join(scratch, "homepage");
  mkdirSync(path.join(root, "content/homepage"), { recursive: true });
  mkdirSync(path.join(root, "content/settings"), { recursive: true });
  writeFileSync(
    path.join(root, "content/settings/site.json"),
    JSON.stringify(site),
  );
  const module = new URL("../src/lib/content.ts", import.meta.url).href;
  const load = (blocks) => {
    writeFileSync(
      path.join(root, "content/homepage/home.json"),
      JSON.stringify({ title: "Home", blocks }),
    );
    return spawnSync(
      process.execPath,
      [
        "--experimental-strip-types",
        "--input-type=module",
        "-e",
        `import {getHomepageContent} from ${JSON.stringify(module)};console.log(JSON.stringify(await getHomepageContent()));`,
      ],
      { cwd: root, encoding: "utf8" },
    );
  };
  for (const blocks of [
    [{ _template: "intro" }],
    [
      { _template: "intro", title: "  " },
      { _template: "text", body: "\n " },
    ],
    [
      {
        _template: "text",
        body: {
          type: "root",
          children: [{ type: "p", children: [{ text: "  " }] }],
        },
      },
    ],
  ]) {
    const r = load(blocks);
    assert.equal(r.status, 1, r.stdout);
    assert.match(r.stderr, /meaningful|visible/i);
  }
  for (const block of [
    { _template: "intro", title: "Studio" },
    { _template: "text", body: "Testo" },
    {
      _template: "text",
      body: {
        type: "root",
        children: [{ type: "p", children: [{ text: "Visible", bold: true }] }],
      },
    },
    {
      _template: "text",
      body: {
        type: "root",
        children: [{ type: "img", url: "/images/logo.png" }],
      },
    },
    { _template: "cards", items: [{ title: "Servizio" }] },
    { _template: "contacts", visibleFields: ["email"] },
  ]) {
    const r = load([block]);
    assert.equal(r.status, 0, r.stderr);
  }
});
test(
  "F1 browser computed headings honor serif while body honors system",
  { skip: !process.env.ORCA_FONT_PROBE_PAGE },
  () => {
    const expression = `(()=>{const saved=document.body.getAttribute('style');document.body.style.setProperty('--editorial-headingFont','Georgia, serif');document.body.style.setProperty('--editorial-bodyFont','system-ui, sans-serif');const fonts={body:getComputedStyle(document.body).fontFamily,headings:['h1','h2','h3'].map(tag=>getComputedStyle(document.querySelector(tag)).fontFamily)};if(saved===null)document.body.removeAttribute('style');else document.body.setAttribute('style',saved);return JSON.stringify(fonts)})()`;
    const result = spawnSync(
      process.env.ORCA_CLI_COMMAND || "orca",
      [
        "eval",
        "--page",
        process.env.ORCA_FONT_PROBE_PAGE,
        "--expression",
        expression,
        "--json",
      ],
      { encoding: "utf8" },
    );
    assert.equal(result.status, 0, result.stderr);
    const envelope = JSON.parse(result.stdout);
    const fonts = JSON.parse(envelope.result.result);
    assert.match(fonts.body, /system-ui/);
    for (const heading of fonts.headings) assert.match(heading, /Georgia/);
  },
);
test("F6 unresolved action settings degrade to a link without href instead of breaking the block", () => {
  const blocks = [
    {
      _template: "cta",
      id: "consulenza",
      title: "Prenota una consulenza",
      body: "Testo di prova.",
      layout: "neutral",
      links: [
        { label: "Chiama ora", target: "phone" },
        { label: "Invia email", target: "email" },
        { label: "Indirizzo web" },
      ],
    },
  ];
  for (const settings of [
    site,
    { ...site, phone: "", email: "" },
    { ...site, phone: "n/d", email: "" },
  ]) {
    const html = render.blocks(blocks, settings);
    assert.match(html, /Prenota una consulenza/);
    assert.doesNotMatch(html, /href="(?:tel:|mailto:)"/);
  }
  const resolved = render.blocks(blocks, site);
  assert.match(resolved, /href="tel:/);
  assert.match(resolved, /href="mailto:/);
});
