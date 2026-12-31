import { buildLocalizedPath } from "@openrin/i18n/routing";
import { RinEmptyState, type ThemeSiteViewModel } from "@openrin/theme-sdk";
import { formatRelativeTime, resolveSiteTimeZone } from "../lib/format-time.ts";
import type { EntrySummaryDTO } from "../types.ts";

interface Props {
  site: ThemeSiteViewModel;
  entries: readonly EntrySummaryDTO[];
  emptyTitle?: string;
  startIndex?: number;
  id?: string;
  numbered?: boolean;
  showExcerpt?: boolean;
  showCover?: boolean;
  showMeta?: boolean;
}

export function siteAvatarFor(site: ThemeSiteViewModel, entry: EntrySummaryDTO): string {
  return entry.author?.avatarUrl?.trim() || site.siteAvatar?.trim() || "";
}

export function QixidiPostList({
  site,
  entries,
  emptyTitle,
  startIndex = 0,
  id,
  numbered = true,
  showExcerpt = true,
  showCover = true,
  showMeta = true,
}: Props) {
  const tz = resolveSiteTimeZone(site);
  if (entries.length === 0) {
    return <RinEmptyState title={emptyTitle || site.t("entry.emptyPosts")} />;
  }

  return (
    <div class="qx-feed-list" id={id}>
      {entries.map((entry, idx) => {
        const href = buildLocalizedPath(entry.path ?? `/post/${entry.slug}`, site.locale, site.defaultLocale);
        const rawDate = entry.publishedAt ?? entry.updatedAt;
        const relDate = formatRelativeTime(rawDate, tz);
        const num = startIndex + idx + 1;
        const avatar = siteAvatarFor(site, entry);
        const authorName = entry.author?.displayName || entry.author?.username || site.siteName;
        const category = entry.category;
        return (
          <article class="qx-feed-row" data-rin-entry-id={String(entry.id)} style={`--delay:${idx};`}>
            <a href={href} class="qx-feed-main">
              {numbered ? <span class="qx-feed-num">{num < 10 ? `0${num}` : String(num)}</span> : null}
              <div class="qx-feed-body">
                <h3 class="qx-feed-title">
                  {entry.title}
                  {entry.pinned ? <span class="qx-badge">置顶</span> : null}
                  {entry.isProtected ? <span class="qx-badge">加密</span> : null}
                </h3>
                {showExcerpt && entry.summary ? <p class="qx-feed-excerpt">{entry.summary}</p> : null}
              </div>
            </a>
            {showMeta ? (
              <div class="qx-feed-meta">
                <span class="qx-feed-author">
                  {avatar ? (
                    <img class="qx-feed-avatar" src={avatar} alt="" width="18" height="18" loading="lazy" decoding="async" />
                  ) : (
                    <span class="qx-feed-avatar qx-feed-avatar--fallback" aria-hidden="true">{authorName.slice(0, 1)}</span>
                  )}
                  <span>{authorName}</span>
                </span>
                <span class="qx-feed-sep" aria-hidden="true">·</span>
                <time class="qx-feed-date" datetime={rawDate}>{relDate}</time>
                {category ? (
                  <a
                    class="qx-feed-category"
                    href={buildLocalizedPath(`/categories/${category.slug}`, site.locale, site.defaultLocale)}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
                    </svg>
                    <span>{category.name}</span>
                  </a>
                ) : null}
                <div class="qx-feed-stats">
                  <span class="qx-feed-stat" title="阅读" data-qx-feed-stat="views">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                    <span data-qx-feed-stat-value="">0</span>
                  </span>
                  <span class="qx-feed-stat" title="点赞" data-qx-feed-stat="likes">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M7 10v12" />
                      <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
                    </svg>
                    <span data-qx-feed-stat-value="">0</span>
                  </span>
                  <span class="qx-feed-stat" title="评论" data-qx-feed-stat="comments">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
                    </svg>
                    <span data-qx-feed-stat-value="">0</span>
                  </span>
                </div>
              </div>
            ) : null}
            {showCover && entry.coverImage ? (
              <a href={href} class="qx-feed-cover-link" aria-hidden="true" tabindex={-1}>
                <img class="qx-feed-cover" src={entry.coverImage} alt="" width="132" height="88" loading="lazy" decoding="async" />
              </a>
            ) : null}
          </article>
        );
      })}
    </div>
  );
}
