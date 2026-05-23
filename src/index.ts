import { createApp } from "./app";
import { FileContentRepository } from "./content/posts";

const app = createApp({
  contentRepository: new FileContentRepository(),
});

const server = Bun.serve({
  fetch: app.fetch,
  hostname: Bun.env.HOST ?? "127.0.0.1",
  port: Number(Bun.env.PORT ?? 3000),
});

console.log(`Dank Blog listening on ${server.url}`);
