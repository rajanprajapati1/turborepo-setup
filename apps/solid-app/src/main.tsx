import { For, createMemo, createSignal, onMount } from 'solid-js';
import { render } from 'solid-js/web';
import {
  getDynamicAdSlotData,
  blogSite,
  fallbackBlogPosts,
  federationHighlights,
  fetchTopHeadlinePosts,
  formatMeta
} from '@repo/shared-blog';
import '@repo/shared-blog/theme.css';

function App() {
  const [posts, setPosts] = createSignal(fallbackBlogPosts);
  const [loading, setLoading] = createSignal(true);
  const dynamicAdSlots = createMemo(() => getDynamicAdSlotData(posts()));

  onMount(() => {
    fetchTopHeadlinePosts({ category: 'technology', country: 'us', limit: 8 })
      .then((news) => {
        setPosts(news);
      })
      .finally(() => {
        setLoading(false);
      });
  });

  return (
    <main class="blog-shell">
      <section class="hero">
        <div class="hero-head">
          <h1>{blogSite.title}</h1>
          <span class="framework-chip">SolidJS</span>
        </div>
        <p>{blogSite.subtitle}</p>
        <a class="hero-cta" href="#posts">
          {blogSite.cta}
        </a>
        <p class="status">
          Source: NewsAPI mirror (category=technology, country=us) {loading() ? '| loading...' : ''}
        </p>
      </section>

      <section class="ad-zone" aria-label="Ad placement zone">
        <For each={dynamicAdSlots()}>
          {(slot) => (
            <article class="ad-card">
              <strong>{slot.label}</strong>
              <div
                class="ad-frame"
                style={{
                  width: '100%',
                  'min-height': `${slot.height}px`,
                  'max-width': `${slot.width}px`
                }}
              >
                <div class="ad-copy">
                  <p class="ad-title">{slot.campaign}</p>
                  <p>{slot.advertiser}</p>
                  <p>
                    {slot.impressions.toLocaleString()} impressions |{' '}
                    {slot.clicks.toLocaleString()} clicks
                  </p>
                  <p>
                    CTR {slot.ctrPercent}% | Spend ${slot.spendUsd.toFixed(2)}
                  </p>
                </div>
              </div>
            </article>
          )}
        </For>
      </section>

      <section class="fed-zone" aria-label="Federation highlights">
        <div class="fed-header">
          <div>
            <p class="fed-kicker">Federation snapshots</p>
            <h2>Signal from every stack</h2>
            <p class="fed-subtitle">
              Unified telemetry for Next.js, Vite + React, Solid, and SvelteKit experiences.
            </p>
          </div>
          <div class="fed-orbit" aria-hidden="true">
            <span class="fed-orbit-ring"></span>
            <span class="fed-orbit-ring"></span>
            <span class="fed-orbit-ring"></span>
          </div>
        </div>
        <div class="fed-grid">
          <For each={federationHighlights}>
            {(highlight) => (
              <article class="fed-card">
                <strong>{highlight.label}</strong>
                <h3>{highlight.title}</h3>
                <p>{highlight.description}</p>
                <span class="fed-metric">{highlight.metric}</span>
              </article>
            )}
          </For>
        </div>
      </section>

      <section class="blog-grid" id="posts" aria-label="Blog posts">
        <For each={posts()}>
          {(post) => (
            <article class="blog-card">
              <a class="blog-link" href={post.url} rel="noreferrer" target="_blank">
                <h2>{post.title}</h2>
              </a>
              <p class="meta">{formatMeta(post)}</p>
              <p>{post.excerpt}</p>
              <div class="tags" aria-label="Post tags">
                <For each={post.tags}>{(tag) => <span class="tag">{tag}</span>}</For>
              </div>
            </article>
          )}
        </For>
      </section>
    </main>
  );
}

render(() => <App />, document.getElementById('root')!);
