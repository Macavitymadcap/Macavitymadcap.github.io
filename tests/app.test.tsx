import { expect, test } from "bun:test";
import { createApp } from "../src/app";
import { FileContentRepository } from "../src/content/posts";

const app = createApp({ contentRepository: new FileContentRepository() });

test("renders the home page from createApp", async () => {
  const response = await app.fetch(new Request("http://local.test/"));
  const html = await response.text();

  expect(response.status).toBe(200);
  expect(html).toContain("Dank Blog");
  expect(html).toContain("Why I Built Hyper-Dank");
  expect(html).toContain('list="blog-tag-suggestions"');
  expect(html).toContain('<option value="hyper-dank"');
});

test("renders the archive", async () => {
  const response = await app.fetch(new Request("http://local.test/posts"));
  const html = await response.text();

  expect(response.status).toBe(200);
  expect(html).toContain("Everything published so far");
});

test("filters the archive with search", async () => {
  const response = await app.fetch(new Request("http://local.test/posts?search=Codex"));
  const html = await response.text();

  expect(response.status).toBe(200);
  expect(html).toContain('Posts matching &quot;Codex&quot;.');
  expect(html).toContain('value="Codex"');
  expect(html).toContain("Why I Built Hyper-Dank");
});

test("renders the first post page", async () => {
  const response = await app.fetch(new Request("http://local.test/posts/why-i-built-hyper-dank"));
  const html = await response.text();

  expect(response.status).toBe(200);
  expect(html).toContain("HTML asks. The server answers. The page changes.");
  expect(html).toContain("Blog navigation");
  expect(html).toContain("blog-post-submenu");
  expect(html).toContain("23 May 2026");
  expect(html).toContain("/assets/hyper-dank-stacked-logo.svg");
  expect(html).toContain("Built with Hyper-Dank.");
  expect(html).toContain("https://macavitymadcap.github.io/hyper-dank/");
  expect(html).toContain("https://www.npmjs.com/package/@macavitymadcap/hyper-dank-ui");
  expect(html).toContain("https://www.npmjs.com/package/@macavitymadcap/hyper-dank-transport");
  expect(html).toContain("https://www.npmjs.com/package/@macavitymadcap/hyper-dank-automation");
  expect(html).toContain('href="#fn-1"');
  expect(html).toContain('href="#fnref-1"');
});

test("serves public image assets locally", async () => {
  const response = await app.fetch(
    new Request("http://local.test/assets/hyper-dank-stacked-logo.svg"),
  );
  const svg = await response.text();

  expect(response.status).toBe(200);
  expect(response.headers.get("content-type")).toContain("image/svg+xml");
  expect(svg).toContain("Hyper Dank Stacked Logo");
});

test("renders the about page", async () => {
  const response = await app.fetch(new Request("http://local.test/about"));
  const html = await response.text();

  expect(response.status).toBe(200);
  expect(html).toContain("What&#39;s it all about?");
  expect(html).toContain("software consultant");
  expect(html).toContain("Tent Erection Technician");
  expect(html).toContain("over a decade");
  expect(html).toContain("maintainer of");
  expect(html).toContain("https://github.com/Macavitymadcap/hyper-dank");
  expect(html).toContain("https://macavitymadcap.github.io/hyper-dank/");
  expect(html).toContain("https://www.npmjs.com/package/@macavitymadcap/hyper-dank-ui");
  expect(html).toContain("<html");
});

test("renders the accessibility statement", async () => {
  const response = await app.fetch(new Request("http://local.test/accessibility"));
  const html = await response.text();

  expect(response.status).toBe(200);
  expect(html).toContain("Accessibility Statement");
  expect(html).toContain("Last reviewed: 23 May 2026");
  expect(html).toContain("the blog repository");
});

test("returns a 404 page for missing posts", async () => {
  const response = await app.fetch(new Request("http://local.test/posts/not-here"));
  const html = await response.text();

  expect(response.status).toBe(404);
  expect(html).toContain("Not found");
  expect(html).toContain("blog-post-submenu");
});
