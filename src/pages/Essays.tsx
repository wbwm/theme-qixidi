import type { ThemePageProps } from "@openrin/theme-sdk";
import { QixidiEssayComments } from "../components/QixidiComments.tsx";
import {
  EssayAlbumModal,
  EssayCard,
  EssaySidebar,
  essayHref,
} from "../components/EssayParts.tsx";
import { BaseLayout } from "../layouts/BaseLayout.tsx";
import { getEssayLabels } from "../essay-labels.ts";
import type { EssayDTO, EssaysPageViewModel } from "../types.ts";

function distributeColumns(essays: readonly EssayDTO[], cols: number): EssayDTO[][] {
  const out: EssayDTO[][] = Array.from({ length: cols }, () => []);
  const heights = new Array<number>(cols).fill(0);
  for (const essay of essays) {
    let min = 0;
    for (let i = 1; i < cols; i++) if (heights[i]! < heights[min]!) min = i;
    out[min]!.push(essay);
    heights[min] = (heights[min] ?? 0) + Math.max(90, essay.content.length * 0.28 + 75);
  }
  return out;
}

export function Essays({ model, slots, render }: ThemePageProps<EssaysPageViewModel>) {
  const {
    site,
    prefix,
    groups,
    albums,
    totalAlbums,
    popularAuthors,
    popularLabels,
    essays,
    total,
    page,
    pageSize,
    filters,
  } = model;
  const L = getEssayLabels(site.locale);
  const columns = distributeColumns(essays, 3);
  const activeFilter =
    filters.label || filters.author || (filters.albumId ? filters.albumName : "") || "";

  const sidebar = (
    <EssaySidebar
      prefix={prefix}
      albums={albums}
      totalAlbums={totalAlbums}
      popularAuthors={popularAuthors}
      popularLabels={popularLabels}
      activeAlbumId={filters.albumId}
    />
  );

  return (
    <BaseLayout
      site={site}
      render={render}
      headerActions={slots.headerActions}
      sidebar={sidebar}
      bodyClass="qx-essays-page"
      title={L.essays}
      canonicalPath="/essays"
    >
      <div class="qx-essays-root" data-qx-essays-root="" data-qx-essay-prefix={prefix}>
        <nav class="qx-essay-nav" aria-label={L.essays}>
          <a
            class={`qx-essay-nav-item${!filters.groupId ? " active" : ""}`}
            href={essayHref(prefix, "/essays")}
          >
            {L.all}
          </a>
          {groups.map((g) => (
            <a
              class={`qx-essay-nav-item${filters.groupId === g.id ? " active" : ""}`}
              href={essayHref(prefix, `/essays?groupId=${g.id}`)}
            >
              {g.name}
            </a>
          ))}
        </nav>

        {activeFilter ? (
          <div class="qx-essay-filter-status">
            <span class="qx-essay-filter-label">{L.filterLabel}</span>
            <span class="qx-essay-filter-tag">{activeFilter}</span>
            <button type="button" class="qx-essay-clear-btn" data-qx-essay-clear="">
              {L.clearFilter}
            </button>
          </div>
        ) : null}

        {essays.length === 0 ? (
          <div class="qx-essay-empty">{L.empty}</div>
        ) : (
          <>
            <div class="qx-essay-waterfall">
              {columns.map((col, i) => (
                <div class="qx-essay-col" data-qx-essay-col={String(i)}>
                  {col.map((essay) => (
                    <EssayCard essay={essay} prefix={prefix} />
                  ))}
                </div>
              ))}
            </div>
            <div class="qx-essay-mobile-list" data-qx-essay-mobile-list="">
              {essays.map((essay) => (
                <EssayCard essay={essay} prefix={prefix} />
              ))}
            </div>
            <div class="qx-essay-load-area" data-qx-essay-load-area="">
              {essays.length >= total || essays.length < pageSize ? (
                <div class="qx-essay-no-more">{L.noMore}</div>
              ) : (
                <button type="button" class="qx-essay-more-btn" data-qx-essay-load-more="">
                  {L.loadMore}
                </button>
              )}
            </div>
          </>
        )}
      </div>

      <EssayAlbumModal albums={albums} prefix={prefix} />

      <div class="qx-essay-drawer" data-qx-essay-drawer="" hidden>
        <div class="qx-essay-drawer-mask" data-qx-essay-drawer-close="" />
        <div class="qx-essay-drawer-panel" role="dialog" aria-modal="true" aria-label={L.detailTitle}>
          <div class="qx-essay-drawer-header">
            <span class="qx-essay-drawer-title">{L.detailTitle}</span>
            <div class="qx-essay-drawer-actions">
              <button type="button" class="qx-essay-icon-btn" data-qx-essay-copy="" aria-label={L.copyLink} title={L.copyLink}>
                <svg class="qx-essay-btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <circle cx="18" cy="5" r="3" />
                  <circle cx="6" cy="12" r="3" />
                  <circle cx="18" cy="19" r="3" />
                  <path d="m8.59 13.51 6.83 3.98" />
                  <path d="m15.41 6.51-6.82 3.98" />
                </svg>
              </button>
              <button type="button" class="qx-essay-icon-btn" data-qx-essay-drawer-close="" aria-label={L.close} title={L.close}>
                <svg class="qx-essay-btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
          <div class="qx-essay-drawer-body" data-qx-essay-drawer-body="">
            <div class="qx-essay-drawer-loading">{L.loading}</div>
          </div>
        </div>
      </div>

      <template data-qx-essay-comment-tpl="">
        <QixidiEssayComments site={site} essayId={0} comments={[]} tz="Asia/Shanghai" />
      </template>
    </BaseLayout>
  );
}
