// @ts-expect-error Node type-stripping tests require explicit TypeScript extensions.
import { getSiteSettings } from "./editorial/loaders.ts";
// @ts-expect-error Node type-stripping tests require explicit TypeScript extensions.
import { validatePage, hasMeaningfulBlocks } from "./editorial/model.ts";
import matter from "gray-matter";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import type {
  BlogPost,
  HomepageContent,
  RichTextRoot,
} from "@/lib/content-types";

const contentDirectory = path.join(process.cwd(), "content");
const homepagePath = path.join(contentDirectory, "homepage", "home.json");
const postsDirectory = path.join(contentDirectory, "posts");

const richTextFields = new Set(["description", "body"]);

export async function getHomepageContent(): Promise<HomepageContent> {
  const rawContent = await readFile(homepagePath, "utf8");
  const parsed = JSON.parse(rawContent) as HomepageContent;
  validatePage(parsed as unknown as import("./editorial/model").EditorialPage);
  if (!Array.isArray(parsed.blocks) || !parsed.blocks.length)
    throw new Error("Homepage requires content blocks");
  const site = await getSiteSettings();
  if (
    !hasMeaningfulBlocks(
      parsed.blocks as import("./editorial/model").Block[],
      site,
    )
  )
    throw new Error("Homepage requires meaningful visible content");

  return {
    ...parsed,
    contatti: {
      ...parsed.contatti,
      ...site,
      title: parsed.contatti?.title ?? "Contatti",
      description: parsed.contatti?.description ?? "",
    },
    hero: parsed.hero
      ? {
          ...parsed.hero,
          description: normalizeRichText(parsed.hero.description),
        }
      : undefined,
    chiSono: parsed.chiSono
      ? {
          ...parsed.chiSono,
          description: normalizeRichText(parsed.chiSono.description),
        }
      : undefined,
    servizi: parsed.servizi
      ? {
          ...parsed.servizi,
          description: normalizeRichText(parsed.servizi.description),
        }
      : undefined,
  };
}

export async function getBlogPosts(): Promise<BlogPost[]> {
  const slugs = await getBlogSlugs();

  const posts = await Promise.all(slugs.map((slug) => getBlogPostBySlug(slug)));

  return posts.sort((a, b) => {
    const dateA = a.date ? new Date(a.date).getTime() : 0;
    const dateB = b.date ? new Date(b.date).getTime() : 0;
    return dateB - dateA;
  });
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPost> {
  const filePath = path.join(postsDirectory, `${slug}.md`);
  const rawContent = await readFile(filePath, "utf8");
  const { data: frontmatter, content: body } = matter(rawContent);
  if (frontmatter.date instanceof Date)
    frontmatter.date = frontmatter.date.toISOString().slice(0, 10);

  return {
    slug,
    title: readString(frontmatter.title, slug),
    tags: readStringArray(frontmatter.tags),
    date: readOptionalString(frontmatter.date),
    excerpt: readOptionalString(frontmatter.excerpt),
    coverImage: readOptionalString(frontmatter.coverImage),
    body: body.trim(),
  };
}

export async function getBlogSlugs(): Promise<string[]> {
  const entries = await readdir(postsDirectory, { withFileTypes: true }).catch(
    (error: NodeJS.ErrnoException) => {
      if (error.code === "ENOENT") {
        return [];
      }
      throw error;
    },
  );
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
    .map((entry) => entry.name.replace(/\.md$/, ""));
}

export async function getBlogStaticParams(): Promise<Array<{ slug: string }>> {
  const slugs = await getBlogSlugs();
  // Next.js 15 static export rejects an empty parameter list. This missing slug
  // reaches the page's existing notFound() path without inventing an article.
  return (slugs.length > 0 ? slugs : ["__empty_blog__"]).map((slug) => ({
    slug,
  }));
}

function normalizeRichText(value: unknown): RichTextRoot | undefined {
  if (typeof value !== "string") {
    return isRichTextRoot(value) ? value : undefined;
  }

  const paragraphs = value
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  if (paragraphs.length === 0) {
    return undefined;
  }

  return {
    type: "root",
    children: paragraphs.map((paragraph) => ({
      type: "p",
      children: [{ type: "text", text: paragraph }],
    })),
  } satisfies RichTextRoot;
}

function isRichTextRoot(value: unknown): value is RichTextRoot {
  return (
    typeof value === "object" &&
    value !== null &&
    "type" in value &&
    value.type === "root" &&
    "children" in value &&
    Array.isArray(value.children)
  );
}

type FrontmatterValue = string | string[];
function readString(
  value: FrontmatterValue | undefined,
  fallback: string,
): string {
  return typeof value === "string" && value.trim() ? value : fallback;
}
function readOptionalString(
  value: FrontmatterValue | undefined,
): string | undefined {
  return typeof value === "string" && value.trim() ? value : undefined;
}
function readStringArray(value: FrontmatterValue | undefined): string[] {
  return Array.isArray(value) ? value : [];
}
