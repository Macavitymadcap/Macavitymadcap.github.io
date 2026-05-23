import { existsSync } from "node:fs";
import { expect, test } from "bun:test";

test("static export creates expected artefacts", async () => {
  const proc = Bun.spawn(["bun", "run", "export"], {
    stderr: "inherit",
    stdout: "inherit",
  });
  const status = await proc.exited;
  expect(status).toBe(0);

  expect(existsSync("dist/index.html")).toBe(true);
  expect(existsSync("dist/accessibility/index.html")).toBe(true);
  expect(existsSync("dist/about/index.html")).toBe(true);
  expect(existsSync("dist/posts/index.html")).toBe(true);
  expect(existsSync("dist/posts/why-i-built-hyper-dank/index.html")).toBe(true);
  expect(existsSync("dist/assets/hyper-dank-stacked-logo.svg")).toBe(true);
  expect(existsSync("dist/htmx-2.0.4.min.js")).toBe(true);
  expect(existsSync("dist/site.js")).toBe(true);
});
