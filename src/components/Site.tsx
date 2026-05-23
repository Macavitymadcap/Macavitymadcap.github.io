import { raw } from "hono/html";
import {
  Card,
  Chip,
  EmptyState,
  FormField,
  PageHeader,
  Panel,
  Prose,
  Switch,
} from "@macavitymadcap/hyper-dank-ui";
import { escapeAttribute, formatPostDate, safePostHtml, tagHref, type BlogPost } from "../content/posts";
import appStyles from "../styles/app.css" with { type: "text" };
import hyperDankStyles from "@macavitymadcap/hyper-dank-ui/styles.css" with { type: "text" };

interface LayoutProps {
  children: unknown;
  currentPath?: "about" | "accessibility" | "home" | "posts";
  currentPostSlug?: string;
  description?: string;
  navPosts?: BlogPost[];
  searchValue?: string;
  title?: string;
}

export const Layout = ({
  children,
  currentPath = "home",
  currentPostSlug,
  description = "A personal blog by Dan K about software, games, food, travel, tabletop stories, and whatever is currently on his mind.",
  navPosts = [],
  searchValue,
  title = "Dank Blog",
}: LayoutProps) => {
  const pageTitle = title === "Dank Blog" ? title : `${title} | Dank Blog`;

  return (
    <html lang="en-GB">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="description" content={description} />
        <title>{pageTitle}</title>
        <script>{raw(themeBootstrapScript)}</script>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,1,0&display=swap"
        />
        <script src="/htmx-2.0.4.min.js"></script>
        <script src="/site.js" defer></script>
        <style>{raw(hyperDankStyles)}</style>
        <style>{raw(appStyles)}</style>
      </head>
      <body>
        <SiteHeader />
        <main id="main-content" className="site-main">
          <div className="docs-layout">
            <BlogSideNav
              currentPath={currentPath}
              currentPostSlug={currentPostSlug}
              posts={navPosts}
              searchValue={searchValue}
            />
            <div className="docs-page">{children}</div>
          </div>
        </main>
        <SiteFooter />
      </body>
    </html>
  );
};

export const SiteHeader = () => (
  <header className="site-header">
    <nav className="site-nav" aria-label="Primary">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <a className="brand" href="/" aria-label="Dank Blog home">
        <span className="brand-mark" aria-hidden="true"></span>
        <span>
          <span className="brand-title">Dank Blog</span>
          <span className="brand-strapline">A Blog by Dan K</span>
        </span>
      </a>
      <div className="site-actions">
        <Switch id="theme-toggle" label="Colour mode" dataThemeToggle variant="compact" />
      </div>
    </nav>
  </header>
);

export const SiteFooter = () => (
  <footer className="site-footer">
    <div className="footer-layout">
      <div className="footer-spacer" aria-hidden="true"></div>
      <div className="footer-content">
        <nav aria-label="Footer">
          <a href="/">Home</a>
          <a href="/posts">Posts</a>
          <a href="/about">About</a>
          <a href="/accessibility">Accessibility</a>
          <a href="https://github.com/Macavitymadcap" target="_blank" rel="noreferrer">
            GitHub
          </a>
          <a href="https://github.com/Macavitymadcap/hyper-dank" target="_blank" rel="noreferrer">
            Hyper-Dank
          </a>
          <a href="https://macavitymadcap.github.io/hyper-dank/" target="_blank" rel="noreferrer">
            Hyper-Dank Docs
          </a>
          <a href="https://www.npmjs.com/package/@macavitymadcap/hyper-dank-ui" target="_blank" rel="noreferrer">
            npm
          </a>
        </nav>
        <p>Built with Hyper-Dank, HTMX, Bun and Hono, with a fondness for keeping web apps comprehensible.</p>
      </div>
    </div>
  </footer>
);

const BlogSideNav = ({
  currentPath,
  currentPostSlug,
  posts,
  searchValue,
}: {
  currentPath: "about" | "accessibility" | "home" | "posts";
  currentPostSlug?: string;
  posts: BlogPost[];
  searchValue?: string;
}) => {
  const tags = uniqueTags(posts);
  const navPosts = [...posts].sort((a, b) =>
    b.metadata.publishedAt.localeCompare(a.metadata.publishedAt),
  );

  return (
  <details className="docs-side-nav blog-side-nav" open>
    <summary aria-label="Toggle blog navigation">
      <span className="docs-side-nav__icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" focusable="false">
          <path
            d="M4 5.5c3 0 5 .7 8 2.2 3-1.5 5-2.2 8-2.2v12c-3 0-5 .7-8 2.2-3-1.5-5-2.2-8-2.2z"
            fill="none"
            stroke="currentColor"
            stroke-linejoin="round"
            stroke-width="2"
          />
        </svg>
      </span>
      <span className="docs-side-nav__label">Blog navigation</span>
      <span className="docs-side-nav__mobile-label">Blog</span>
    </summary>
    <nav aria-label="Blog pages">
      <a aria-current={currentPath === "home" ? "page" : undefined} href="/">
        Home
      </a>
      <a aria-current={currentPath === "posts" ? "page" : undefined} href="/posts">
        Posts
      </a>
      <a aria-current={currentPath === "about" ? "page" : undefined} href="/about">
        About
      </a>
      <a aria-current={currentPath === "accessibility" ? "page" : undefined} href="/accessibility">
        Accessibility
      </a>
      {posts.length > 0 ? (
        <details className="blog-nav-section" open>
          <summary>Blog</summary>
          <div className="blog-post-submenu">
            {navPosts.map((post) => (
              <a
                aria-current={currentPostSlug === post.metadata.slug ? "page" : undefined}
                href={post.url}
                key={post.metadata.slug}
              >
                <span>{post.metadata.title}</span>
                <time dateTime={post.metadata.publishedAt}>
                  {formatPostDate(post.metadata.publishedAt)}
                </time>
              </a>
            ))}
          </div>
        </details>
      ) : undefined}
    </nav>
    <form className="blog-search" action="/posts" method="get" role="search">
      <FormField
        id="blog-search"
        label="Search posts"
        name="search"
      >
        <input
          id="blog-search"
          list="blog-tag-suggestions"
          name="search"
          placeholder="hypermedia, Codex..."
          type="search"
          value={searchValue}
        />
      </FormField>
      {tags.length > 0 ? (
        <datalist id="blog-tag-suggestions">
          {tags.map((tag) => (
            <option key={tag} value={tag} />
          ))}
        </datalist>
      ) : undefined}
      <button className="button secondary" type="submit">
        Search
      </button>
    </form>
  </details>
  );
};

export const AboutPage = ({ posts = [] }: { posts?: BlogPost[] }) => (
  <Layout title="About" currentPath="about" navPosts={posts}>
    <PageHeader
      id="about"
      eyebrow="About"
      title="What's it all about?"
      description="The short version: this is where Dan K puts thoughts before they start taking over the room."
    />
    <Card as="section" className="about-card">
    <p>
      Greetings and salutations. My name is Dan K, hence <i>Dank</i>. I'm a
      software consultant working on web apps, which is a grand way of saying I
      spend a lot of time helping browsers, servers and people reach a workable
      agreement.
    </p>
    <p>
      I have not always done that. Before software, and sometimes alongside it,
      I have been a bookseller, a CEX worker, a call centre monkey and, for
      over a decade, a Tent Erection Technician. This may not be the
      traditional route into consultancy, but it teaches you plenty about
      customers, chaos, cables, complaints, weather and why instructions matter.
    </p>
    <p>
      I'm also the maintainer of{" "}
      <a href="https://github.com/Macavitymadcap/hyper-dank" target="_blank" rel="noreferrer">
        Hyper-Dank
      </a>
      , the framework and libraries this blog is built with. The{" "}
      <a href="https://macavitymadcap.github.io/hyper-dank/" target="_blank" rel="noreferrer">
        docs
      </a>{" "}
      and{" "}
      <a href="https://www.npmjs.com/package/@macavitymadcap/hyper-dank-ui" target="_blank" rel="noreferrer">
        npm packages
      </a>{" "}
      are public too. It is my attempt to keep web app development direct,
      visible and just weird enough to stay interesting.
    </p>
    <p>
      Away from work I play Dungeons &amp; Dragons, slap bass, abuse other
      instruments, get absorbed by odd problems and occasionally remember to
      write things down.
    </p>
    <p>
      This blog is where those thoughts go: programming, RPGs, video games,
      jazz, food, travel, philosophy, jokes that probably needed one more edit,
      and whatever happens to have my attention at the time.
    </p>
    <p>
      If you want to see what I'm building, you can check out my GitHub page{" "}
      <a href="https://github.com/Macavitymadcap" target="_blank" rel="noreferrer">
        here
      </a>
      .
    </p>
    </Card>
  </Layout>
);

export const AccessibilityPage = ({ posts = [] }: { posts?: BlogPost[] }) => (
  <Layout
    title="Accessibility"
    currentPath="accessibility"
    navPosts={posts}
    description="Accessibility statement for Dank Blog."
  >
    <PageHeader
      id="accessibility"
      eyebrow="Accessibility"
      title="Accessibility Statement"
      description="This site is small on purpose, and that should include being readable, navigable and usable without fuss."
    />
    <Card as="section" className="about-card">
      <p>
        Dank Blog aims to be usable with keyboard navigation, screen readers,
        browser zoom, light and dark colour schemes, and the built-in tools
        people already use to read the web.
      </p>
      <p>
        The site is checked with Pa11y across the homepage, posts archive,
        About page, accessibility statement and first article. The app also
        keeps server-rendered HTML as the baseline, so the core reading and
        navigation paths do not depend on JavaScript.
      </p>
      <p>
        Known limitations: the theme switch uses Material Symbols loaded from
        Google Fonts, and the native search suggestions depend on browser
        datalist support. Neither should block reading posts or moving around
        the site.
      </p>
      <p>
        If you find something awkward, broken or inaccessible, raise an issue on{" "}
        <a href="https://github.com/Macavitymadcap/Macavitymadcap.github.io" target="_blank" rel="noreferrer">
          the blog repository
        </a>
        .
      </p>
      <p>Last reviewed: 23 May 2026.</p>
    </Card>
  </Layout>
);

export const HomePage = ({ posts }: { posts: BlogPost[] }) => {
  const featured = posts.at(0);
  const rest = posts.slice(1, 4);

  return (
    <Layout navPosts={posts}>
      <PageHeader
        id="home"
        eyebrow="Personal notes from the workbench"
        title="Dank Blog"
        description="Software, tabletop games, food, travel, and the odd thought before it wanders off."
      />
      {featured ? (
        <section className="featured-post" aria-labelledby="featured-post-title">
          <PostSummary post={featured} featured />
        </section>
      ) : (
        <EmptyState title="No posts yet">The first post is brewing.</EmptyState>
      )}
      {rest.length > 0 ? (
        <section className="post-grid" aria-label="Recent posts">
          {rest.map((post) => (
            <PostSummary key={post.metadata.slug} post={post} />
          ))}
        </section>
      ) : undefined}
    </Layout>
  );
};

export const PostsPage = ({
  posts,
  search,
  tag,
}: {
  posts: BlogPost[];
  search?: string;
  tag?: string;
}) => {
  const normalizedSearch = search?.trim().toLowerCase() ?? "";
  const visiblePosts = posts.filter((post) => {
    const matchesTag = tag ? post.metadata.tags.includes(tag) : true;
    if (!matchesTag) return false;
    if (!normalizedSearch) return true;

    return [
      post.metadata.title,
      post.metadata.summary,
      post.metadata.tags.join(" "),
      post.body,
    ]
      .join(" ")
      .toLowerCase()
      .includes(normalizedSearch);
  });

  return (
    <Layout title="Posts" currentPath="posts" navPosts={posts} searchValue={search ?? tag}>
      <PageHeader
        id="posts"
        eyebrow={tag ? `Tag: ${tag}` : normalizedSearch ? "Search" : "Archive"}
        title="Posts"
        description={
          normalizedSearch
            ? `Posts matching "${search}".`
            : "Everything published so far, newest first."
        }
      />
      {visiblePosts.length > 0 ? (
        <section className="post-list" aria-label="Blog posts">
          {visiblePosts.map((post) => (
            <PostSummary key={post.metadata.slug} post={post} />
          ))}
        </section>
      ) : (
        <EmptyState title="No matching posts">
          {tag
            ? `Nothing is tagged ${tag} yet.`
            : normalizedSearch
              ? `Nothing matched "${search}".`
              : "No posts have been published yet."}
        </EmptyState>
      )}
    </Layout>
  );
};

export const PostPage = ({
  next,
  post,
  posts,
  previous,
}: {
  next?: BlogPost;
  post: BlogPost;
  previous?: BlogPost;
  posts?: BlogPost[];
}) => (
  <Layout
    title={post.metadata.title}
    description={post.metadata.summary}
    currentPath="posts"
    currentPostSlug={post.metadata.slug}
    navPosts={posts ?? []}
  >
    <article className="article-page">
      <header className="article-header">
        <p className="article-kicker">Blog post</p>
        <h1>{post.metadata.title}</h1>
        <p className="article-summary">{post.metadata.summary}</p>
        <PostMetadata post={post} />
      </header>
      {post.metadata.heroImage ? (
        <figure className="article-hero">
          <img src={post.metadata.heroImage} alt="" />
          <figcaption>Built with Hyper-Dank.</figcaption>
        </figure>
      ) : undefined}
      <Prose className="article-prose">{raw(safePostHtml(post.html))}</Prose>
    </article>
    <nav className="article-navigation" aria-label="Post navigation">
      {previous ? <a href={previous.url}>Previous: {previous.metadata.title}</a> : <span />}
      {next ? <a href={next.url}>Next: {next.metadata.title}</a> : <span />}
    </nav>
  </Layout>
);

export const NotFoundPage = ({ posts = [] }: { posts?: BlogPost[] }) => (
  <Layout title="Not found" navPosts={posts}>
    <Panel>
      <h1>Not found</h1>
      <p>That page is not part of the blog.</p>
      <p>
        <a href="/">Return home</a>
      </p>
    </Panel>
  </Layout>
);

const PostSummary = ({ featured = false, post }: { featured?: boolean; post: BlogPost }) => (
  <Panel labelledBy={featured ? "featured-post-title" : `post-${post.metadata.slug}`}>
    <article className={featured ? "post-summary post-summary-featured" : "post-summary"}>
      <p className="post-summary-kicker">{featured ? "Latest post" : "Post"}</p>
      <h2 id={featured ? "featured-post-title" : `post-${post.metadata.slug}`}>
        <a href={post.url}>{post.metadata.title}</a>
      </h2>
      <p>{post.metadata.summary}</p>
      <PostMetadata post={post} />
    </article>
  </Panel>
);

const PostMetadata = ({ post }: { post: BlogPost }) => (
  <div className="post-metadata">
    <time dateTime={post.metadata.publishedAt}>{formatPostDate(post.metadata.publishedAt)}</time>
    <ul aria-label="Tags">
      {post.metadata.tags.map((tag) => (
        <li key={tag}>
          <a href={tagHref(tag)}>
            <Chip>{tag}</Chip>
          </a>
        </li>
      ))}
    </ul>
  </div>
);

function uniqueTags(posts: BlogPost[]) {
  return [...new Set(posts.flatMap((post) => post.metadata.tags))].sort((a, b) =>
    a.localeCompare(b),
  );
}

export const htmlResponseHeaders = {
  "Content-Type": "text/html; charset=utf-8",
};

export function escapedPathSegment(value: string) {
  return escapeAttribute(value).replaceAll("/", "");
}

const themeBootstrapScript = `
(() => {
  try {
    const key = "dank-blog-theme";
    const stored = localStorage.getItem(key);
    const theme =
      stored === "dark" || (stored !== "light" && matchMedia("(prefers-color-scheme: dark)").matches)
        ? "dark"
        : "light";
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  } catch {}
})();
`;
