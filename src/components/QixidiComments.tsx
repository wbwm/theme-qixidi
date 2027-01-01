import type { ThemeSiteViewModel } from "@openrin/theme-sdk";
import { getQixidiLabels } from "../labels.ts";
import { formatRelativeTime } from "../lib/format-time.ts";
import type { CommentDTO } from "../types.ts";

interface Props {
  site: ThemeSiteViewModel;
  entryId: number;
  comments: readonly CommentDTO[];
  tz: string;
}

interface NoteProps {
  site: ThemeSiteViewModel;
  momentId: number;
  tz: string;
}

interface EssayProps {
  site: ThemeSiteViewModel;
  essayId: number;
  comments: readonly CommentDTO[];
  tz: string;
}

interface SectionConfig {
  kind: "entry" | "moment" | "essay";
  targetId: number;
  comments: readonly CommentDTO[];
  tz: string;
}

const EMOJI_GROUPS: Array<{ title: string; items: string[] }> = [
  { title: "常用", items: ["😀", "😂", "🤣", "😊", "😍", "🥰", "😘", "😎", "🤔", "😅", "😉", "😌", "🙃", "😢", "😭", "😤", "😡", "🥺", "😴", "🤗"] },
  { title: "手势", items: ["👍", "👎", "👏", "🙏", "🤝", "✌️", "👌", "🤞", "💪", "🫶", "👋", "🤟", "🙌", "👀"] },
  { title: "爱心", items: ["❤️", "🧡", "💛", "💚", "💙", "💜", "🖤", "🤍", "💔", "💕", "💖", "💗"] },
  { title: "庆祝", items: ["🎉", "🎊", "✨", "🔥", "💯", "🌟", "⭐", "🎁", "🥳", "🍺", "☕", "🌙"] },
];

function safeAvatar(raw: string | null | undefined): string {
  const t = String(raw ?? "").trim();
  if (!t) return "";
  if (t.startsWith("/") && !t.startsWith("//")) return t;
  if (/^https?:\/\//i.test(t)) return t;
  return "";
}

function safeWebsite(raw: string | null | undefined): string {
  const t = String(raw ?? "").trim();
  if (!t) return "";
  try {
    const url = new URL(t);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
}

function ReplyIcon() {
  return (
    <svg class="qx-tcs-btn-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M9 17 4 12l5-5" />
      <path d="M20 18v-2a4 4 0 0 0-4-4H4" />
    </svg>
  );
}

function ReplyButtonIcon() {
  return (
    <svg class="qx-tcs-reply-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M9 17 4 12l5-5" />
      <path d="M20 18v-2a4 4 0 0 0-4-4H4" />
    </svg>
  );
}

function CommentAvatar({ name, avatar, cls }: { name: string; avatar: string | null; cls: string }) {
  const src = safeAvatar(avatar);
  if (src) {
    return <img class={cls} src={src} alt={name} width="32" height="32" loading="lazy" decoding="async" referrerpolicy="no-referrer" />;
  }
  return (
    <span class={`${cls} qx-tcs-avatar-fallback`} aria-hidden="true">
      {(name.trim().charAt(0) || "?").toUpperCase()}
    </span>
  );
}

export function QixidiComments({ site, entryId, comments, tz }: Props) {
  return <CommentsSection site={site} config={{ kind: "entry", targetId: entryId, comments, tz }} />;
}

/** Moment comments rendered with the same article comment UI (.qx-tcs). */
export function QixidiNoteComments({ site, momentId, tz }: NoteProps) {
  return <CommentsSection site={site} config={{ kind: "moment", targetId: momentId, comments: [], tz }} />;
}

/** Essay comments rendered with the same article comment UI (.qx-tcs). */
export function QixidiEssayComments({ site, essayId, comments, tz }: EssayProps) {
  return <CommentsSection site={site} config={{ kind: "essay", targetId: essayId, comments, tz }} />;
}

function CommentsSection({ site, config }: { site: ThemeSiteViewModel; config: SectionConfig }) {
  const labels = getQixidiLabels(site.locale);
  const { kind, targetId, tz } = config;
  const isMoment = kind === "moment";
  const isEssay = kind === "essay";
  const all = config.comments ?? [];
  const ids = new Set(all.map((c) => c.id));
  const roots = all.filter((c) => c.parentId == null || !ids.has(c.parentId));
  const repliesOf = (rootId: number) => all.filter((c) => c.parentId != null && c.parentId === rootId);
  const total = all.length;

  const renderReply = (c: CommentDTO, rootId: number, idx: number) => {
    const website = safeWebsite(c.authorWebsite);
    return (
      <div class="qx-tcs-reply-item" data-comment-id={String(c.id)}>
        <CommentAvatar name={c.authorName} avatar={c.authorAvatar} cls="qx-tcs-reply-avatar" />
        <div class="qx-tcs-reply-content">
          <div class="qx-tcs-reply-header">
            <span class="qx-tcs-reply-author">
              {website ? (
                <a href={website} target="_blank" rel="noopener noreferrer">{c.authorName}</a>
              ) : (
                c.authorName
              )}
            </span>
            <time class="qx-tcs-reply-time" datetime={c.createdAt}>{formatRelativeTime(c.createdAt, tz)}</time>
          </div>
          <p class="qx-tcs-reply-text">{c.content}</p>
          <button type="button" class="qx-tcs-reply-action-btn" data-qx-reply-to={String(rootId)}>
            <ReplyIcon />
            {labels.commentReply}
          </button>
        </div>
      </div>
    );
  };

  return (
    <section
      class={isMoment || isEssay ? "qx-tcs-section qx-tcs-section--note" : "qx-tcs-section"}
      id={isMoment || isEssay ? `qx-comments-${targetId}` : "qx-comments"}
      data-qx-comments=""
      data-comment-kind={kind}
      data-entry-id={isMoment || isEssay ? undefined : String(targetId)}
      data-moment-id={isMoment ? String(targetId) : undefined}
      data-essay-id={isEssay ? String(targetId) : undefined}
      data-label-sent={labels.commentSent}
      data-label-pending={labels.commentPending}
      data-label-failed={labels.commentFailed}
      data-label-name={labels.commentNameRequired}
      data-label-reply={labels.commentReply}
      data-label-cancel={labels.commentCancelReply}
      aria-label={labels.commentsTitle}
    >
      <div class="qx-tcs-header">
        <h2 class="qx-tcs-title">
          <svg class="qx-tcs-title-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
          </svg>
          <span>
            {labels.commentsTitle} (<span data-qx-comment-count="">{total}</span>)
          </span>
        </h2>
      </div>

      <div class="qx-tcs-input-card">
        <div class="qx-tcs-replying-info" data-qx-reply-info="" hidden>
          <span class="qx-tcs-replying-label">{labels.commentReplyingLabel}</span>
          <span class="qx-tcs-replying-user" data-qx-reply-user="" />
          <span class="qx-tcs-replying-content" data-qx-reply-content="" />
          <button type="button" class="qx-tcs-cancel-reply-btn" data-qx-reply-cancel="" aria-label={labels.commentCancelReply}>
            <svg class="qx-tcs-cancel-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
        <input
          type="text"
          class="qx-tcs-name"
          data-qx-comment-name=""
          name="guestName"
          maxlength="64"
          autocomplete="nickname"
          placeholder={labels.commentNamePlaceholder}
          aria-label={labels.commentNamePlaceholder}
        />
        <textarea
          class="qx-tcs-textarea"
          data-qx-comment-input=""
          name="content"
          rows="4"
          maxlength={isMoment ? "2000" : "4000"}
          placeholder={labels.commentPlaceholder}
          aria-label={labels.commentPlaceholder}
        />
        <div class="qx-tcs-input-footer">
          <div class="qx-tcs-input-footer-left">
            <div class="qx-tcs-emoji-wrap">
              <button
                type="button"
                class="qx-tcs-emoji-btn"
                data-qx-emoji-btn=""
                aria-label={labels.commentEmoji}
                aria-haspopup="dialog"
                aria-expanded="false"
              >
                <span class="qx-tcs-emoji-trigger" aria-hidden="true">😊</span>
              </button>
              <div class="qx-tcs-emoji-picker" data-qx-emoji-picker="" role="dialog" aria-label={labels.commentEmoji} hidden>
                {EMOJI_GROUPS.map((group) => (
                  <div class="qx-tcs-emoji-category">
                    <div class="qx-tcs-emoji-category-title">{group.title}</div>
                    <div class="qx-tcs-emoji-list">
                      {group.items.map((emoji) => (
                        <button type="button" class="qx-tcs-emoji-item" data-qx-emoji-item="" data-emoji={emoji} aria-label={emoji}>
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <span class="qx-tcs-hint">{labels.commentHint}</span>
          </div>
          <button type="button" class="qx-tcs-submit-btn" data-qx-comment-submit="" disabled>
            {labels.commentSubmit}
          </button>
        </div>
      </div>

      <div class="qx-tcs-list" data-qx-comment-list="">
        {roots.map((c) => {
          const website = safeWebsite(c.authorWebsite);
          const replies = repliesOf(c.id);
          return (
            <div class="qx-tcs-item" data-comment-id={String(c.id)}>
              <CommentAvatar name={c.authorName} avatar={c.authorAvatar} cls="qx-tcs-avatar" />
              <div class="qx-tcs-content-wrapper">
                <div class="qx-tcs-meta">
                  <span class="qx-tcs-author">
                    {website ? (
                      <a href={website} target="_blank" rel="noopener noreferrer">{c.authorName}</a>
                    ) : (
                      c.authorName
                    )}
                  </span>
                  <time class="qx-tcs-time" datetime={c.createdAt}>{formatRelativeTime(c.createdAt, tz)}</time>
                </div>
                <p class="qx-tcs-text">{c.content}</p>
                {replies.length > 0 ? (
                  <div class="qx-tcs-reply-list">
                    {replies.map((r, i) => renderReply(r, c.id, i))}
                  </div>
                ) : null}
                <button type="button" class="qx-tcs-reply-btn" data-qx-reply-to={String(c.id)}>
                  <ReplyButtonIcon />
                  {labels.commentReply}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div class="qx-tcs-empty" data-qx-comment-empty="" hidden={total > 0}>
        <svg class="qx-tcs-empty-icon" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
        </svg>
        <p>{labels.commentEmpty}</p>
      </div>
      <p class="qx-tcs-status" data-qx-comment-status="" role="status" aria-live="polite" />
    </section>
  );
}
