import { buildLocalizedPath } from "@openrin/i18n/routing";
import type { NotFoundPageViewModel, ThemePageProps } from "@openrin/theme-sdk";
import { getQixidiLabels } from "../labels.ts";
import { BaseLayout } from "../layouts/BaseLayout.tsx";

export function NotFound({ model, slots, render }: ThemePageProps<NotFoundPageViewModel>) {
  const { site } = model;
  const labels = getQixidiLabels(site.locale);

  return (
    <BaseLayout
      site={site}
      render={render}
      headerActions={slots.headerActions}
      title={labels.notFoundTitle}
      bodyClass="qx-page-notfound"
    >
      <div class="qx-not-found">
        <p class="qx-error-code" aria-hidden="true">404</p>
        <h1>{labels.notFoundTitle}</h1>
        <div class="qx-not-found-actions">
          <a class="qx-btn qx-btn-primary" href={buildLocalizedPath("/", site.locale, site.defaultLocale)}>
            {labels.backHome}
          </a>
          {site.modules.search ? (
            <a class="qx-btn" href={buildLocalizedPath("/search", site.locale, site.defaultLocale)}>
              {labels.searchSubmit}
            </a>
          ) : null}
        </div>
      </div>
    </BaseLayout>
  );
}
