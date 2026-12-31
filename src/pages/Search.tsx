import type { ThemePageProps } from "@openrin/theme-sdk";
import { QixidiSidebar } from "../components/QixidiSidebar.tsx";
import { getQixidiLabels } from "../labels.ts";
import { readSettingBool } from "../lib/settings.ts";
import { BaseLayout } from "../layouts/BaseLayout.tsx";
import type { SearchPageSlots, SearchPageViewModel } from "../types.ts";

function SearchEmptyIcon() {
  return (
    <svg
      class="qx-empty-state-icon"
      width="48"
      height="48"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.4"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
      <circle cx="11.5" cy="14.5" r="3" />
      <path d="m13.8 16.8 2.2 2.2" />
    </svg>
  );
}

export function Search({ model, slots, render }: ThemePageProps<SearchPageViewModel, SearchPageSlots>) {
  const { site } = model;
  const labels = getQixidiLabels(site.locale);
  const sidebar = readSettingBool(site, "showSidebar", true) ? (
    <QixidiSidebar site={site} totalPosts={0} />
  ) : null;
  const prefix = site.locale === site.defaultLocale ? "" : `/${site.locale}`;
  const tabs: Array<{ key: string; label: string }> = [
    { key: "article", label: labels.searchArticles },
    { key: "notes", label: labels.searchNotes },
    { key: "tags", label: labels.searchTags },
    { key: "users", label: labels.searchUsers },
  ];

  return (
    <BaseLayout
      site={site}
      render={render}
      headerActions={slots.headerActions}
      sidebar={sidebar}
      title={labels.searchTitle}
      description={labels.searchSubtitle}
      bodyClass="qx-page-search"
    >
      <div
        class="qx-search-page"
        data-qx-search-page=""
        data-initial-query={model.initialQuery || ""}
        data-locale-prefix={prefix}
        data-label-loading={labels.searchLoading}
        data-label-prompt={labels.searchPrompt}
        data-label-no-results={labels.searchNoResults}
        data-label-no-article={labels.searchNoArticle}
        data-label-no-note={labels.searchNoNote}
        data-label-no-tag={labels.searchNoTag}
        data-label-no-user={labels.searchNoUser}
        data-label-posts={labels.statPosts}
        data-label-notes={labels.statMoments}
      >
        <h1 class="qx-sr-only">{labels.searchTitle}</h1>
        <div class="qx-search-tabs" role="tablist" aria-label={labels.searchTitle} data-qx-search-tabs="">
          {tabs.map((tab, idx) => (
            <button
              type="button"
              role="tab"
              class={idx === 0 ? "qx-search-tab-item is-active" : "qx-search-tab-item"}
              data-qx-search-tab={tab.key}
              aria-selected={idx === 0 ? "true" : "false"}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div class="qx-search-results" data-qx-search-results="" aria-live="polite">
          <div class="qx-search-empty">
            <div class="qx-empty-state">
              <SearchEmptyIcon />
              <p class="qx-empty-state-text">{labels.searchPrompt}</p>
            </div>
          </div>
        </div>
      </div>
    </BaseLayout>
  );
}
