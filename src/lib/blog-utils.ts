import { z } from "zod";
import { slugify } from "./utils";

const SAFE_TAGS = new Set([
  "h1",
  "h2",
  "h3",
  "h4",
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "blockquote",
  "ul",
  "ol",
  "li",
  "a",
  "img",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
  "hr",
  "code",
  "pre",
  "div",
  "span",
]);

const STRIP_CONTENT_TAGS = ["script", "style", "iframe", "object", "embed", "form", "input", "textarea", "select", "svg", "math"];

function isSafeUrl(rawUrl: string, allowDataImage = false): boolean {
  const val = rawUrl.trim();
  if (!val) return false;
  if (val.startsWith("/") || val.startsWith("#")) return true;
  const lower = val.replace(/[\u0000-\u0020]+/g, "").toLowerCase();
  if (lower.startsWith("http://") || lower.startsWith("https://")) return true;
  if (lower.startsWith("mailto:") || lower.startsWith("tel:")) return true;
  if (allowDataImage && /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(lower)) return true;
  return false;
}

function escapeAttr(val: string): string {
  return val
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * Sanitizes rich-text HTML authored in Admin Panel for safe public rendering.
 * Removes scripts, iframes, inline event handlers, javascript:/data: payloads,
 * and limits tags & attributes to a clean editorial allowlist.
 */
export function sanitizeBlogHtml(dirtyHtml: string): string {
  if (!dirtyHtml || typeof dirtyHtml !== "string") return "";

  let html = dirtyHtml;
  // Remove dangerous tags and their full contents
  for (const tag of STRIP_CONTENT_TAGS) {
    const rePair = new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}>`, "gi");
    const reSelf = new RegExp(`<${tag}\\b[^>]*\\/?>`, "gi");
    html = html.replace(rePair, "").replace(reSelf, "");
  }

  // Strip HTML comments
  html = html.replace(/<!--[\s\S]*?-->/g, "");

  // Process remaining tags through strict allowlist
  html = html.replace(/<\/?([a-zA-Z0-9-]+)([^>]*)>/g, (full, rawTag, rawAttrs) => {
    const tag = String(rawTag).toLowerCase();
    if (!SAFE_TAGS.has(tag)) return "";
    if (full.startsWith("</")) {
      return tag === "br" || tag === "hr" || tag === "img" ? "" : `</${tag}>`;
    }

    const attrOut: string[] = [];
    const attrRegex = /([a-zA-Z0-9:-]+)\s*(?:=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
    let match: RegExpExecArray | null;
    while ((match = attrRegex.exec(rawAttrs || "")) !== null) {
      const rawName = match[1];
      if (!rawName) continue;
      const name = rawName.toLowerCase();
      const value = match[2] ?? match[3] ?? match[4] ?? "";
      if (name.startsWith("on") || name === "style" || name === "srcdoc") continue;

      if (tag === "a") {
        if (name === "href" && isSafeUrl(value, false)) {
          attrOut.push(`href="${escapeAttr(value.trim())}"`);
          if (/^https?:\/\//i.test(value.trim())) {
            attrOut.push('target="_blank"');
            attrOut.push('rel="noopener noreferrer"');
          }
        } else if (name === "title") {
          attrOut.push(`title="${escapeAttr(value)}"`);
        }
      } else if (tag === "img") {
        if (name === "src" && isSafeUrl(value, true)) {
          attrOut.push(`src="${escapeAttr(value.trim())}"`);
        } else if (name === "alt") {
          attrOut.push(`alt="${escapeAttr(value)}"`);
        } else if (name === "title") {
          attrOut.push(`title="${escapeAttr(value)}"`);
        }
      } else if ((tag === "h1" || tag === "h2" || tag === "h3" || tag === "h4") && name === "id") {
        const cleanId = value.replace(/[^a-zA-Z0-9_-]/g, "");
        if (cleanId) attrOut.push(`id="${cleanId}"`);
      } else if ((tag === "th" || tag === "td") && (name === "colspan" || name === "rowspan")) {
        const num = Number(value);
        if (Number.isInteger(num) && num >= 1 && num <= 10) {
          attrOut.push(`${name}="${num}"`);
        }
      }
    }

    if (tag === "img") {
      attrOut.push('loading="lazy"');
      return `<img ${attrOut.join(" ")} />`;
    }
    if (tag === "br" || tag === "hr") return `<${tag} />`;
    return attrOut.length > 0 ? `<${tag} ${attrOut.join(" ")}>` : `<${tag}>`;
  });

  return html.trim();
}

export interface BlogTocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

/**
 * Injects stable anchor IDs into h2/h3 headings and returns both processed HTML and Table of Contents items.
 */
export function buildTocAndContentHtml(sanitizedHtml: string): {
  html: string;
  toc: BlogTocItem[];
} {
  const toc: BlogTocItem[] = [];
  const usedIds = new Map<string, number>();

  const html = sanitizedHtml.replace(
    /<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi,
    (_match, levelStr: string, attrs: string, inner: string) => {
      const level = Number(levelStr) as 2 | 3;
      const plainText = inner.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
      if (!plainText) return `<h${level}${attrs}>${inner}</h${level}>`;

      const existingIdMatch = attrs.match(/\bid="([^"]+)"/i);
      const baseId =
        existingIdMatch?.[1] || slugify(plainText).slice(0, 64) || `section-${toc.length + 1}`;
      const count = usedIds.get(baseId) || 0;
      usedIds.set(baseId, count + 1);
      const finalId = count > 0 ? `${baseId}-${count + 1}` : baseId;

      toc.push({ id: finalId, text: plainText, level });
      const cleanAttrs = attrs.replace(/\s*\bid="[^"]*"/gi, "");
      return `<h${level} id="${finalId}"${cleanAttrs}>${inner}</h${level}>`;
    }
  );

  return { html, toc };
}

export function estimateReadingTimeMinutes(htmlOrText: string): number {
  const plain = (htmlOrText || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  if (!plain) return 1;
  const words = plain.split(" ").filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 180));
}

export const blogCategoryInputSchema = z.object({
  name: z.object({
    en: z.string().trim().min(2, "English category name is required").max(80),
    bn: z.string().trim().max(100).optional().default(""),
  }),
  slug: z.string().trim().max(100).optional().default(""),
  description: z
    .object({
      en: z.string().trim().max(400).optional().default(""),
      bn: z.string().trim().max(400).optional().default(""),
    })
    .optional()
    .default({ en: "", bn: "" }),
  displayOrder: z.coerce.number().int().min(0).max(9999).optional().default(0),
  isActive: z.boolean().optional().default(true),
});

export const blogInputSchema = z.object({
  title: z.object({
    en: z.string().trim().min(3, "English blog title is required").max(220),
    bn: z.string().trim().max(260).optional().default(""),
  }),
  slug: z.string().trim().max(220).optional().default(""),
  categorySlug: z.string().trim().min(1, "Blog category is required").max(100),
  featuredImage: z.string().trim().max(500).optional().default("/images/demo/hero-tours.webp"),
  imageAlt: z
    .object({
      en: z.string().trim().max(240).optional().default(""),
      bn: z.string().trim().max(240).optional().default(""),
    })
    .optional()
    .default({ en: "", bn: "" }),
  shortDescription: z
    .object({
      en: z.string().trim().max(600).optional().default(""),
      bn: z.string().trim().max(700).optional().default(""),
    })
    .optional()
    .default({ en: "", bn: "" }),
  contentHtml: z
    .object({
      en: z.string().max(120000).optional().default(""),
      bn: z.string().max(120000).optional().default(""),
    })
    .optional()
    .default({ en: "", bn: "" }),
  authorName: z.string().trim().max(120).optional().default("Shukran & SEPARA Editorial Team"),
  tags: z.array(z.string().trim().max(50)).max(25).optional().default([]),
  publishedAt: z.string().optional(),
  isFeatured: z.boolean().optional().default(false),
  status: z.enum(["draft", "published"]).optional().default("draft"),
  seoMetaTitle: z
    .object({
      en: z.string().trim().max(180).optional().default(""),
      bn: z.string().trim().max(220).optional().default(""),
    })
    .optional()
    .default({ en: "", bn: "" }),
  seoMetaDescription: z
    .object({
      en: z.string().trim().max(360).optional().default(""),
      bn: z.string().trim().max(420).optional().default(""),
    })
    .optional()
    .default({ en: "", bn: "" }),
  ogImage: z.string().trim().max(500).optional().default(""),
});
