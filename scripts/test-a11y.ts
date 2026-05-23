import { runPa11yTargets, startBunServer, waitForHttp } from "@macavitymadcap/hyper-dank-automation";
import { createApp } from "../src/app";
import { FileContentRepository } from "../src/content/posts";

const app = createApp({ contentRepository: new FileContentRepository() });
const server = startBunServer({ fetch: app.fetch });

try {
  await waitForHttp(`${server.url}/healthz`);
  await runPa11yTargets(
    [
      { name: "Home", url: `${server.url}/` },
      { name: "Posts", url: `${server.url}/posts` },
      { name: "About", url: `${server.url}/about` },
      { name: "Accessibility", url: `${server.url}/accessibility` },
      { name: "First post", url: `${server.url}/posts/why-i-built-hyper-dank` },
    ],
  );
} finally {
  server.server.stop(true);
}
