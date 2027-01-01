import { RawHtml, type ThemePageProps } from "@openrin/theme-sdk";
import { QixidiNoteComments } from "../components/QixidiComments.tsx";
import { getQixidiLabels } from "../labels.ts";
import {
  formatDateTimeInTz,
  getDatePartsInTz,
  monthShortEn,
  resolveSiteTimeZone,
} from "../lib/format-time.ts";
import { getUiText } from "../lib/text.ts";
import { BaseLayout } from "../layouts/BaseLayout.tsx";
import type { MomentDetailViewModel } from "../types.ts";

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

function noteHeading(contentMd: string, createdAt: string, tz: string): string {
  for (const line of (contentMd || "").split(/\r?\n/)) {
    const t = line.trim();
    if (!t || /^!\[/.test(t)) continue;
    const plain = stripInlineMd(t);
    if (plain) return plain;
  }
  return "小记";
}

function stripLeadingTitle(html: string, title: string): string {
  const m = html.match(/^\s*<p>([\s\S]*?)<\/p>/);
  if (!m) return html;
  if (stripInlineMd(m[1] ?? "") === title) return html.slice(m[0].length).trim();
  return html;
}

function authorInitial(name: string): string {
  const trimmed = (name || "").trim();
  return trimmed ? trimmed.charAt(0).toUpperCase() : "?";
}

export function MomentDetail({ model, slots, render }: ThemePageProps<MomentDetailViewModel>) {
  const { site, prefix, moment, author, prevId, nextId } = model;
  const labels = getQixidiLabels(site.locale);
  const ui = getUiText(site.locale);
  const tz = resolveSiteTimeZone(site);
  const detailPath = moment ? `${prefix}/moments/${moment.id}` : `${prefix}/moments`;
  const momentsPath = `${prefix}/moments`;

  if (!moment) {
    return (
      <BaseLayout site={site} render={render} headerActions={slots.headerActions} title={ui.moments} bodyClass="qx-page-moments">
        <div class="qx-notes-empty">
          <p>这条动态不存在或已被删除。</p>
          <a class="qx-album-link" href={momentsPath}>返回时光小记</a>
        </div>
      </BaseLayout>
    );
  }

  const date = getDatePartsInTz(moment.createdAt, tz);
  const title = noteHeading(moment.contentMd, moment.createdAt, tz);
  const day = date?.day ?? "";
  const mon = date?.month ? monthShortEn(date.month) : "";
  const year = date?.year ?? "";
  const timeText = formatDateTimeInTz(moment.createdAt, tz);
  let html = stripLeadingTitle(moment.renderedHtml || "", title);
  if (moment.media.length > 0) {
    html += moment.media
      .map((url) => `<p><img src="${url}" alt="" loading="lazy" decoding="async"></p>`)
      .join("");
  }
  html = html.replace(INLINE_MEDIA_RE, "$1");
  const authorName = author?.displayName || site.siteName;
  const avatarUrl = author?.avatarUrl || "";

  return (
    <BaseLayout
      site={site}
      render={render}
      headerActions={slots.headerActions}
      title={title}
      description={title}
      bodyClass="qx-page-moments qx-page-moment-detail"
      canonicalPath={`/moments/${moment.id}`}
    >
      <div class="qx-notes-page" data-qx-notes="">
        <div class="qx-notes-container">
          <section class="qx-notes-list-wrap" aria-label={ui.moments}>
            <div class="qx-notes-list">
              <div class="qx-notes-list-head">
                <div class="qx-notes-head-left">
                  <h1 class="qx-notes-title">{ui.moments}</h1>
                </div>
              </div>
              <div class="qx-notes-scroll">
                <div class="qx-month-group">
                  <div class="qx-month-head"><span>动态详情</span></div>
                  <a class="qx-note-item is-active" href={detailPath}>
                    <span class="qx-note-date">{day}</span>
                    <span class="qx-note-title"><span class="qx-note-title-text">{title}</span></span>
                  </a>
                </div>
                <div class="qx-month-group">
                  <div class="qx-month-head"><span>导航</span></div>
                  <a class="qx-note-item" href={momentsPath}>
                    <span class="qx-note-title"><span class="qx-note-title-text">← 返回时光小记</span></span>
                  </a>
                  {nextId ? (
                    <a class="qx-note-item" href={`${prefix}/moments/${nextId}`}>
                      <span class="qx-note-title"><span class="qx-note-title-text">← 更早一条</span></span>
                    </a>
                  ) : null}
                  {prevId ? (
                    <a class="qx-note-item" href={`${prefix}/moments/${prevId}`}>
                      <span class="qx-note-title"><span class="qx-note-title-text">较新一条 →</span></span>
                    </a>
                  ) : null}
                </div>
              </div>
            </div>
          </section>

          <section class="qx-notes-detail-wrap" aria-live="polite">
            <article
              class="qx-note-detail is-active"
              data-qx-note-detail={String(moment.id)}
              id={`note-${moment.id}`}
            >
              <div class="qx-detail-actions">
                <div class="qx-actions-left" />
                <div class="qx-actions-right">
                  <a
                    class="qx-detail-btn"
                    href={momentsPath}
                    title="返回动态列表"
                    aria-label="返回动态列表"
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
                    data-qx-share-url={detailPath}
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
                      {avatarUrl ? (
                        <img class="qx-detail-avatar" src={avatarUrl} alt="" width="22" height="22" loading="lazy" />
                      ) : (
                        <span class="qx-detail-avatar qx-detail-avatar--fallback" aria-hidden="true">
                          {authorInitial(authorName)}
                        </span>
                      )}
                      <span>{authorName}</span>
                    </span>
                  </div>
                  <h1 class="qx-detail-title">{title}</h1>
                  <time class="qx-detail-time" datetime={moment.createdAt}>{timeText}</time>
                </header>
                {html ? (
                  <div class="qx-detail-body">
                    <div class="markdown-body rin-prose">
                      <RawHtml html={html} />
                    </div>
                  </div>
                ) : null}
              </div>

              <div class="qx-detail-footer">
                <button
                  type="button"
                  class="qx-like"
                  data-qx-like={`moment-${moment.id}`}
                  data-base-count="0"
                  title="点赞"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M19.5 13.6 12 21l-7.5-7.4A5 5 0 1 1 12 7a5 5 0 1 1 7.5 6.6Z" />
                  </svg>
                  <span class="qx-like-count">0</span>
                </button>
              </div>

              <QixidiNoteComments site={site} momentId={moment.id} tz={tz} />
            </article>
          </section>
        </div>
      </div>
    </BaseLayout>
  );
}
