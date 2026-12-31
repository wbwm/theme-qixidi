import { buildLocalizedPath } from "@openrin/i18n/routing";
import { RawHtml, RinEmptyState, type ThemePageProps } from "@openrin/theme-sdk";
import { QixidiPageHeading } from "../components/QixidiPageHeading.tsx";
import { getQixidiLabels } from "../labels.ts";
import { BaseLayout } from "../layouts/BaseLayout.tsx";
import type { FriendsPageSlots, FriendsPageViewModel } from "../types.ts";

export function Friends({ model, slots, render }: ThemePageProps<FriendsPageViewModel, FriendsPageSlots>) {
  const { site, friends } = model;
  const labels = getQixidiLabels(site.locale);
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
          <span class="qx-fl-avatar">
            <img
              src={friend.avatarUrl}
              alt={friend.name}
              width="40"
              height="40"
              loading="lazy"
              decoding="async"
              referrerpolicy="no-referrer"
            />
          </span>
          <span class="qx-fl-body">
            <span class="qx-fl-name">{friend.name}</span>
            {friend.description ? <span class="qx-fl-desc">{friend.description}</span> : null}
          </span>
          <svg class="qx-fl-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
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
      title={labels.friendsTitle}
      description={labels.friendsSubtitle}
      bodyClass="qx-page-friends"
    >
      <div class="qx-page">
        <QixidiPageHeading
          title={labels.friendsTitle}
          count={`共 ${friends.length} 位`}
          action={<span class="qx-head-apply">{applyNode}</span>}
        />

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

        <section class="qx-friend-notice">
          <div class="qx-friend-notice-head">
            <h2>{site.t("friends.applyTitle")}</h2>
            <div>{slots.friendApply ? slots.friendApply : null}</div>
          </div>
          {hasNotice ? (
            <div class="qx-friend-notice-body rin-prose">
              <RawHtml html={noticeHtml} />
            </div>
          ) : null}
        </section>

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
