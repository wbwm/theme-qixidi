import { buildLocalizedPath } from "@openrin/i18n/routing";
import type { ThemePageProps } from "@openrin/theme-sdk";
import { getQixidiLabels } from "../labels.ts";
import { getDatePartsInTz, resolveSiteTimeZone } from "../lib/format-time.ts";
import { BaseLayout } from "../layouts/BaseLayout.tsx";
import type { AlbumPageViewModel, AlbumPhotoDTO } from "../types.ts";

interface AlbumItem {
  photo: AlbumPhotoDTO;
  year: string;
  month: string;
  dateText: string;
}

interface AlbumYearGroup {
  year: string;
  count: number;
}

const SSR_COLUMNS = 4;

function NoteIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6M8 13h8M8 17h6" />
    </svg>
  );
}

function ExpandIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
    </svg>
  );
}

function AlbumCard({ item, labels }: { item: AlbumItem; labels: ReturnType<typeof getQixidiLabels> }) {
  const p = item.photo;
  const isMoment = p.kind === "moment";
  return (
    <div
      class="qx-album-item"
      data-qx-album-item=""
      data-id={p.id}
      data-kind={p.kind}
      data-year={item.year}
      data-month={item.month}
      data-date={p.date}
      data-original={p.original || p.url}
      data-href={p.href || ""}
      data-note-id={p.noteId != null ? String(p.noteId) : ""}
      data-title={p.title || ""}
      data-author={p.authorName || ""}
    >
      <div class="qx-album-img">
        <img
          class="qx-album-photo"
          src={p.url}
          alt={p.title || ""}
          loading="lazy"
          decoding="async"
          data-qx-album-photo=""
        />
        <div class="qx-album-quick">
          {isMoment ? (
            <button type="button" class="qx-album-quick-btn" data-qx-album-note="" aria-label={labels.albumViewNote} title={labels.albumViewNote}>
              <NoteIcon />
            </button>
          ) : (
            <a class="qx-album-quick-btn" href={p.href || "#"} aria-label={labels.albumViewPost} title={labels.albumViewPost}>
              <NoteIcon />
            </a>
          )}
          <button type="button" class="qx-album-quick-btn" data-qx-album-quick-lightbox="" aria-label={labels.albumZoomIn} title={labels.albumZoomIn}>
            <ExpandIcon />
          </button>
        </div>
        <div class="qx-album-meta">
          {isMoment ? (
            <button type="button" class="qx-album-note-link" data-qx-album-note="">
              {labels.albumViewNote}
            </button>
          ) : (
            <a class="qx-album-note-link" href={p.href || "#"}>
              {labels.albumViewPost}
            </a>
          )}
          <span class="qx-album-time">{item.dateText}</span>
        </div>
      </div>
    </div>
  );
}

export function Album({ model, slots, render }: ThemePageProps<AlbumPageViewModel>) {
  const { site } = model;
  const labels = getQixidiLabels(site.locale);
  const tz = resolveSiteTimeZone(site);

  const items: AlbumItem[] = [];
  for (const photo of model.photos ?? []) {
    if (!photo || !photo.url) continue;
    const parts = getDatePartsInTz(photo.date, tz);
    const year = parts?.year ?? "0000";
    const month = parts ? `${parts.year}-${parts.month}` : "0000-00";
    const dateText = parts ? `${parts.year}-${parts.month}-${parts.day}` : "";
    items.push({ photo, year, month, dateText });
  }
  items.sort((a, b) => new Date(b.photo.date).getTime() - new Date(a.photo.date).getTime());

  const yearMap = new Map<string, number>();
  for (const item of items) {
    yearMap.set(item.year, (yearMap.get(item.year) ?? 0) + 1);
  }
  const years: AlbumYearGroup[] = [...yearMap.entries()]
    .map(([year, count]) => ({ year, count }))
    .sort((a, b) => b.year.localeCompare(a.year));

  const columns: AlbumItem[][] = Array.from({ length: SSR_COLUMNS }, () => []);
  items.forEach((item, idx) => {
    columns[idx % SSR_COLUMNS]!.push(item);
  });
  const monthSuffix = labels.albumMonthSuffix;
  const momentsPath = buildLocalizedPath("/moments", site.locale, site.defaultLocale);
  const prefix = site.locale === site.defaultLocale ? "" : `/${site.locale}`;

  return (
    <BaseLayout
      site={site}
      render={render}
      headerActions={slots.headerActions}
      title={labels.albumTitle}
      description={labels.albumTitle}
      bodyClass="qx-page-album"
    >
      <div
        class="qx-album-page"
        data-qx-album=""
        data-label-all={labels.albumAll}
        data-label-empty={labels.albumEmpty}
        data-label-loading={labels.albumLoading}
        data-label-note-detail={labels.albumNoteDetail}
        data-label-month-suffix={monthSuffix}
        data-moments-path={momentsPath}
        data-locale-prefix={prefix}
      >
        <h1 class="qx-sr-only">{labels.albumTitle}</h1>

        <aside class="qx-album-sidebar" aria-label={labels.albumTitle} data-qx-album-years="">
          <div class="qx-album-year-row is-active">
            <button type="button" class="qx-album-year-btn is-active" data-qx-album-year="">
              <span>{labels.albumAll}</span>
              <span class="qx-album-year-count">{items.length}</span>
            </button>
          </div>
          {years.map((y) => (
            <div class="qx-album-year-row">
              <button type="button" class="qx-album-year-btn" data-qx-album-year={y.year}>
                <span>
                  {y.year}
                  {labels.albumYearSuffix}
                </span>
                <span class="qx-album-year-count">{y.count}</span>
              </button>
            </div>
          ))}
        </aside>

        <div class="qx-album-main">
          <div class="qx-album-masonry" data-qx-album-masonry="">
            {columns.map(
              (col) =>
                col.length > 0 && (
                  <div class="qx-album-col">
                    {col.map((item) => (
                      <AlbumCard item={item} labels={labels} />
                    ))}
                  </div>
                ),
            )}
          </div>
          <div class="qx-album-empty" data-qx-album-empty="" hidden={items.length > 0}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="3" />
              <circle cx="8.5" cy="8.5" r="1.6" />
              <path d="m21 15-4.5-4.5L6 21" />
            </svg>
            <p>{labels.albumEmpty}</p>
          </div>
        </div>

        <aside class="qx-album-month-nav" aria-label={labels.albumTitle} data-qx-album-month-nav="" />

        <div class="qx-lightbox" data-qx-lightbox="" hidden="" role="dialog" aria-modal="true" aria-label={labels.albumTitle}>
          <button type="button" class="qx-lightbox-close" data-qx-lightbox-close="" aria-label={labels.albumClose} title={labels.albumClose}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
          <div class="qx-lightbox-stage" data-qx-lightbox-stage="">
            <img class="qx-lightbox-img" data-qx-lightbox-img="" src="" alt="" draggable="false" />
          </div>
          <div class="qx-lightbox-toolbar">
            <button type="button" class="qx-lightbox-tool" data-qx-lightbox-out="" aria-label={labels.albumZoomOut} title={labels.albumZoomOut}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                <path d="M5 12h14" />
              </svg>
            </button>
            <span class="qx-lightbox-percent" data-qx-lightbox-percent="">100%</span>
            <button type="button" class="qx-lightbox-tool" data-qx-lightbox-in="" aria-label={labels.albumZoomIn} title={labels.albumZoomIn}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                <path d="M12 5v14M5 12h14" />
              </svg>
            </button>
            <button type="button" class="qx-lightbox-tool" data-qx-lightbox-reset="" aria-label={labels.albumLightboxHint} title={labels.albumLightboxHint}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M3 12a9 9 0 1 0 3-6.7" />
                <path d="M3 4v5h5" />
              </svg>
            </button>
          </div>
          <p class="qx-lightbox-hint">{labels.albumLightboxHint}</p>
        </div>

        <div class="qx-album-drawer-overlay" data-qx-album-drawer="" hidden="">
          <div class="qx-album-drawer-backdrop" data-qx-album-drawer-close="" />
          <aside class="qx-album-drawer" role="dialog" aria-modal="true" aria-label={labels.albumNoteDetail}>
            <header class="qx-album-drawer-head">
              <h2 class="qx-album-drawer-title">{labels.albumNoteDetail}</h2>
              <button type="button" class="qx-album-drawer-close" data-qx-album-drawer-close="" aria-label={labels.albumClose} title={labels.albumClose}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </header>
            <div class="qx-album-drawer-actions">
              <a class="qx-album-drawer-action" data-qx-album-drawer-open="" href={momentsPath} target="_blank" rel="noopener noreferrer" aria-label={labels.albumNoteDetail} title={labels.albumNoteDetail}>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M11 7H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-5" />
                  <path d="M10 14 20 4M15 4h5v5" />
                </svg>
              </a>
              <button type="button" class="qx-album-drawer-action" data-qx-album-drawer-share="" aria-label={labels.albumTitle} title={labels.albumTitle}>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <circle cx="6" cy="12" r="3" />
                  <circle cx="18" cy="6" r="3" />
                  <circle cx="18" cy="18" r="3" />
                  <path d="M8.7 10.7l6.6-3.4M8.7 13.3l6.6 3.4" />
                </svg>
              </button>
            </div>
            <div class="qx-album-drawer-body" data-qx-album-drawer-body="">
              <div class="qx-album-drawer-meta">
                <span data-qx-album-drawer-date="" />
                <span class="qx-album-drawer-dot" aria-hidden="true">·</span>
                <span data-qx-album-drawer-author="" />
              </div>
              <h3 class="qx-album-drawer-note-title" data-qx-album-drawer-note-title="" />
              <div class="qx-album-drawer-content markdown-body rin-prose" data-qx-album-drawer-content="" />
            </div>
          </aside>
        </div>
      </div>
    </BaseLayout>
  );
}
