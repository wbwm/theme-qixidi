import { buildLocalizedPath } from "@openrin/i18n/routing";
import { RinEmptyState, type ThemePageProps } from "@openrin/theme-sdk";
import { QixidiPageHeading } from "../components/QixidiPageHeading.tsx";
import { getQixidiLabels } from "../labels.ts";
import { BaseLayout } from "../layouts/BaseLayout.tsx";
import type { TagsPageViewModel } from "../types.ts";

export function Tags({ model, slots, render }: ThemePageProps<TagsPageViewModel>) {
  const { site, tags } = model;
  const labels = getQixidiLabels(site.locale);
  const archiveHref = buildLocalizedPath("/archive", site.locale, site.defaultLocale);

  return (
    <BaseLayout
      site={site}
      render={render}
      headerActions={slots.headerActions}
      title={labels.tagsTitle}
      description={labels.tagsSubtitle}
      bodyClass="qx-page-tags"
    >
      <div class="qx-page">
        <QixidiPageHeading
          title={labels.tagsTitle}
          count={`共 ${tags.length} 个`}
          action={<a class="qx-content-link" href={archiveHref}>{labels.browseArchive} →</a>}
        />

        {tags.length === 0 ? (
          <RinEmptyState title={site.t("tags.empty")} />
        ) : (
          <div class="qx-label-grid" aria-label={labels.tagsTitle}>
            {tags.map((tag) => {
              const count = tag.count ?? 1;
              return (
                <a
                  class="qx-label-card"
                  href={buildLocalizedPath(`/tags/${tag.slug}`, site.locale, site.defaultLocale)}
                >
                  <div class="qx-label-cover" aria-hidden="true">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M20.6 13.4 12 22l-9-9V4h9l8.6 8.6a1 1 0 0 1 0 1.4Z" />
                      <circle cx="7.5" cy="8.5" r="1.3" />
                    </svg>
                  </div>
                  <div class="qx-label-body">
                    <h3 class="qx-label-name">{tag.name}</h3>
                    <div class="qx-label-meta">
                      <span>{labels.postCount(count)}</span>
                    </div>
                  </div>
                  <span class="qx-label-arrow" aria-hidden="true">→</span>
                </a>
              );
            })}
          </div>
        )}
      </div>
    </BaseLayout>
  );
}
