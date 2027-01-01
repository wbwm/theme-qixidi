import type { ThemePageProps } from "@openrin/theme-sdk";
import { QixidiEssayComments } from "../components/QixidiComments.tsx";
import {
  EssayDetailHeading,
  EssayMetaBadges,
  essayHref,
} from "../components/EssayParts.tsx";
import { getEssayLabels } from "../essay-labels.ts";
import { BaseLayout } from "../layouts/BaseLayout.tsx";
import type { CommentDTO, EssayDetailViewModel } from "../types.ts";

export function EssayDetail({ model, slots, render }: ThemePageProps<EssayDetailViewModel>) {
  const { site, essay, initialComments, prefix } = model;
  const L = getEssayLabels(site.locale);
  if (!essay) {
    return (
      <BaseLayout
        site={site}
        render={render}
        headerActions={slots.headerActions}
        bodyClass="qx-essay-detail-page"
        title={L.empty}
      >
        <div class="qx-essay-empty">{L.empty}</div>
      </BaseLayout>
    );
  }
  const comments: CommentDTO[] = (initialComments ?? []).map((c) => ({
    id: c.id,
    entryId: essay.id,
    parentId: c.parentId,
    authorName: c.authorName,
    authorAvatar: c.authorAvatar,
    authorWebsite: c.authorWebsite,
    isRegisteredUser: c.isRegisteredUser,
    content: c.content,
    status: c.status as CommentDTO["status"],
    createdAt: c.createdAt,
  }));

  return (
    <BaseLayout
      site={site}
      render={render}
      headerActions={slots.headerActions}
      bodyClass="qx-essay-detail-page"
      title={essay.content.slice(0, 40)}
      canonicalPath={`/essays/${essay.id}`}
    >
      <div class="qx-essay-detail-wrap" data-qx-essay-detail-id={String(essay.id)}>
        <a class="qx-essay-back" href={essayHref(prefix, "/essays")}>
          {L.backToEssays}
        </a>
        <EssayDetailHeading essay={essay} prefix={prefix} />
        <EssayMetaBadges essay={essay} prefix={prefix} />
        <div class="qx-essay-detail-stats">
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
            <span data-qx-comment-count="">{comments.length}</span>
          </span>
        </div>
        <QixidiEssayComments site={site} essayId={essay.id} comments={comments} tz="Asia/Shanghai" />
      </div>
    </BaseLayout>
  );
}
