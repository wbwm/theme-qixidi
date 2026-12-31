import { buildLocalizedPath } from "@openrin/i18n/routing";
import { RinEmptyState, type ThemePageProps } from "@openrin/theme-sdk";
import { QixidiSidebar } from "../components/QixidiSidebar.tsx";
import { getQixidiLabels } from "../labels.ts";
import { formatMonthDayInTz, resolveSiteTimeZone } from "../lib/format-time.ts";
import { readSettingBool } from "../lib/settings.ts";
import { getUiText } from "../lib/text.ts";
import { BaseLayout } from "../layouts/BaseLayout.tsx";
import type { ArchivePageViewModel } from "../types.ts";

export function Archive({ model, slots, render }: ThemePageProps<ArchivePageViewModel>) {
  const { site, groups } = model;
  const labels = getQixidiLabels(site.locale);
  const ui = getUiText(site.locale);
  const tz = resolveSiteTimeZone(site);
  const showSidebar = readSettingBool(site, "showSidebar", true);
  const allEntries = groups.flatMap((g) => g.entries);
  const totalPosts = allEntries.length;
  const sidebar = showSidebar ? (
    <QixidiSidebar site={site} totalPosts={totalPosts} entries={allEntries} />
  ) : null;

  return (
    <BaseLayout
      site={site}
      render={render}
      headerActions={slots.headerActions}
      title={labels.archiveTitle}
      description={labels.archiveSubtitle}
      sidebar={sidebar}
      bodyClass="qx-page-archive"
    >
      <div class="qx-archive-page">
        <h1 class="qx-sr-only">{labels.archiveTitle}</h1>

        <div class="qx-archive-tabs">
          <a class="qx-bm-tab is-active" href={buildLocalizedPath("/archive", site.locale, site.defaultLocale)} aria-current="page">
            {ui.archiveTitle}
          </a>
          <a class="qx-bm-tab" href={buildLocalizedPath("/moments", site.locale, site.defaultLocale)}>
            {ui.moments}
          </a>
        </div>

        {groups.length === 0 ? (
          <div class="qx-archive-main">
            <RinEmptyState title={site.t("archive.empty")} />
          </div>
        ) : (
          <>
            <aside class="qx-archive-sidebar" aria-label="年份">
              {groups.map((group, idx) => (
                <a
                  class={idx === 0 ? "qx-year-btn is-active" : "qx-year-btn"}
                  href={`#year-${group.year}`}
                >
                  {group.year}
                </a>
              ))}
            </aside>

            <div class="qx-archive-main">
              {groups.map((group) => (
                <section class="qx-archive-group" id={`year-${group.year}`}>
                  <div class="qx-archive-group-head">
                    <span class="qx-archive-year">{group.year}</span>
                    <span class="qx-archive-count">「{labels.postCount(group.entries.length)}」</span>
                  </div>
                  {group.entries.map((entry) => {
                    const rawDate = entry.publishedAt ?? entry.updatedAt;
                    const href = buildLocalizedPath(
                      entry.path ?? `/post/${entry.slug}`,
                      site.locale,
                      site.defaultLocale,
                    );
                    return (
                      <a class="qx-archive-item" href={href} data-rin-entry-id={String(entry.id)}>
                        <span class="qx-archive-date">{formatMonthDayInTz(rawDate, tz)}</span>
                        <span class="qx-archive-title">{entry.title}</span>
                      </a>
                    );
                  })}
                </section>
              ))}
            </div>
          </>
        )}
      </div>
    </BaseLayout>
  );
}
