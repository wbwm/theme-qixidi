import { buildLocalizedPath } from "@openrin/i18n/routing";
import type { ThemeSiteViewModel } from "@openrin/theme-sdk";
import { getQixidiLabels } from "../labels.ts";
import { readSettingString } from "../lib/settings.ts";
import type { EntryDetailDTO } from "../types.ts";

interface Props {
  site: ThemeSiteViewModel;
  entry: EntryDetailDTO;
}

export function QixidiArticleSidebar({ site, entry }: Props) {
  const labels = getQixidiLabels(site.locale);
  const bio = readSettingString(site, "siteSlogan") || site.siteDescription?.trim() || "";
  const rssHref = buildLocalizedPath("/rss.xml", site.locale, site.defaultLocale);
  const homeHref = buildLocalizedPath("/", site.locale, site.defaultLocale);
  const avatar = site.siteAvatar?.trim() || "";
  const toc = entry.toc ?? [];
  const stats = [
    { key: "posts", label: labels.statPosts },
    { key: "moments", label: labels.statMoments },
    { key: "tags", label: labels.statTags },
    { key: "categories", label: labels.statCategories },
    { key: "friends", label: labels.statFriends },
  ];

  return (
    <aside class="qx-sidebar qx-article-sidebar" aria-label={labels.tocLabel} data-qx-article-sidebar="">
      <div class="qx-sidebar-inner">
        <section class="qx-side-card qx-author-card" style="--delay:1;">
          <a class="qx-side-author-link" href={homeHref}>
            {avatar ? (
              <img
                class="qx-side-author-avatar"
                src={avatar}
                alt={site.siteName}
                width="42"
                height="42"
                loading="lazy"
                decoding="async"
              />
            ) : (
              <span class="qx-side-author-avatar qx-side-author-avatar--fallback" aria-hidden="true">
                {site.siteName.slice(0, 1)}
              </span>
            )}
            <span class="qx-side-author-info">
              <span class="qx-side-author-name">{site.siteName}</span>
              {bio ? (
                <span class="qx-side-author-title">
                  <span class="qx-role-badge is-creator">{labels.authorRoleBadge}</span>
                  <span class="qx-side-author-bio">{bio}</span>
                </span>
              ) : null}
            </span>
          </a>
          <div class="qx-author-stats">
            {stats.map((s) => (
              <div class="qx-author-stat">
                <span class="qx-author-stat-num" data-qx-stat={s.key}>—</span>
                <span class="qx-author-stat-label">{s.label}</span>
              </div>
            ))}
          </div>
          <a class="qx-follow-btn" href={rssHref} target="_blank" rel="noopener">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M19 8v6M22 11h-6" />
            </svg>
            <span>{labels.followLabel}</span>
          </a>
        </section>

        {toc.length > 0 ? (
          <nav class="qx-toc-section" aria-label={labels.tocLabel}>
            <ul class="qx-toc-list" data-qx-toc-list="">
              {toc.map((item) => (
                <li class={`qx-toc-item qx-toc-level-${Math.min(4, Math.max(2, item.depth))}`}>
                  <a
                    class="qx-toc-link"
                    href={`#${item.id}`}
                    data-qx-toc-link=""
                    data-toc-id={item.id}
                  >
                    {item.text}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </div>
    </aside>
  );
}
