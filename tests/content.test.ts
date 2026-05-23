import { mkdtemp, writeFile } from "node:fs/promises";
import path from "node:path";
import { tmpdir } from "node:os";
import { expect, test } from "bun:test";
import {
  FileContentRepository,
  formatPostDate,
  parsePostFrontMatter,
  renderPostMarkdown,
  safePostHtml,
  validatePostFrontMatter,
} from "../src/content/posts";

test("parses post frontmatter with list tags", () => {
  const parsed = parsePostFrontMatter(`---
title: "Hello"
slug: "hello"
publishedAt: "2026-05-23"
summary: "Short"
tags:
  - hyper-dank
  - codex
draft: false
---

# Hello`);

  expect(parsed.frontMatter.tags).toEqual(["hyper-dank", "codex"]);
});

test("validates required post metadata", () => {
  expect(validatePostFrontMatter({ title: "Missing most things" }, "example.md")).toEqual([
    "example.md: missing slug",
    "example.md: missing publishedAt",
    "example.md: missing summary",
    "example.md: tags must contain at least one tag",
  ]);
});

test("repository filters drafts and sorts newest first", async () => {
  const postsDir = await mkdtemp(path.join(tmpdir(), "dank-blog-"));
  await writeFile(
    path.join(postsDir, "old.md"),
    postMarkdown({ slug: "old", publishedAt: "2026-01-01", draft: false }),
  );
  await writeFile(
    path.join(postsDir, "new.md"),
    postMarkdown({ slug: "new", publishedAt: "2026-05-23", draft: false }),
  );
  await writeFile(
    path.join(postsDir, "draft.md"),
    postMarkdown({ slug: "draft", publishedAt: "2026-05-24", draft: true }),
  );

  const posts = await new FileContentRepository({ postsDir }).listPosts();
  expect(posts.map((post) => post.metadata.slug)).toEqual(["new", "old"]);
});

test("formats published dates in British English", () => {
  expect(formatPostDate("2026-05-23")).toBe("23 May 2026");
});

test("renders footnotes with reference links and backlinks", () => {
  const html = renderPostMarkdown(`A sentence with *emphasis* and a note.[^1]

## Notes

[^1]: A note with [*a link*](https://example.com).`);

  expect(html).toContain("<em>emphasis</em>");
  expect(html).toContain("<em>a link</em>");
  expect(html).toContain('id="fnref-1"');
  expect(html).toContain('href="#fn-1"');
  expect(html).toContain('id="fn-1"');
  expect(html).toContain('href="#fnref-1"');
  expect(html).toContain(">Back</a>");
  expect(html).not.toContain('<h2 id="notes">Notes</h2>');
});

test("escapes raw HTML and neutralises unsafe Markdown links", () => {
  const html = safePostHtml(
    renderPostMarkdown(`Hello <script>alert("xss")</script>

[Bad link](javascript:alert("xss"))

<img src=x onerror=alert("xss")>`),
  );

  expect(html).not.toContain("<script>");
  expect(html).not.toContain("<img");
  expect(html).not.toContain('href="javascript:');
  expect(html).toContain("&amp;lt;script&amp;gt;");
  expect(html).toContain('href="#"');
});

function postMarkdown({
  draft,
  publishedAt,
  slug,
}: {
  draft: boolean;
  publishedAt: string;
  slug: string;
}) {
  return `---
title: "${slug}"
slug: "${slug}"
publishedAt: "${publishedAt}"
summary: "Summary"
tags:
  - test
draft: ${draft}
---

# ${slug}
`;
}
