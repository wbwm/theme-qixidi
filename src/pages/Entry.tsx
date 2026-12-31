import { LOCALE_LABELS } from "@openrin/contracts/lite";
import { buildLocalizedPath } from "@openrin/i18n/routing";
import { Icon, RawHtml, type ThemePageProps } from "@openrin/theme-sdk";
import { Folder, Lock } from "lucide";
import { QixidiEntryLockCard } from "../components/QixidiEntryLockCard.tsx";
import { getQixidiLabels } from "../labels.ts";
import { formatDateInTz, resolveSiteTimeZone } from "../lib/format-time.ts";
import { readSettingString } from "../lib/settings.ts";
import { BaseLayout } from "../layouts/BaseLayout.tsx";
import type { EntryPageSlots, EntryPageViewModel } from "../types.ts";

export function Entry({ model, slots, render }: ThemePageProps<EntryPageViewModel, EntryPageSlots>) {
  const { site, entry } = model;
  const labels = getQixidiLabels(site.locale);
  const isProtected = Boolean(entry.isProtected);
  const tz = resolveSiteTimeZone(site);
  const publishedDate = formatDateInTz(entry.publishedAt ?? entry.updatedAt, tz);
  const updatedDate = formatDateInTz(entry.updatedAt, tz);
  const authorName = entry.author?.displayName || entry.author?.username || site.siteName;
  const authorAvatar = entry.author?.avatarUrl?.trim() || site.siteAvatar?.trim() || "";
  const siteBio = readSettingString(site, "siteSlogan") || site.siteDescription?.trim() || "";
  const archiveHref = buildLocalizedPath("/archive", site.locale, site.defaultLocale);
  const minTocDepth = entry.toc.reduce((min, item) => Math.min(min, item.depth), Number.POSITIVE_INFINITY);
  const hasAfterProse =
    slots.afterProse != null &&
    slots.afterProse !== false &&
    slots.afterProse !== "" &&
    (!Array.isArray(slots.afterProse) || slots.afterProse.length > 0);
  const beaconPayload = JSON.stringify({ entryId: entry.id });

  return (
    <BaseLayout
      site={site}
      render={render}
      headerActions={slots.headerActions}
      title={entry.title}
      description={entry.summary}
      ogImage={entry.coverImage ?? undefined}
      ogType="article"
      hasMath={entry.features.hasMath}
      bodyClass="qx-page-entry"
    >
      <div class="qx-article-page">
        <div class="qx-article-container">
          <aside class="qx-article-rail" aria-label="文章操作">
            <button type="button" class="qx-rail-btn" data-qx-entry-like={String(entry.id)} title="点赞" aria-label="点赞">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M19.5 13.6 12 21l-7.5-7.4A5 5 0 1 1 12 7a5 5 0 1 1 7.5 6.6Z" />
              </svg>
            </button>
            <button type="button" class="qx-rail-btn" data-qx-to-comments="" title="评论" aria-label="评论">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </button>
            <button type="button" class="qx-rail-btn" data-qx-share="" title="分享" aria-label="分享">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="6" cy="12" r="3" />
                <circle cx="18" cy="6" r="3" />
                <circle cx="18" cy="18" r="3" />
                <path d="M8.7 10.7l6.6-3.4M8.7 13.3l6.6 3.4" />
              </svg>
            </button>
          </aside>

          <main class="qx-article-main">
            {entry.isFallbackLocale ? (
              <div class="qx-callout">
                <p>
                  {site.t("entry.untranslatedNotice", {
                    requested: LOCALE_LABELS[entry.requestedLocale],
                    resolved: LOCALE_LABELS[entry.locale],
                  })}
                </p>
              </div>
            ) : null}

            <h1 class="qx-article-title">{entry.title}</h1>

            <div class="qx-article-meta">
              <div class="qx-meta-left">
                <span class="qx-author-link">
                  {authorAvatar ? (
                    <img class="qx-author-avatar" src={authorAvatar} alt={authorName} width="26" height="26" loading="lazy" />
                  ) : (
                    <span class="qx-author-avatar qx-author-avatar--fallback" aria-hidden="true">{authorName.slice(0, 1)}</span>
                  )}
                  <span class="qx-author-name">{authorName}</span>
                </span>
                <span class="qx-meta-divider" aria-hidden="true">·</span>
                <time class="qx-publish-time" datetime={entry.publishedAt ?? entry.updatedAt}>{publishedDate}</time>
                {entry.category ? (
                  <>
                    <span class="qx-meta-divider" aria-hidden="true">·</span>
                    <a
                      class="qx-category-link"
                      href={buildLocalizedPath(`/categories/${entry.category.slug}`, site.locale, site.defaultLocale)}
                    >
                      <Icon icon={Folder} size={13} />
                      <span>{entry.category.name}</span>
                    </a>
                  </>
                ) : null}
                {isProtected ? (
                  <>
                    <span class="qx-meta-divider" aria-hidden="true">·</span>
                    <span class="qx-entry-badge"><Icon icon={Lock} size={12} /><span>{labels.protectedBadge}</span></span>
                  </>
                ) : null}
              </div>
              <div class="qx-meta-right">
                <span class="qx-meta-stat">{site.t("entry.readingTime", { minutes: entry.readingTimeMinutes })}</span>
                <span
                  class="qx-meta-stat qx-beacon"
                  data-rin-beacon-url="/api/v1/analytics/visit"
                  data-rin-beacon-payload={beaconPayload}
                  data-rin-beacon-template="· __PV__ 次阅读 · __UV__ 访客"
                />
                {slots.entryMeta}
                <span
                  class="qx-entry-admin-actions"
                  data-rin-entry-admin-actions=""
                  data-entry-id={String(entry.id)}
                  data-entry-pinned={entry.pinned ? "1" : "0"}
                  data-entry-slug={entry.slug}
                />
              </div>
            </div>

            {!isProtected && entry.aiSummary && site.modules["ai-summary"] ? (
              <details class="qx-abstract" open>
                <summary class="qx-abstract-head">
                  <span class="qx-abstract-title">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z" />
                      <path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z" />
                    </svg>
                    <span>{site.t("entry.aiSummaryTitle")}</span>
                  </span>
                  <svg class="qx-abstract-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </summary>
                <div class="qx-abstract-content">
                  <p>{entry.aiSummary}</p>
                </div>
              </details>
            ) : isProtected && site.modules["ai-summary"] ? (
              <aside class="qx-callout" data-rin-ai-summary="" hidden>
                <div class="qx-callout-title">{site.t("entry.aiSummaryTitle")}</div>
                <p data-rin-ai-summary-body="" />
              </aside>
            ) : null}

            {slots.beforeContent ? <div class="qx-before-content">{slots.beforeContent}</div> : null}

            {isProtected ? (
              <QixidiEntryLockCard
                slug={entry.slug}
                passwordHint={entry.passwordHint}
                site={site}
                labels={labels}
              />
            ) : (
              <div class="rin-prose markdown-body qx-prose">
                <RawHtml html={entry.renderedHtml} />
              </div>
            )}

            {hasAfterProse ? <div class="qx-after-prose">{slots.afterProse}</div> : null}

            {entry.tags.length > 0 ? (
              <div class="qx-article-tags">
                <div class="qx-tags-label">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M20.6 13.4 12 22l-9-9V4h9l8.6 8.6a1 1 0 0 1 0 1.4Z" />
                    <circle cx="7.5" cy="8.5" r="1.3" />
                  </svg>
                  <span>相关标签</span>
                </div>
                <div class="qx-tags-list">
                  {entry.tags.map((tag) => (
                    <a
                      class="qx-article-tag"
                      href={buildLocalizedPath(`/tags/${tag.slug}`, site.locale, site.defaultLocale)}
                    >
                      # {tag.name}
                    </a>
                  ))}
                </div>
              </div>
            ) : null}
          </main>

          <aside class="qx-article-side" aria-label="作者信息">
            <div class="qx-author-card">
              {site.siteAvatar ? (
                <img class="qx-author-card-avatar" src={site.siteAvatar} alt={site.siteName} width="64" height="64" loading="lazy" />
              ) : (
                <span class="qx-author-card-avatar qx-author-card-avatar--fallback" aria-hidden="true">{site.siteName.slice(0, 1)}</span>
              )}
              <div class="qx-author-card-name">{site.siteName}</div>
              <p class="qx-author-card-bio">{siteBio}</p>
              <dl class="qx-author-card-stats">
                <div>
                  <dt>更新</dt>
                  <dd>{updatedDate}</dd>
                </div>
                <div>
                  <dt>阅读</dt>
                  <dd>{entry.readingTimeMinutes} 分钟</dd>
                </div>
              </dl>
              <a class="qx-author-card-btn" href={archiveHref}>查看全部文章</a>
            </div>

            {entry.toc.length > 0 ? (
              <details class="qx-toc-card" open>
                <summary class="qx-toc-head">
                  <span>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
                    </svg>
                    <span>{labels.tocLabel}</span>
                  </span>
                  <svg class="qx-toc-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </summary>
                <nav class="qx-toc-nav" aria-label={labels.tocLabel}>
                  <ul class="qx-toc-list">
                    {entry.toc.map((item) => (
                      <li style={`padding-left:${Math.min(Math.max(0, item.depth - minTocDepth), 3) * 12}px;`}>
                        <a href={`#${item.id}`}>{item.text}</a>
                      </li>
                    ))}
                  </ul>
                </nav>
              </details>
            ) : null}

            {entry.tags.length > 0 ? (
              <div class="qx-side-tags">
                {entry.tags.map((tag) => (
                  <a href={buildLocalizedPath(`/tags/${tag.slug}`, site.locale, site.defaultLocale)}># {tag.name}</a>
                ))}
              </div>
            ) : null}
          </aside>
        </div>

        {slots.afterContent ? (
          <div class="qx-entry-below" id="qx-comments">
            {slots.afterContent}
          </div>
        ) : null}
      </div>
    </BaseLayout>
  );
}
