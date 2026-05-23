import { Hono } from "hono";
import { serveStatic } from "hono/bun";
import { routeParam } from "@macavitymadcap/hyper-dank-transport";
import {
  AccessibilityPage,
  AboutPage,
  HomePage,
  NotFoundPage,
  PostPage,
  PostsPage,
} from "./components/Site";
import type { BlogPost, ContentRepository } from "./content/posts";
import { escapedPathSegment } from "./components/Site";

export interface AppDependencies {
  contentRepository: ContentRepository;
}

export function createApp({ contentRepository }: AppDependencies) {
  const app = new Hono();

  app.get("/healthz", (context) => context.json({ ok: true }));
  app.use("/htmx-2.0.4.min.js", serveStatic({ path: "./public/htmx-2.0.4.min.js" }));
  app.use("/site.js", serveStatic({ path: "./public/site.js" }));
  app.use("/assets/*", serveStatic({ root: "./public" }));

  app.get("/", async (context) => {
    const posts = await contentRepository.listPosts();
    return context.html(<HomePage posts={posts} />);
  });

  app.get("/posts", async (context) => {
    const posts = await contentRepository.listPosts();
    const tag = context.req.query("tag");
    const search = context.req.query("search");
    return context.html(<PostsPage posts={posts} tag={tag} search={search} />);
  });

  app.get("/about", async (context) => {
    const posts = await contentRepository.listPosts();
    return context.html(<AboutPage posts={posts} />);
  });

  app.get("/accessibility", async (context) => {
    const posts = await contentRepository.listPosts();
    return context.html(<AccessibilityPage posts={posts} />);
  });

  app.get("/posts/:slug", async (context) => {
    const slug = escapedPathSegment(routeParam(context, "slug"));
    const posts = await contentRepository.listPosts();
    const index = posts.findIndex((post) => post.metadata.slug === slug);
    const post = posts[index];

    if (!post) {
      context.status(404);
      return context.html(<NotFoundPage posts={posts} />);
    }

    return context.html(
      <PostPage
        post={post}
        posts={posts}
        previous={posts[index + 1]}
        next={posts[index - 1]}
      />,
    );
  });

  app.notFound(async (context) => {
    const posts = await contentRepository.listPosts();
    return context.html(<NotFoundPage posts={posts} />, 404);
  });

  return app;
}

export function staticRoutesFor(posts: BlogPost[]) {
  return [
    { path: "/", outputPath: "index.html" },
    { path: "/accessibility", outputPath: "accessibility/index.html" },
    { path: "/about", outputPath: "about/index.html" },
    { path: "/posts", outputPath: "posts/index.html" },
    ...posts.map((post) => ({
      path: post.url,
      outputPath: `posts/${post.metadata.slug}/index.html`,
    })),
  ];
}
