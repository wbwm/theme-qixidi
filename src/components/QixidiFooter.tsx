import { buildLocalizedPath } from "@openrin/i18n/routing";
import type { ThemeSiteViewModel } from "@openrin/theme-sdk";
import type { QixidiLabels } from "../labels.ts";

interface Props {
  site: ThemeSiteViewModel;
  labels: QixidiLabels;
  rssHref: string;
}

export function QixidiFooter({ site, labels, rssHref }: Props) {
  const homeHref = buildLocalizedPath("/", site.locale, site.defaultLocale);
  const year = new Date().getFullYear();
  return (
    <footer class="qx-footer">
      <div class="qx-footer-inner">
        <span>© {year} <a href={homeHref}>{site.siteName}</a></span>
        <span class="qx-footer-sep" aria-hidden="true">·</span>
        <a href={rssHref} target="_blank" rel="noopener">RSS</a>
        <span class="qx-footer-sep" aria-hidden="true">·</span>
        <span>{labels.poweredBy}</span>
      </div>
    </footer>
  );
}
