import { buildLocalizedPath } from "@openrin/i18n/routing";
import { buildPaginationHref, type ThemePageProps } from "@openrin/theme-sdk";
import { QixidiPagination } from "../components/QixidiPagination.tsx";
import { QixidiPostList } from "../components/QixidiPostList.tsx";
import { QixidiSidebar } from "../components/QixidiSidebar.tsx";
import { QixidiTabBar } from "../components/QixidiTabBar.tsx";
import { getQixidiLabels } from "../labels.ts";
import { readSettingBool, readSettingString } from "../lib/settings.ts";
import { BaseLayout } from "../layouts/BaseLayout.tsx";
import type { HomePageViewModel } from "../types.ts";

export function Home({ model, slots, render }: ThemePageProps<HomePageViewModel>) {
  const { site, entries, total, page, pageSize } = model;
  const labels = getQixidiLabels(site.locale);
  const showSidebar = readSettingBool(site, "showSidebar", true);
  const mode = readSettingString(site, "homeMode", "auto");
  const totalPages = Math.max(1, Math.ceil(total / Math.max(1, pageSize)));
  const startIndex = Math.max(0, (page - 1) * pageSize);
  const nextHref = page < totalPages
    ? buildPaginationHref(page + 1, { basePath: "/", locale: site.locale, defaultLocale: site.defaultLocale })
    : "";

  const sidebar = showSidebar ? (
    <QixidiSidebar site={site} totalPosts={total} entries={entries} />
  ) : null;

  return (
    <BaseLayout
      site={site}
      render={render}
      headerActions={slots.headerActions}
      sidebar={sidebar}
      bodyClass="qx-page-home"
    >
      {!site.initialized ? (
        <div class="qx-setup-banner">
          <h2>{site.t("entry.setupBannerTitle")}</h2>
          {site.embeddedAdminEnabled ? (
            <a class="qx-btn qx-btn-primary" href="/admin/setup">
              {site.t("entry.setupBannerAction")}
            </a>
          ) : null}
        </div>
      ) : null}

      <QixidiTabBar site={site} />

      <div class="qx-home-page">
        <QixidiPostList
          site={site}
          entries={entries}
          id="qx-feed"
          startIndex={startIndex}
          emptyTitle={site.t("entry.emptyPosts")}
          numbered
          showExcerpt
          showCover
        />

        {mode === "auto" ? (
          totalPages > 1 && page < totalPages ? (
            <div
              class="qx-feed-load"
              data-qx-feed-next={nextHref}
              data-qx-loading-label={labels.feedLoading}
              data-qx-end-label={labels.feedEnd}
              data-qx-error-label={labels.feedError}
              aria-live="polite"
            >
              <span class="qx-feed-load-spinner" aria-hidden="true" />
              <span class="qx-feed-load-text">{labels.feedLoading}</span>
            </div>
          ) : (
            <div class="qx-feed-end" aria-hidden="true">{labels.feedEnd}</div>
          )
        ) : (
          <QixidiPagination
            page={page}
            totalPages={totalPages}
            prevLabel={labels.prevPage}
            nextLabel={labels.nextPage}
            hrefTarget={{ basePath: "/", locale: site.locale, defaultLocale: site.defaultLocale }}
          />
        )}
      </div>
    </BaseLayout>
  );
}
