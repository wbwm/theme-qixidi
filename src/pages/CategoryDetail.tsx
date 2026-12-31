import { buildLocalizedPath } from "@openrin/i18n/routing";
import { RinEmptyState, type ThemePageProps } from "@openrin/theme-sdk";
import { QixidiPagination } from "../components/QixidiPagination.tsx";
import { QixidiPostList } from "../components/QixidiPostList.tsx";
import { QixidiSidebar } from "../components/QixidiSidebar.tsx";
import { QixidiTabBar } from "../components/QixidiTabBar.tsx";
import { getQixidiLabels } from "../labels.ts";
import { readSettingBool } from "../lib/settings.ts";
import { BaseLayout } from "../layouts/BaseLayout.tsx";
import type { CategoryDetailPageViewModel } from "../types.ts";

export function CategoryDetail({
  model,
  slots,
  render,
}: ThemePageProps<CategoryDetailPageViewModel>) {
  const { site, category, ancestors, children, entries, total, page, pageSize } = model;
  const labels = getQixidiLabels(site.locale);
  const showSidebar = readSettingBool(site, "showSidebar", true);
  const totalPages = Math.max(1, Math.ceil(total / Math.max(1, pageSize)));
  const startIndex = Math.max(0, (page - 1) * pageSize);

  const sidebar = showSidebar ? (
    <QixidiSidebar site={site} totalPosts={total} entries={entries} />
  ) : null;

  const renderChildren = children.length > 0 ? (
    <div class="qx-cat-children">
      {children.map((child) => (
        <a
          class="qx-cat-child"
          href={buildLocalizedPath(`/categories/${child.slug}`, site.locale, site.defaultLocale)}
        >
          <span>{child.name}</span>
          <span class="qx-term-count">{labels.postCount(child.postCount ?? 0)}</span>
        </a>
      ))}
    </div>
  ) : null;

  const renderAncestors = ancestors.length > 0 ? (
    <div class="qx-cat-ancestors">
      {ancestors.map((ancestor) => (
        <a
          class="qx-cat-child"
          href={buildLocalizedPath(`/categories/${ancestor.slug}`, site.locale, site.defaultLocale)}
        >
          <span>{ancestor.name}</span>
        </a>
      ))}
    </div>
  ) : null;

  return (
    <BaseLayout
      site={site}
      render={render}
      headerActions={slots.headerActions}
      sidebar={sidebar}
      title={category.name}
      description={category.description || undefined}
      bodyClass="qx-page-home qx-page-category"
    >
      <QixidiTabBar site={site} activeSlug={category.slug} />

      <div class="qx-category-page" data-qx-category-page="">
        <h1 class="qx-sr-only">{labels.categoryPostsTitle}</h1>

        <div class="qx-custom-tabs" role="tablist" aria-label={labels.categoryPostsTitle} data-qx-cat-tabs="">
          <button
            type="button"
            class="qx-tab-button is-active"
            role="tab"
            aria-selected="true"
            data-qx-cat-tab="latest"
          >
            {labels.latestTab}
          </button>
          <button
            type="button"
            class="qx-tab-button"
            role="tab"
            aria-selected="false"
            data-qx-cat-tab="recommended"
          >
            {labels.recommendedTab}
          </button>
        </div>

        {renderAncestors}
        {renderChildren}

        {entries.length === 0 ? (
          <RinEmptyState title={labels.emptyPosts} />
        ) : (
          <QixidiPostList
            site={site}
            entries={entries}
            id="qx-feed"
            startIndex={startIndex}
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
            basePath: `/categories/${category.slug}`,
            locale: site.locale,
            defaultLocale: site.defaultLocale,
          }}
        />
      </div>
    </BaseLayout>
  );
}
