import { RinEmptyState, type ThemePageProps } from "@openrin/theme-sdk";
import { QixidiPagination } from "../components/QixidiPagination.tsx";
import { QixidiPostList } from "../components/QixidiPostList.tsx";
import { QixidiSidebar } from "../components/QixidiSidebar.tsx";
import { QixidiTabBar } from "../components/QixidiTabBar.tsx";
import { getQixidiLabels } from "../labels.ts";
import { readSettingBool } from "../lib/settings.ts";
import { BaseLayout } from "../layouts/BaseLayout.tsx";
import type { TagDetailPageViewModel } from "../types.ts";

export function TagDetail({ model, slots, render }: ThemePageProps<TagDetailPageViewModel>) {
  const { site, tagName, tagSlug, entries } = model;
  const labels = getQixidiLabels(site.locale);
  const total = model.total ?? entries.length;
  const page = model.page ?? 1;
  const pageSize = model.pageSize ?? 10;
  const totalPages = Math.max(1, Math.ceil(total / Math.max(1, pageSize)));
  const sidebar = readSettingBool(site, "showSidebar", true) ? (
    <QixidiSidebar site={site} totalPosts={total} entries={entries} />
  ) : null;

  return (
    <BaseLayout
      site={site}
      render={render}
      headerActions={slots.headerActions}
      sidebar={sidebar}
      title={site.t("tags.detailTitle", { tag: tagName })}
      bodyClass="qx-page-home qx-page-tag"
    >
      <QixidiTabBar site={site} />

      <div class="qx-label-page">
        <div class="qx-bm-page-header">
          <h1 class="qx-bm-page-title"># {tagName}</h1>
          <p class="qx-bm-page-count">{labels.postCount(total)}</p>
        </div>

        {entries.length === 0 ? (
          <RinEmptyState title={site.t("tags.emptyDetail")} />
        ) : (
          <QixidiPostList
            site={site}
            entries={entries}
            id="qx-feed"
            startIndex={(page - 1) * pageSize}
            numbered
            showExcerpt
            showCover
          />
        )}

        <QixidiPagination
          page={page}
          totalPages={totalPages}
          prevLabel={labels.prevPage}
          nextLabel={labels.nextPage}
          hrefTarget={{
            basePath: `/tags/${encodeURIComponent(tagSlug)}`,
            locale: site.locale,
            defaultLocale: site.defaultLocale,
          }}
        />
      </div>
    </BaseLayout>
  );
}
