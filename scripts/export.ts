import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { smokeStaticSite } from "@macavitymadcap/hyper-dank-automation";
import { createApp, staticRoutesFor } from "../src/app";
import { FileContentRepository } from "../src/content/posts";

const destinationDir = path.join(process.cwd(), "dist");
const contentRepository = new FileContentRepository();
const app = createApp({ contentRepository });
const posts = await contentRepository.listPosts();

await rm(destinationDir, { force: true, recursive: true });
await mkdir(destinationDir, { recursive: true });

for (const route of staticRoutesFor(posts)) {
  const response = await app.fetch(new Request(`http://static.local${route.path}`));
  if (!response.ok) throw new Error(`Failed to export ${route.path}: ${response.status}`);

  const outputPath = path.join(destinationDir, route.outputPath);
  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(outputPath, await response.text());
}

await cp("public", destinationDir, { recursive: true });

await smokeStaticSite({
  root: destinationDir,
  routes: staticRoutesFor(posts).map((route) => ({ path: route.outputPath })),
});

console.log(`Exported ${staticRoutesFor(posts).length} routes to dist/`);
