import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import {
  escapeAttribute,
  parseFrontMatter,
  renderMarkdown,
} from "@macavitymadcap/hyper-dank-automation/content";

export interface PostMetadata {
  title: string;
  slug: string;
  publishedAt: string;
  summary: string;
  tags: string[];
  draft: boolean;
  heroImage?: string;
}

export interface BlogPost {
  body: string;
  html: string;
  metadata: PostMetadata;
  sourcePath: string;
  url: string;
}

export interface ContentRepository {
  getPost(slug: string, options?: { includeDrafts?: boolean }): Promise<BlogPost | null>;
  listPosts(options?: { includeDrafts?: boolean }): Promise<BlogPost[]>;
  validate(): Promise<string[]>;
}

export interface FileContentRepositoryOptions {
  postsDir?: string;
}

export class FileContentRepository implements ContentRepository {
  constructor(private readonly options: FileContentRepositoryOptions = {}) {}

  async getPost(slug: string, options: { includeDrafts?: boolean } = {}) {
    const posts = await this.listPosts(options);
    return posts.find((post) => post.metadata.slug === slug) ?? null;
  }

  async listPosts(options: { includeDrafts?: boolean } = {}) {
    const parsed = await this.readAllPosts();
    const errors = validationErrors(parsed);
    if (errors.length > 0) throw new Error(errors.join("\n"));

    return parsed
      .map(({ body, frontMatter, sourcePath }) => {
        const metadata = metadataFromFrontMatter(frontMatter);
        return {
          body,
          html: renderPostMarkdown(body),
          metadata,
          sourcePath,
          url: `/posts/${metadata.slug}`,
        };
      })
      .filter((post) => options.includeDrafts || !post.metadata.draft)
      .sort((a, b) => b.metadata.publishedAt.localeCompare(a.metadata.publishedAt));
  }

  async validate() {
    return validationErrors(await this.readAllPosts());
  }

  private async readAllPosts() {
    const postsDir = this.options.postsDir ?? path.join(process.cwd(), "content", "posts");
    const entries = await readdir(postsDir, { withFileTypes: true });

    return Promise.all(
      entries
        .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
        .map(async (entry) => {
          const sourcePath = path.join(postsDir, entry.name);
          const parsed = parsePostFrontMatter(await readFile(sourcePath, "utf8"));
          return { ...parsed, sourcePath };
        }),
    );
  }
}

export function formatPostDate(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00.000Z`));
}

export function metadataFromFrontMatter(frontMatter: Record<string, unknown>): PostMetadata {
  const draftValue = frontMatter.draft;
  const heroImage = stringValue(frontMatter.heroImage);

  return {
    title: stringValue(frontMatter.title),
    slug: stringValue(frontMatter.slug),
    publishedAt: stringValue(frontMatter.publishedAt),
    summary: stringValue(frontMatter.summary),
    tags: tagsValue(frontMatter.tags),
    draft: draftValue === true || draftValue === "true",
    ...(heroImage ? { heroImage } : {}),
  };
}

export function validatePostFrontMatter(
  frontMatter: Record<string, unknown>,
  sourcePath = "post",
) {
  const errors: string[] = [];
  const required = ["title", "slug", "publishedAt", "summary"] as const;

  for (const key of required) {
    if (!stringValue(frontMatter[key])) errors.push(`${sourcePath}: missing ${key}`);
  }

  const publishedAt = stringValue(frontMatter.publishedAt);
  if (publishedAt && !/^\d{4}-\d{2}-\d{2}$/.test(publishedAt)) {
    errors.push(`${sourcePath}: publishedAt must use YYYY-MM-DD`);
  }

  const tags = tagsValue(frontMatter.tags);
  if (tags.length === 0) errors.push(`${sourcePath}: tags must contain at least one tag`);

  const slug = stringValue(frontMatter.slug);
  if (slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    errors.push(`${sourcePath}: slug must be lowercase words separated by hyphens`);
  }

  return errors;
}

export function parsePostFrontMatter(content: string) {
  const { body } = parseFrontMatter(content);
  return { body: body.trim(), frontMatter: parseYamlishFrontMatter(content) };
}

export function tagHref(tag: string) {
  return `/posts?tag=${encodeURIComponent(tag)}`;
}

export function safePostHtml(html: string) {
  return html.replace(/<a href="([^"]*)"/g, (_match, href: string) => {
    if (!isSafeHref(href)) return '<a href="#"';
    if (/^https?:\/\//i.test(href)) return `<a rel="noreferrer" href="${href}"`;
    return `<a href="${href}"`;
  });
}

export { escapeAttribute };

export function renderPostMarkdown(markdown: string) {
  const { body, notes } = extractFootnotes(markdown);
  const withReferences = escapeRawHtml(body).replace(/\[\^([A-Za-z0-9_-]+)\]/g, (_match, label: string) => {
    const note = notes.get(label);
    if (!note) return `[^${label}]`;

    return `{{FOOTNOTE_REF_${label}}}`;
  });

  let renderedBody = renderEmphasisHtml(renderMarkdown(withReferences));
  for (const note of notes.values()) {
    renderedBody = renderedBody.replaceAll(
      `{{FOOTNOTE_REF_${note.label}}}`,
      `<sup id="fnref-${escapeAttribute(note.label)}" class="footnote-reference"><a href="#fn-${escapeAttribute(note.label)}" aria-label="Go to footnote ${note.number}">${note.number}</a></sup>`,
    );
  }
  if (notes.size === 0) return renderedBody;

  const renderedNotes = [...notes.values()]
    .map((note) => {
      const noteHtml = renderEmphasisHtml(unwrapParagraph(renderMarkdown(escapeRawHtml(note.text))));
      return `<li id="fn-${escapeAttribute(note.label)}">${noteHtml} <a class="footnote-backref" href="#fnref-${escapeAttribute(note.label)}" aria-label="Back to footnote ${note.number} reference">Back</a></li>`;
    })
    .join("");

  return `${renderedBody}
<section class="footnotes" aria-labelledby="footnotes-title">
<h2 id="footnotes-title">Footnotes</h2>
<ol>
${renderedNotes}
</ol>
</section>`;
}

function validationErrors(
  posts: Array<{ frontMatter: Record<string, unknown>; sourcePath: string }>,
) {
  const errors = posts.flatMap((post) =>
    validatePostFrontMatter(post.frontMatter, path.relative(process.cwd(), post.sourcePath)),
  );
  const seen = new Map<string, string>();

  for (const post of posts) {
    const slug = stringValue(post.frontMatter.slug);
    if (!slug) continue;
    const existing = seen.get(slug);
    if (existing) {
      errors.push(
        `${path.relative(process.cwd(), post.sourcePath)}: duplicate slug "${slug}" already used by ${existing}`,
      );
    } else {
      seen.set(slug, path.relative(process.cwd(), post.sourcePath));
    }
  }

  return errors;
}

function parseYamlishFrontMatter(content: string) {
  if (!content.startsWith("---\n")) return {};
  const end = content.indexOf("\n---\n", 4);
  if (end === -1) return {};

  const frontMatterText = content.slice(4, end);
  const parsed: Record<string, unknown> = {};
  let activeListKey: string | null = null;

  for (const line of frontMatterText.split("\n")) {
    const listItem = /^\s+-\s+(.+)$/.exec(line);
    if (activeListKey && listItem?.[1]) {
      const list = parsed[activeListKey];
      if (Array.isArray(list)) list.push(unquoteYamlString(listItem[1]));
      continue;
    }

    const match = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line);
    if (!match?.[1]) continue;

    const key = match[1];
    const value = match[2] ?? "";
    if (value.trim() === "") {
      parsed[key] = [];
      activeListKey = key;
    } else {
      parsed[key] = unquoteYamlString(value);
      activeListKey = null;
    }
  }

  if (typeof parsed.tags === "string") {
    parsed.tags = parsed.tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);
  }

  return parsed;
}

function unquoteYamlString(value: string) {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function stringValue(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function tagsValue(value: unknown) {
  if (Array.isArray(value)) {
    return value.filter((tag): tag is string => typeof tag === "string" && tag.trim() !== "");
  }
  if (typeof value === "string") {
    return value
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);
  }

  return [];
}

function extractFootnotes(markdown: string) {
  const notes = new Map<string, { label: string; number: number; text: string }>();
  const bodyLines: string[] = [];
  let activeLabel: string | null = null;

  for (const line of markdown.split("\n")) {
    const definition = /^\[\^([A-Za-z0-9_-]+)\]:\s*(.*)$/.exec(line);
    if (definition?.[1]) {
      removeTrailingNotesHeading(bodyLines);
      activeLabel = definition[1];
      notes.set(activeLabel, {
        label: activeLabel,
        number: notes.size + 1,
        text: definition[2]?.trim() ?? "",
      });
      continue;
    }

    if (activeLabel && (/^\s{2,}\S/.test(line) || line.trim() === "")) {
      const note = notes.get(activeLabel);
      if (note) note.text = `${note.text}\n${line.trim()}`.trim();
      continue;
    }

    activeLabel = null;
    bodyLines.push(line);
  }

  return { body: bodyLines.join("\n").trim(), notes };
}

function unwrapParagraph(html: string) {
  const trimmed = html.trim();
  const match = /^<p>([\s\S]*)<\/p>$/.exec(trimmed);
  return match?.[1] ?? trimmed;
}

function renderEmphasisHtml(html: string) {
  return html.replace(/\*([^*\n<][^*\n]*?)\*/g, "<em>$1</em>");
}

function escapeRawHtml(markdown: string) {
  return markdown.replace(/[<>]/g, (character) => character === "<" ? "&lt;" : "&gt;");
}

function isSafeHref(href: string) {
  return /^(https?:\/\/|\/|#)/i.test(href);
}

function removeTrailingNotesHeading(lines: string[]) {
  while (lines.at(-1)?.trim() === "") lines.pop();
  if (/^#{2,6}\s+Notes\s*$/i.test(lines.at(-1)?.trim() ?? "")) {
    lines.pop();
    while (lines.at(-1)?.trim() === "") lines.pop();
  }
}
