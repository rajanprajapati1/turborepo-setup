import {
  blogSite,
  federationHighlights,
  fetchTopHeadlinePosts,
  formatMeta,
  getDynamicAdSlotData
} from '@repo/shared-blog';

export default async function Page() {
  const posts = await fetchTopHeadlinePosts({ category: 'technology', country: 'us', limit: 8 });
  const dynamicAdSlots = getDynamicAdSlotData(posts);

  return (
    <main className="blog-shell">
      <section className="hero">
        <div className="hero-head">
          <h1>{blogSite.title}</h1>
          <span className="framework-chip">Next.js</span>
        </div>
        <p>{blogSite.subtitle}</p>
        <a className="hero-cta" href="#posts">
          {blogSite.cta}
        </a>
        <p className="status">Source: NewsAPI mirror (category=technology, country=us)</p>
      </section>

      <section className="ad-zone" aria-label="Ad placement zone">
        {dynamicAdSlots.map((slot) => (
          <article className="ad-card" key={slot.key}>
            <strong>{slot.label}</strong>
            <div
              className="ad-frame"
              style={{
                width: '100%',
                minHeight: `${slot.height}px`,
                maxWidth: `${slot.width}px`
              }}
            >
              <div className="ad-copy">
                <p className="ad-title">{slot.campaign}</p>
                <p>{slot.advertiser}</p>
                <p>
                  {slot.impressions.toLocaleString()} impressions | {slot.clicks.toLocaleString()}{' '}
                  clicks
                </p>
                <p>
                  CTR {slot.ctrPercent}% | Spend ${slot.spendUsd.toFixed(2)}
                </p>
              </div>
            </div>
          </article>
        ))}
      </section>

      <section className="fed-zone" aria-label="Federation highlights">
        <div className="fed-header">
          <div>
            <p className="fed-kicker">Federation snapshots</p>
            <h2>Signal from every stack</h2>
            <p className="fed-subtitle">
              Unified telemetry for Next.js, Vite + React, Solid, and SvelteKit experiences.
            </p>
          </div>
          <div className="fed-orbit" aria-hidden="true">
            <span className="fed-orbit-ring"></span>
            <span className="fed-orbit-ring"></span>
            <span className="fed-orbit-ring"></span>
          </div>
        </div>
        <div className="fed-grid">
          {federationHighlights.map((highlight) => (
            <article className="fed-card" key={highlight.id}>
              <strong>{highlight.label}</strong>
              <h3>{highlight.title}</h3>
              <p>{highlight.description}</p>
              <span className="fed-metric">{highlight.metric}</span>
            </article>
          ))}
        </div>
      </section>

      <section className="blog-grid" id="posts" aria-label="Blog posts">
        {posts.map((post) => (
          <article className="blog-card" key={post.id}>
            <a className="blog-link" href={post.url} rel="noreferrer" target="_blank">
              <h2>{post.title}</h2>
            </a>
            <p className="meta">{formatMeta(post)}</p>
            <p>{post.excerpt}</p>
            <div className="tags" aria-label="Post tags">
              {post.tags.map((tag) => (
                <span className="tag" key={tag}>
                  {tag}
                </span>
              ))}
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
