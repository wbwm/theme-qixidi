import type { ThemePageProps } from "@openrin/theme-sdk";
import { EssayMetaBadges, essayHref } from "../components/EssayParts.tsx";
import { getEssayLabels } from "../essay-labels.ts";
import { formatDateInTz, formatRelativeTime } from "../lib/format-time.ts";
import { BaseLayout } from "../layouts/BaseLayout.tsx";
import type { EssayAlbumPageViewModel } from "../types.ts";

export function EssayAlbum({ model, slots, render }: ThemePageProps<EssayAlbumPageViewModel>) {
  const { site, album, essays, prefix } = model;
  const L = getEssayLabels(site.locale);
  if (!album) {
    return (
      <BaseLayout
        site={site}
        render={render}
        headerActions={slots.headerActions}
        bodyClass="qx-essay-album-page"
        title={L.empty}
      >
        <div class="qx-essay-empty">{L.empty}</div>
      </BaseLayout>
    );
  }
  return (
    <BaseLayout
      site={site}
      render={render}
      headerActions={slots.headerActions}
      bodyClass="qx-essay-album-page"
      title={album.name}
      canonicalPath={`/essays/album/${album.id}`}
    >
      <div class="qx-essay-album-detail">
        <div class="qx-essay-album-header">
          <div class="qx-essay-album-header-cover">
            {album.cover ? (
              <img src={album.cover} alt={album.name} referrerpolicy="no-referrer" />
            ) : (
              <span>{album.name.slice(0, 1)}</span>
            )}
          </div>
          <div class="qx-essay-album-header-info">
            <h1 class="qx-essay-album-header-name">{album.name}</h1>
            <p class="qx-essay-album-header-brief">{album.brief || album.name}</p>
            <div class="qx-essay-album-header-meta">
              <span class="qx-essay-album-stat">
                <svg class="qx-essay-meta-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
                </svg>
                {L.essayCount(album.count)}
              </span>
              <span class="qx-essay-album-stat">
                {formatDateInTz(album.createdAt, "Asia/Shanghai")}
              </span>
            </div>
          </div>
        </div>

        <div class="qx-essay-album-section">
          <h2 class="qx-essay-album-section-title">{L.albumEssays}</h2>
          <div class="qx-essay-album-list">
            {essays.map((essay) => (
              <article class="qx-essay-album-item" data-qx-essay-id={String(essay.id)}>
                <div class="qx-essay-album-item-content" data-qx-essay-open={String(essay.id)}>
                  {essay.content}
                </div>
                <div class="qx-essay-card-source">
                  <span class="qx-essay-author-name">{essay.author}</span>
                  {essay.worksName ? <span class="qx-essay-work-name">《{essay.worksName}》</span> : null}
                </div>
                <EssayMetaBadges essay={essay} prefix={prefix} />
                <div class="qx-essay-album-item-footer">
                  <div class="qx-essay-footer-left">
                    <button
                      type="button"
                      class={`qx-essay-stat qx-essay-like${essay.liked ? " is-liked" : ""}`}
                      data-qx-essay-like={String(essay.id)}
                      aria-label={L.like}
                    >
                      <svg class="qx-essay-stat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                      </svg>
                      <span data-qx-essay-like-count="">{essay.likeTimes}</span>
                    </button>
                    <span class="qx-essay-stat">
                      <svg class="qx-essay-stat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
                      </svg>
                      <span>{essay.commentCount}</span>
                    </span>
                    <span class="qx-essay-time">
                      {formatRelativeTime(essay.createdAt, "Asia/Shanghai")}
                    </span>
                  </div>
                  <a class="qx-essay-detail-link" href={essayHref(prefix, `/essays/${essay.id}`)}>
                    {L.detail}
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </BaseLayout>
  );
}
