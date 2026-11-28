import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

const contentModule = new URL("../src/lib/content.ts", import.meta.url).href;

function fixture(t) {
  const root = mkdtempSync(path.join(tmpdir(), "blog-content-test-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  return root;
}

function query(root, expression) {
  return spawnSync(process.execPath, [
    "--experimental-strip-types",
    "--input-type=module",
    "--eval",
    `import * as content from ${JSON.stringify(contentModule)};
     const { getBlogPosts, getBlogSlugs, getBlogStaticParams } = content;
     process.stdout.write(JSON.stringify(await (${expression})));`
  ], { cwd: root, encoding: "utf8" });
}

test("a missing or empty posts directory returns empty posts and slugs", (t) => {
  for (const createDirectory of [false, true]) {
    const root = fixture(t);
    if (createDirectory) {
      mkdirSync(path.join(root, "content", "posts"), { recursive: true });
    }
    const result = query(root, "Promise.all([getBlogPosts(), getBlogSlugs()])");
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(JSON.parse(result.stdout), [[], []]);
  }
});

test("an empty blog provides a not-found export parameter without creating an article", (t) => {
  const root = fixture(t);
  const result = query(root, "getBlogStaticParams()");
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout), [{ slug: "__empty_blog__" }]);
  const posts = query(root, "getBlogPosts()");
  assert.equal(posts.status, 0, posts.stderr);
  assert.deepEqual(JSON.parse(posts.stdout), []);
});

test("existing Markdown posts retain parsing, filtering and date ordering", (t) => {
  const root = fixture(t);
  const posts = path.join(root, "content", "posts");
  mkdirSync(posts, { recursive: true });
  writeFileSync(path.join(posts, "older.md"), '---\ntitle: Older\ndate: 2025-01-01\ntags:\n  - solar\n---\nOlder body\n');
  writeFileSync(path.join(posts, "newer.md"), '---\ntitle: Newer\ndate: 2025-02-01\ntags:\n  - energy\n---\nNewer body\n');
  writeFileSync(path.join(posts, "ignored.txt"), "Not a post");
  mkdirSync(path.join(posts, "directory.md"));

  const result = query(root, "Promise.all([getBlogPosts(), getBlogSlugs(), getBlogStaticParams()])");
  assert.equal(result.status, 0, result.stderr);
  const [items, slugs, params] = JSON.parse(result.stdout);
  assert.deepEqual(items.map(({ slug, title, date, tags, body }) => ({ slug, title, date, tags, body })), [
    { slug: "newer", title: "Newer", date: "2025-02-01", tags: ["energy"], body: "Newer body" },
    { slug: "older", title: "Older", date: "2025-01-01", tags: ["solar"], body: "Older body" }
  ]);
  assert.deepEqual(slugs.sort(), ["newer", "older"]);
  assert.deepEqual(params, [{ slug: "newer" }, { slug: "older" }]);
});

test("invalid posts paths are not silently treated as an empty blog", (t) => {
  const root = fixture(t);
  mkdirSync(path.join(root, "content"));
  writeFileSync(path.join(root, "content", "posts"), "Not a directory");
  for (const expression of ["getBlogPosts()", "getBlogSlugs()"]) {
    const result = query(root, expression);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /ENOTDIR/);
  }
});

 test("missing and invalid homepage fail fast", (t) => {
 const root = fixture(t);
 assert.equal(query(root, "content.getHomepageContent()").status, 1);
 mkdirSync(path.join(root, "content/homepage"), { recursive: true });
 for (const value of ["{", "{}", JSON.stringify({hero:{title:""}})]) {
 writeFileSync(path.join(root, "content/homepage/home.json"), value);
 assert.equal(query(root, "content.getHomepageContent()").status, 1);
 }
 });
