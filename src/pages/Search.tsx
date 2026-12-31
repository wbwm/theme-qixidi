import type { ThemePageProps } from "@openrin/theme-sdk";
import { QixidiPageHeading } from "../components/QixidiPageHeading.tsx";
import { getQixidiLabels } from "../labels.ts";
import { BaseLayout } from "../layouts/BaseLayout.tsx";
import type { SearchPageSlots, SearchPageViewModel } from "../types.ts";

export function Search({ model, slots, render }: ThemePageProps<SearchPageViewModel, SearchPageSlots>) {
  const { site } = model;
  const labels = getQixidiLabels(site.locale);

  return (
    <BaseLayout
      site={site}
      render={render}
      headerActions={slots.headerActions}
      title={labels.searchTitle}
      description={labels.searchSubtitle}
      bodyClass="qx-page-search"
    >
      <div class="qx-page">
        <QixidiPageHeading title={labels.searchTitle} subtitle={labels.searchSubtitle} />
        <div class="qx-search-page">{slots.searchIsland}</div>
      </div>
    </BaseLayout>
  );
}
