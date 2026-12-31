import { buildLocalizedPath } from "@openrin/i18n/routing";
import type { ThemeSiteViewModel } from "@openrin/theme-sdk";
import { getUiText } from "../lib/text.ts";

interface Props {
  site: ThemeSiteViewModel;
  /** When set, the tab bar is rendered on a category page and this slug is highlighted. */
  activeSlug?: string;
}

export function QixidiTabBar({ site, activeSlug }: Props) {
  const ui = getUiText(site.locale);
  const isCategory = Boolean(activeSlug);
  return (
    <nav
      class="qx-tab-bar"
      aria-label="内容导航"
      data-qx-tab-bar=""
      data-qx-active-category={activeSlug ?? ""}
    >
      <div class="qx-tab-group">
        <a
          class={isCategory ? "qx-tab" : "qx-tab is-active"}
          href={buildLocalizedPath("/", site.locale, site.defaultLocale)}
          aria-current={isCategory ? undefined : "page"}
        >
          {ui.latest}
        </a>
      </div>
      <div class="qx-tab-group qx-tab-extra" data-qx-tab-extra="" />
    </nav>
  );
}
