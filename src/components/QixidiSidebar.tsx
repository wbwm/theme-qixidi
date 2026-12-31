import { buildLocalizedPath } from "@openrin/i18n/routing";
import type { ThemeSiteViewModel } from "@openrin/theme-sdk";
import type { EntrySummaryDTO } from "../types.ts";
import { readSettingBool, readSettingString, getRunningDays, getFooterSince, getSocialLinks } from "../lib/settings.ts";

interface Props {
  site: ThemeSiteViewModel;
  totalPosts: number;
  entries?: readonly EntrySummaryDTO[];
}

function withLocale(site: ThemeSiteViewModel, path: string): string {
  return buildLocalizedPath(path, site.locale, site.defaultLocale);
}

export function QixidiSidebar({ site, totalPosts, entries }: Props) {
  const showHot = readSettingBool(site, "showHotPosts", true);
  const showRunning = readSettingBool(site, "showRunningTime", true);
  const since = getFooterSince(site);
  const days = getRunningDays(since);
  const slogan = readSettingString(site, "siteSlogan") || site.siteDescription?.trim() || "";
  const socials = getSocialLinks(site);
  const year = new Date().getFullYear();
  const hot = (entries ?? []).slice(0, 10);
  const stats: Array<{ key: string; label: string; value: string; href?: string; accent: string; link?: boolean }> = [
    { key: "posts", label: "文章", value: totalPosts > 0 ? String(totalPosts) : "—", href: withLocale(site, "/archive"), accent: "#3b82f6", link: true },
    { key: "moments", label: "小记", value: "—", href: withLocale(site, "/moments"), accent: "#f59e0b", link: true },
    { key: "tags", label: "标签", value: "—", href: withLocale(site, "/tags"), accent: "#ec4899", link: true },
    { key: "categories", label: "分类", value: "—", href: withLocale(site, "/categories"), accent: "#8b5cf6", link: true },
    { key: "friends", label: "友链", value: "—", href: withLocale(site, "/friends"), accent: "#10b981", link: true },
  ];

  return (
    <aside class="qx-sidebar" aria-label="站点侧栏">
      <div class="qx-sidebar-inner">
        <section class="qx-side-card" style="--delay:1;">
          <div class="qx-side-head">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="3" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" />
              <rect x="14" y="14" width="7" height="7" rx="1.5" />
            </svg>
            <span>站点数据</span>
          </div>
          <div class="qx-stats-grid">
            {stats.map((s) => {
              const inner = (
                <>
                  <span class="qx-stat-num" data-qx-stat={s.key}>{s.value}</span>
                  <span class="qx-stat-label">{s.label}</span>
                </>
              );
              return s.link ? (
                <a class="qx-stat" href={s.href} style={`--accent:${s.accent};`}>{inner}</a>
              ) : (
                <div class="qx-stat" style={`--accent:${s.accent};`}>{inner}</div>
              );
            })}
            <a class="qx-stat" href={withLocale(site, "/guestbook")} style="--accent:#06b6d4;">
              <span class="qx-stat-num">→</span>
              <span class="qx-stat-label">留言板</span>
            </a>
          </div>
        </section>

        {showHot ? (
          <section class="qx-side-card" style="--delay:2;">
            <div class="qx-side-head">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M12 22c4 0 7-2.7 7-6.6 0-2.6-1.3-4.6-3.2-6.2-.4 1.3-1.3 2.2-2.3 2.6.2-3-1.2-6.6-4.5-9.3.2 3.1-1.3 5.2-2.9 7.2C4.7 11.5 5 13.7 5 15.4 5 19.3 8 22 12 22Z" />
                <path d="M12 22c-1.9 0-3.2-1.3-3.2-3 0-1.5 1-2.5 2-3.4.8-.8 1.2-1.5 1.2-2.3 1.4 1 2.6 2.4 2.6 4.2 0 2.4-1.1 4.5-2.6 4.5Z" />
              </svg>
              <span>热门文章</span>
            </div>
            <ol class="qx-rank-list" data-qx-hot-list="">
              {hot.map((entry, idx) => {
                const href = withLocale(site, entry.path ?? `/post/${entry.slug}`);
                const rank = idx + 1;
                return (
                  <li class="qx-rank-item">
                    <span class={rank <= 3 ? `qx-rank-num qx-rank-top-${rank}` : "qx-rank-num"}>{rank}</span>
                    <a class="qx-rank-title" href={href} title={entry.title}>{entry.title}</a>
                  </li>
                );
              })}
            </ol>
          </section>
        ) : null}

        <section class="qx-side-card qx-side-info" style="--delay:3;">
          <div class="qx-side-info-head">
            <span class="qx-slogan">{slogan || site.siteName}</span>
            {showRunning && days !== null ? (
              <span class="qx-running-badge">已运行 {days} 天</span>
            ) : null}
          </div>
          {socials.length > 0 ? (
            <div class="qx-social-row">
              {socials.map((s) => (
                <a href={s.href} target="_blank" rel="noopener noreferrer" class="qx-social-link">{s.label}</a>
              ))}
            </div>
          ) : null}
          <div class="qx-side-meta">
            <span>© {year} {site.siteName}</span>
            <a href={withLocale(site, "/rss.xml")} target="_blank" rel="noopener" title="RSS 订阅">RSS</a>
            {site.appVersion ? <span class="qx-side-version">v{site.appVersion}</span> : null}
          </div>
        </section>
      </div>
    </aside>
  );
}
