import { buildLocalizedPath } from "@openrin/i18n/routing";
import { RawHtml, RinEmptyState, type ThemePageProps } from "@openrin/theme-sdk";
import { QixidiSidebar } from "../components/QixidiSidebar.tsx";
import { getQixidiLabels } from "../labels.ts";
import { readSettingBool } from "../lib/settings.ts";
import { BaseLayout } from "../layouts/BaseLayout.tsx";
import type { FriendsPageSlots, FriendsPageViewModel } from "../types.ts";

export function Friends({ model, slots, render }: ThemePageProps<FriendsPageViewModel, FriendsPageSlots>) {
  const { site, friends } = model;
  const labels = getQixidiLabels(site.locale);
  const sidebar = readSettingBool(site, "showSidebar", true) ? (
    <QixidiSidebar site={site} totalPosts={0} />
  ) : null;
  const noticeHtml = model.noticeHtml?.trim() ?? "";
  const hasNotice = noticeHtml.length > 0;
  const available = friends.filter((f) => f.healthStatus !== "unreachable");
  const away = friends.filter((f) => f.healthStatus === "unreachable");
  const guestbookHref = buildLocalizedPath("/guestbook", site.locale, site.defaultLocale);
  const applyNode = slots.friendApply ? (
    slots.friendApply
  ) : (
    <a class="qx-content-link" href={guestbookHref}>{labels.guestbookTitle}</a>
  );

  const renderCards = (list: typeof friends) => (
    <div class="qx-fl-grid">
      {list.map((friend) => (
        <a
          class="qx-fl-card"
          href={friend.siteUrl}
          target="_blank"
          rel="noopener noreferrer"
          title={friend.description || friend.name}
        >
          <span class="qx-fl-card-avatar">
            {friend.avatarUrl ? (
              <img
                src={friend.avatarUrl}
                alt={friend.name}
                width="52"
                height="52"
                loading="lazy"
                decoding="async"
                referrerpolicy="no-referrer"
              />
            ) : (
              <span class="qx-fl-card-avatar-placeholder" aria-hidden="true">{(friend.name || "?").trim().charAt(0)}</span>
            )}
          </span>
          <span class="qx-fl-card-body">
            <span class="qx-fl-card-name">{friend.name}</span>
            {friend.description ? <span class="qx-fl-card-desc">{friend.description}</span> : null}
          </span>
          <svg class="qx-fl-card-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M7 17 17 7M9 7h8v8" />
          </svg>
        </a>
      ))}
    </div>
  );

  return (
    <BaseLayout
      site={site}
      render={render}
      headerActions={slots.headerActions}
      sidebar={sidebar}
      title={labels.friendsTitle}
      description={labels.friendsSubtitle}
      bodyClass="qx-page-friends"
    >
      <div class="qx-fl-page">
        <div class="qx-fl-tabs" role="tablist" data-qx-fl-tabs="">
          <button
            type="button"
            class="qx-bm-tab is-active"
            role="tab"
            aria-selected="true"
            data-qx-fl-tab="list"
          >
            {labels.friendsTabList}
          </button>
          <button
            type="button"
            class="qx-bm-tab"
            role="tab"
            aria-selected="false"
            data-qx-fl-tab="apply"
          >
            {labels.friendsTabApply}
          </button>
        </div>

        <div class="qx-fl-panel" data-qx-fl-panel="list">
          {friends.length === 0 ? (
            <RinEmptyState title={site.t("friends.empty")} />
          ) : (
            <>
              {available.length > 0 ? renderCards(available) : null}
              {away.length > 0 ? (
                <>
                  <h2 class="qx-section-title">{labels.awayHeading}</h2>
                  {renderCards(away)}
                </>
              ) : null}
            </>
          )}
        </div>

        <div class="qx-fl-panel" data-qx-fl-panel="apply" hidden>
          <section class="qx-friend-notice">
            <div class="qx-friend-notice-head">
              <h2>{site.t("friends.applyTitle")}</h2>
              <div>{applyNode}</div>
            </div>
            {hasNotice ? (
              <div class="qx-friend-notice-body rin-prose">
                <RawHtml html={noticeHtml} />
              </div>
            ) : null}
          </section>
        </div>

        <section
          class="qx-friends-feed"
          data-qx-friend-feed=""
          data-api="/api/v1/friend-circle/channels/circle/items"
          data-page-size="10"
          data-updated-template={labels.friendsFeedUpdated("{time}")}
          aria-label={labels.friendsFeedTitle}
        >
          <h2 class="qx-section-title qx-friends-feed-title">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M4 11a9 9 0 0 1 9 9" />
              <path d="M4 4a16 16 0 0 1 16 16" />
              <circle cx="5" cy="19" r="1" />
            </svg>
            <span>{labels.friendsFeedTitle}</span>
          </h2>
          <div class="qx-friends-feed-loading" data-qx-friends-feed-loading="">{labels.friendsFeedLoading}</div>
          <div class="qx-friends-feed-error is-hidden" data-qx-friends-feed-error="">
            <p>{labels.friendsFeedError}</p>
            <button type="button" class="qx-btn" data-qx-friends-feed-retry="">{labels.friendsFeedRetry}</button>
          </div>
          <div class="qx-friends-feed-grid" data-qx-friends-feed-grid="" />
          <div class="qx-friends-feed-more is-hidden" data-qx-friends-feed-more="">
            <button type="button" class="qx-btn" data-qx-friends-feed-more-btn="">{labels.friendsFeedLoadMore}</button>
          </div>
          <div class="qx-friends-feed-updated" data-qx-friends-feed-updated="" />
        </section>
      </div>
    </BaseLayout>
  );
}
