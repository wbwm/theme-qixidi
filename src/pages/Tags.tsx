import { buildLocalizedPath } from "@openrin/i18n/routing";
import { RinEmptyState, type ThemePageProps } from "@openrin/theme-sdk";
import { QixidiSidebar } from "../components/QixidiSidebar.tsx";
import { getQixidiLabels } from "../labels.ts";
import { readSettingBool } from "../lib/settings.ts";
import { BaseLayout } from "../layouts/BaseLayout.tsx";
import type { TagsPageViewModel } from "../types.ts";

export function Tags({ model, slots, render }: ThemePageProps<TagsPageViewModel>) {
  const { site, tags } = model;
  const labels = getQixidiLabels(site.locale);
  const sidebar = readSettingBool(site, "showSidebar", true) ? (
    <QixidiSidebar site={site} totalPosts={0} />
  ) : null;

  return (
    <BaseLayout
      site={site}
      render={render}
      headerActions={slots.headerActions}
      sidebar={sidebar}
      title={labels.tagsTitle}
      description={labels.tagsSubtitle}
      bodyClass="qx-page-tags"
    >
      <div class="qx-label-page">
        <div class="qx-bm-page-header">
          <h1 class="qx-bm-page-title">{labels.tagsTitle}</h1>
          <p class="qx-bm-page-count">共 {tags.length} 个</p>
        </div>

        {tags.length === 0 ? (
          <RinEmptyState title={site.t("tags.empty")} />
        ) : (
          <div class="qx-label-grid" aria-label={labels.tagsTitle}>
            {tags.map((tag) => {
              const count = tag.count ?? 1;
              return (
                <a
                  class="qx-label-card qx-bm-card"
                  href={buildLocalizedPath(`/tags/${tag.slug}`, site.locale, site.defaultLocale)}
                >
                  <div class="qx-label-card-cover" aria-hidden="true">
                    <span class="qx-label-card-placeholder">
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M20.6 13.4 12 22l-9-9V4h9l8.6 8.6a1 1 0 0 1 0 1.4Z" />
                        <circle cx="7.5" cy="8.5" r="1.3" />
                      </svg>
                    </span>
                  </div>
                  <div class="qx-label-card-body">
                    <h3 class="qx-label-card-name">{tag.name}</h3>
                    <div class="qx-label-card-meta">
                      <span>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
                        </svg>
                        {labels.postCount(count)}
                      </span>
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        )}
      </div>
    </BaseLayout>
  );
}
