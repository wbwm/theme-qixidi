import { RinEmptyState, type ThemePageProps } from "@openrin/theme-sdk";
import { QixidiPageHeading } from "../components/QixidiPageHeading.tsx";
import { QixidiPagination } from "../components/QixidiPagination.tsx";
import { QixidiPostList } from "../components/QixidiPostList.tsx";
import { getQixidiLabels } from "../labels.ts";
import { BaseLayout } from "../layouts/BaseLayout.tsx";
import type { TagDetailPageViewModel } from "../types.ts";

export function TagDetail({ model, slots, render }: ThemePageProps<TagDetailPageViewModel>) {
  const { site, tagName, tagSlug, entries } = model;
  const labels = getQixidiLabels(site.locale);
  const total = model.total ?? entries.length;
  const page = model.page ?? 1;
  const pageSize = model.pageSize ?? 10;
  const totalPages = Math.max(1, Math.ceil(total / Math.max(1, pageSize)));

  return (
    <BaseLayout
      site={site}
      render={render}
      headerActions={slots.headerActions}
      title={site.t("tags.detailTitle", { tag: tagName })}
      bodyClass="qx-page-tag"
    >
      <div class="qx-page">
        <QixidiPageHeading title={`# ${tagName}`} count={labels.postCount(total)} subtitle={labels.tagsSubtitle} />

        {entries.length === 0 ? (
          <RinEmptyState title={site.t("tags.emptyDetail")} />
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
            basePath: `/tags/${encodeURIComponent(tagSlug)}`,
            locale: site.locale,
            defaultLocale: site.defaultLocale,
          }}
        />
      </div>
    </BaseLayout>
  );
}
