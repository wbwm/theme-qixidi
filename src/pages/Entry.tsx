import { LOCALE_LABELS } from "@openrin/contracts/lite";
import { buildLocalizedPath } from "@openrin/i18n/routing";
import { Icon, RawHtml, type ThemePageProps } from "@openrin/theme-sdk";
import { Folder, Lock } from "lucide";
import { QixidiArticleSidebar } from "../components/QixidiArticleSidebar.tsx";
import { QixidiComments } from "../components/QixidiComments.tsx";
import { QixidiEntryLockCard } from "../components/QixidiEntryLockCard.tsx";
import { getQixidiLabels } from "../labels.ts";
import { formatDateInTz, resolveSiteTimeZone } from "../lib/format-time.ts";
import { BaseLayout } from "../layouts/BaseLayout.tsx";
import type { EntryPageSlots, EntryPageViewModel } from "../types.ts";

export function Entry({ model, slots, render }: ThemePageProps<EntryPageViewModel, EntryPageSlots>) {
  const { site, entry } = model;
  const labels = getQixidiLabels(site.locale);
  const isProtected = Boolean(entry.isProtected);
  const tz = resolveSiteTimeZone(site);
  const publishedDate = formatDateInTz(entry.publishedAt ?? entry.updatedAt, tz);
  const authorName = entry.author?.displayName || entry.author?.username || site.siteName;
  const authorAvatar = entry.author?.avatarUrl?.trim() || site.siteAvatar?.trim() || "";
  const pv = typeof model.stats?.pv === "number" ? model.stats.pv : 0;
  const comments = model.comments ?? [];
  const commentCount = comments.length;
  const showComments = Boolean(site.modules["comments"]) && !isProtected;
  const hasAfterProse =
    slots.afterProse != null &&
    slots.afterProse !== false &&
    slots.afterProse !== "" &&
    (!Array.isArray(slots.afterProse) || slots.afterProse.length > 0);

  return (
    <BaseLayout
      site={site}
      render={render}
      headerActions={slots.headerActions}
      sidebar={<QixidiArticleSidebar site={site} entry={entry} />}
      title={entry.title}
      description={entry.summary}
      ogImage={entry.coverImage ?? undefined}
      ogType="article"
      hasMath={entry.features.hasMath}
      bodyClass="qx-page-entry"
    >
      <div class="qx-article-detail">
        <div class="qx-article-container">
          <aside
            class="qx-article-actions"
            data-qx-entry-rail=""
            data-entry-id={String(entry.id)}
            aria-label="文章操作"
          >
            <button
              type="button"
              class="qx-action-btn"
              data-qx-entry-like={String(entry.id)}
              aria-pressed="false"
              aria-label="点赞"
              title="点赞"
            >
              <svg class="qx-action-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
              </svg>
              <span class="qx-action-count" data-qx-like-count="">0</span>
            </button>
            <button
              type="button"
              class="qx-action-btn"
              data-qx-to-comments=""
              aria-label="评论"
              title="评论"
            >
              <svg class="qx-action-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
              </svg>
              <span class="qx-action-count" data-qx-comment-count="">{commentCount}</span>
            </button>
            <button
              type="button"
              class="qx-action-btn"
              data-qx-share=""
              aria-label="分享"
              title="分享"
            >
              <svg class="qx-action-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="18" cy="5" r="3" />
                <circle cx="6" cy="12" r="3" />
                <circle cx="18" cy="19" r="3" />
                <path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98" />
              </svg>
            </button>
          </aside>

          <div class="qx-article-main-content">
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
                    <img class="qx-author-avatar" src={authorAvatar} alt={authorName} width="28" height="28" loading="lazy" />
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
                      <Icon icon={Folder} size={14} />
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
                <span class="qx-article-meta-item" title="阅读">
                  <svg class="qx-meta-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                  <span class="qx-views-count" data-qx-entry-views="">{pv}</span>
                </span>
                <span class="qx-entry-beacon">{slots.entryMeta}</span>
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
              <details class="qx-abstract-panel" open>
                <summary class="qx-abstract-header">
                  <span class="qx-abstract-title">
                    <svg class="qx-abstract-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M12 20h9" />
                      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
                    </svg>
                    <span>{site.t("entry.aiSummaryTitle")}</span>
                  </span>
                  <svg class="qx-abstract-toggle" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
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
          </div>
        </div>

        {showComments ? (
          <QixidiComments site={site} entryId={entry.id} comments={comments} tz={tz} />
        ) : null}
      </div>

      {slots.afterContent ? <div class="qx-host-after-content">{slots.afterContent}</div> : null}
    </BaseLayout>
  );
}
