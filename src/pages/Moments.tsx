import { buildLocalizedPath } from "@openrin/i18n/routing";
import { RawHtml, RinEmptyState, type ThemePageProps } from "@openrin/theme-sdk";
import { QixidiNoteComments } from "../components/QixidiComments.tsx";
import { getQixidiLabels } from "../labels.ts";
import {
  formatDateTimeInTz,
  getDatePartsInTz,
  formatMonthDayInTz,
  monthShortEn,
  resolveSiteTimeZone,
} from "../lib/format-time.ts";
import { getUiText } from "../lib/text.ts";
import { BaseLayout } from "../layouts/BaseLayout.tsx";
import type { MomentsPageViewModel, MomentDTO } from "../types.ts";

const INLINE_MEDIA_RE = /<p>\s*((?:<img\b[^>]*>\s*)+)<\/p>/g;

function stripInlineMd(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#>*_`~\-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function noteHeading(moment: MomentDTO, tz: string): string {
  const lines = (moment.contentMd || "").split(/\r?\n/);
  for (const line of lines) {
    const t = line.trim();
    if (!t) continue;
    if (/^!\[/.test(t)) continue;
    const plain = stripInlineMd(t);
    if (plain) return plain;
  }
  return `小记 · ${formatMonthDayInTz(moment.createdAt, tz)}`;
}

function stripLeadingTitle(html: string, title: string): string {
  const m = html.match(/^\s*<p>([\s\S]*?)<\/p>/);
  if (!m) return html;
  const plain = stripInlineMd(m[1] ?? "");
  if (plain === title) return html.slice(m[0].length).trim();
  return html;
}

function hasRichBody(moment: MomentDTO): boolean {
  return /<img\b|<pre\b|<ul\b|<ol\b|<blockquote\b|<h[1-6]\b|<table\b/.test(moment.renderedHtml);
}

function authorInitial(name: string): string {
  const trimmed = (name || "").trim();
  return trimmed ? trimmed.charAt(0).toUpperCase() : "?";
}

interface NoteView {
  moment: MomentDTO;
  title: string;
  html: string;
  date: ReturnType<typeof getDatePartsInTz>;
  monthLabel: string;
  monthDay: string;
  rich: boolean;
}

export function Moments({ model, slots, render }: ThemePageProps<MomentsPageViewModel>) {
  const { site, moments } = model;
  const labels = getQixidiLabels(site.locale);
  const ui = getUiText(site.locale);
  const tz = resolveSiteTimeZone(site);
  const total = model.total ?? moments.length;
  const pageSize = Math.max(1, model.pageSize ?? 20);

  const sorted = [...moments].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  const notes: NoteView[] = sorted.map((moment) => {
    const date = getDatePartsInTz(moment.createdAt, tz);
    const title = noteHeading(moment, tz);
    let html = stripLeadingTitle(moment.renderedHtml || "", title);
    if (moment.media.length > 0) {
      const imgs = moment.media
        .map((url) => `<p><img src="${url}" alt="" loading="lazy" decoding="async"></p>`)
        .join("");
      html = html + imgs;
    }
    const rich = hasRichBody(moment);
    const monthLabel = date ? `${date.year}年${Number.parseInt(date.month, 10)}月` : "";
    const monthDay = formatMonthDayInTz(moment.createdAt, tz);
    return { moment, title, html: html.replace(INLINE_MEDIA_RE, "$1"), date, monthLabel, monthDay, rich };
  });

  const groups: Array<{ key: string; label: string; items: NoteView[] }> = [];
  for (const note of notes) {
    const key = note.date ? `${note.date.year}-${note.date.month}` : "unknown";
    let group = groups.find((g) => g.key === key);
    if (!group) {
      group = { key, label: note.monthLabel || "小记", items: [] };
      groups.push(group);
    }
    group.items.push(note);
  }

  const firstId = notes[0]?.moment.id;
  const hasCode = moments.some((m) => m.renderedHtml.includes("<pre"));
  const hasMath = moments.some(
    (m) => m.renderedHtml.includes("data-rin-math=") || m.renderedHtml.includes('class="katex'),
  );
  const hasProseImages = moments.some((m) => m.media.length > 0 || m.renderedHtml.includes("<img"));

  return (
    <BaseLayout
      site={site}
      render={render}
      headerActions={slots.headerActions}
      title={ui.moments}
      description={labels.momentsSubtitle}
      bodyClass="qx-page-moments"
    >
      {notes.length === 0 ? (
        <div class="qx-notes-empty">
          <RinEmptyState title={site.t("moments.empty")} />
        </div>
      ) : (
        <div
          class="qx-notes-page"
          data-qx-notes=""
          data-qx-notes-api="/api/v1/moments"
          data-qx-notes-total={String(total)}
          data-qx-notes-page-size={String(pageSize)}
          data-qx-notes-loaded={String(notes.length)}
          data-qx-tz={tz}
        >
          <div class="qx-notes-container">
            <section class="qx-notes-list-wrap" aria-label={ui.moments}>
              <div class="qx-notes-list">
                <div class="qx-notes-list-head">
                  <div class="qx-notes-head-left">
                    <h1 class="qx-notes-title">{ui.moments}</h1>
                    <a
                      class="qx-album-link"
                      href={buildLocalizedPath("/archive", site.locale, site.defaultLocale)}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <rect x="4" y="4" width="16" height="16" rx="3" />
                        <path d="M4 15l4-4a3 5 0 0 1 3 0l5 5" />
                        <path d="M14 14l1-1a3 5 0 0 1 3 0l2 2" />
                        <circle cx="15" cy="8.5" r="1" />
                      </svg>
                      <span>小记归档</span>
                      <svg class="qx-album-arrow" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </svg>
                    </a>
                  </div>
                  <span class="qx-notes-count">共 {total} 篇</span>
                </div>

                <div class="qx-notes-scroll">
                  {groups.map((group) => (
                    <div class="qx-month-group">
                      <div class="qx-month-head">
                        <span>{group.label}</span>
                        <span class="qx-month-count">「{labels.postCount(group.items.length)}」</span>
                      </div>
                      {group.items.map((note) => {
                        const id = String(note.moment.id);
                        const active = note.moment.id === firstId;
                        return (
                          <a
                            class={active ? "qx-note-item is-active" : "qx-note-item"}
                            href={`#note-${id}`}
                            data-qx-note-id={id}
                            data-qx-note-path={`/moments#note-${id}`}
                          >
                            <span class="qx-note-date">{note.monthDay}</span>
                            <span class="qx-note-title">
                              <span class="qx-note-title-text">{note.title}</span>
                              {note.rich ? (
                                <svg class="qx-note-doc" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                  <path d="M14 2v6h6M8 13h8M8 17h8" />
                                </svg>
                              ) : null}
                            </span>
                          </a>
                        );
                      })}
                    </div>
                  ))}
                  {notes.length < total ? (
                    <div class="qx-notes-load-more" data-qx-notes-more="">
                      <svg class="qx-notes-load-spinner" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                        <path d="M21 12a9 9 0 1 1-6.2-8.56" />
                      </svg>
                      <span class="qx-notes-load-text">加载中…</span>
                    </div>
                  ) : null}
                </div>
              </div>
            </section>

            <section class="qx-notes-detail-wrap" aria-live="polite">
              {notes.map((note, idx) => {
                const id = String(note.moment.id);
                const active = idx === 0;
                const day = note.date?.day ?? "";
                const mon = note.date?.month ? monthShortEn(note.date.month) : "";
                const year = note.date?.year ?? "";
                const timeText = formatDateTimeInTz(note.moment.createdAt, tz);
                return (
                  <article
                    class={active ? "qx-note-detail is-active" : "qx-note-detail"}
                    data-qx-note-detail={id}
                    data-qx-path={`/moments#note-${id}`}
                    id={`note-${id}`}
                    hidden={!active}
                  >
                    <div class="qx-detail-actions">
                      <div class="qx-actions-left" />
                      <div class="qx-actions-right">
                        <a
                          class="qx-detail-btn"
                          href={`/moment/${id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="在新窗口打开"
                          aria-label="在新窗口打开"
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="M11 7H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-5" />
                            <path d="M10 14 20 4M15 4h5v5" />
                          </svg>
                        </a>
                        <button
                          type="button"
                          class="qx-detail-btn"
                          data-qx-share=""
                          data-qx-share-url={`/moment/${id}`}
                          title="分享"
                          aria-label="分享"
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <circle cx="6" cy="12" r="3" />
                            <circle cx="18" cy="6" r="3" />
                            <circle cx="18" cy="18" r="3" />
                            <path d="M8.7 10.7l6.6-3.4M8.7 13.3l6.6 3.4" />
                          </svg>
                        </button>
                      </div>
                    </div>

                    <div class="qx-detail-content">
                      <header class="qx-detail-header">
                        <div class="qx-detail-meta">
                          <div class="qx-detail-date">
                            <span class="qx-date-day">{day}</span>
                            <span class="qx-date-month">{mon}</span>
                            <span class="qx-date-year">{year}</span>
                          </div>
                          <span class="qx-detail-divider" aria-hidden="true">·</span>
                          <span class="qx-detail-author">
                            {note.moment.authorAvatar ? (
                              <img class="qx-detail-avatar" src={note.moment.authorAvatar} alt="" width="22" height="22" loading="lazy" />
                            ) : (
                              <span class="qx-detail-avatar qx-detail-avatar--fallback" aria-hidden="true">
                                {authorInitial(note.moment.authorName)}
                              </span>
                            )}
                            <span>{note.moment.authorName || site.siteName}</span>
                          </span>
                        </div>
                        <h1 class="qx-detail-title">{note.title}</h1>
                        <time class="qx-detail-time" datetime={note.moment.createdAt}>{timeText}</time>
                      </header>
                      {note.html ? (
                        <div class="qx-detail-body">
                          <div class="markdown-body rin-prose">
                            <RawHtml html={note.html} />
                          </div>
                        </div>
                      ) : null}
                    </div>

                    <div class="qx-detail-footer">
                      <button
                        type="button"
                        class="qx-like"
                        data-qx-like={`moment-${id}`}
                        data-base-count="0"
                        title="点赞"
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                          <path d="M19.5 13.6 12 21l-7.5-7.4A5 5 0 1 1 12 7a5 5 0 1 1 7.5 6.6Z" />
                        </svg>
                        <span class="qx-like-count">0</span>
                      </button>
                    </div>

                    <QixidiNoteComments site={site} momentId={note.moment.id} tz={tz} />
                  </article>
                );
              })}
            </section>
          </div>

          {hasCode || hasMath || hasProseImages ? (
            <div
              hidden
              data-rin-prose-enhance=""
              data-copy-label={site.t("entry.copyCode")}
              data-copied-label={site.t("entry.copiedCode")}
              data-has-code={hasCode}
              data-has-math={hasMath}
              data-has-mermaid="false"
              data-has-images={hasProseImages}
            />
          ) : null}
        </div>
      )}
    </BaseLayout>
  );
}
