import { buildLocalizedPath } from "@openrin/i18n/routing";
import { Icon, RinEmptyState, type ThemePageProps } from "@openrin/theme-sdk";
import { ChevronRight, Folder } from "lucide";
import { QixidiPageHeading } from "../components/QixidiPageHeading.tsx";
import { QixidiPagination } from "../components/QixidiPagination.tsx";
import { QixidiPostList } from "../components/QixidiPostList.tsx";
import { getQixidiLabels } from "../labels.ts";
import { BaseLayout } from "../layouts/BaseLayout.tsx";
import type { CategoryDetailPageViewModel } from "../types.ts";

export function CategoryDetail({
  model,
  slots,
  render,
}: ThemePageProps<CategoryDetailPageViewModel>) {
  const { site, category, ancestors, children, entries, total, page, pageSize } = model;
  const labels = getQixidiLabels(site.locale);
  const totalPages = Math.max(1, Math.ceil(total / Math.max(1, pageSize)));
  const allCategoriesHref = buildLocalizedPath("/categories", site.locale, site.defaultLocale);

  return (
    <BaseLayout
      site={site}
      render={render}
      headerActions={slots.headerActions}
      title={category.name}
      description={category.description || undefined}
      bodyClass="qx-page-category"
    >
      <div class="qx-page">
        <nav aria-label="Breadcrumb" class="qx-breadcrumb">
          <a class="qx-content-link" href={allCategoriesHref}>{labels.allCategories}</a>
          {ancestors.map((ancestor) => (
            <>
              <Icon icon={ChevronRight} size={13} />
              <a
                class="qx-content-link"
                href={buildLocalizedPath(`/categories/${ancestor.slug}`, site.locale, site.defaultLocale)}
              >
                {ancestor.name}
              </a>
            </>
          ))}
          <Icon icon={ChevronRight} size={13} />
          <span aria-current="page">{category.name}</span>
        </nav>

        <QixidiPageHeading
          title={category.name}
          count={labels.postCount(total)}
          subtitle={category.description || labels.categoriesSubtitle}
          action={<a class="qx-content-link" href={allCategoriesHref}>{labels.allCategories} →</a>}
        />

        {children.length > 0 ? (
          <div class="qx-subpills">
            {children.map((child) => (
              <a href={buildLocalizedPath(`/categories/${child.slug}`, site.locale, site.defaultLocale)}>
                <span><Icon icon={Folder} size={13} /> {child.name}</span>
                <span class="qx-term-count">{labels.postCount(child.postCount)}</span>
              </a>
            ))}
          </div>
        ) : null}

        {entries.length === 0 ? (
          <RinEmptyState title={labels.emptyPosts} />
        ) : (
          <QixidiPostList
            site={site}
            entries={entries}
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
            basePath: `/categories/${category.slug}`,
            locale: site.locale,
            defaultLocale: site.defaultLocale,
          }}
        />
      </div>
    </BaseLayout>
  );
}
