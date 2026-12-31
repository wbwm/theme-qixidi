import { buildLocalizedPath } from "@openrin/i18n/routing";
import { cx, InlineScript, type SsrNode, type ThemeRenderContext, type ThemeSiteViewModel } from "@openrin/theme-sdk";
import { BODY_ENHANCE_SCRIPT, BODY_ENTRY_SCRIPT, BODY_MOMENT_COMMENTS_SCRIPT } from "../components/ThemeScripts.ts";
import { QixidiFooter } from "../components/QixidiFooter.tsx";
import { QixidiHead } from "../components/QixidiHead.tsx";
import { QixidiHeader } from "../components/QixidiHeader.tsx";
import { getQixidiLabels } from "../labels.ts";

export interface QixidiLayoutProps {
  site: ThemeSiteViewModel;
  render: ThemeRenderContext;
  headerActions?: SsrNode;
  title?: string;
  description?: string;
  ogImage?: string;
  ogType?: "website" | "article";
  hasMath?: boolean;
  canonicalPath?: string;
  sidebar?: SsrNode;
  bodyClass?: string;
  children?: SsrNode;
}

const SEARCH_PLACEHOLDER: Record<string, string> = {
  "zh-CN": "探索栖息地",
  "zh-TW": "探索棲息地",
  ja: "サイト内を検索",
  en: "Search the site",
};

export function BaseLayout({
  site,
  render,
  headerActions,
  title,
  description,
  ogImage,
  ogType = "website",
  hasMath = false,
  canonicalPath,
  sidebar,
  bodyClass,
  children,
}: QixidiLayoutProps) {
  const labels = getQixidiLabels(site.locale);
  const homeHref = buildLocalizedPath("/", site.locale, site.defaultLocale);
  const rssHref = buildLocalizedPath("/rss.xml", site.locale, site.defaultLocale);
  const placeholder = SEARCH_PLACEHOLDER[site.locale] ?? SEARCH_PLACEHOLDER["zh-CN"];
  const hasSidebar = Boolean(sidebar);

  return (
    <html
      lang={site.locale}
      class="theme-qixidi"
      data-color-mode="light"
      data-color-preference="auto"
    >
      <QixidiHead
        site={site}
        render={render}
        title={title}
        description={description}
        ogImage={ogImage}
        ogType={ogType}
        hasMath={hasMath}
        canonicalPath={canonicalPath}
        rssHref={rssHref}
      />
      <body class={cx(bodyClass, hasSidebar && "qx-has-sidebar")}>
        <a class="qx-skip-link" href="#main">{labels.skipToContent}</a>

        <div class={hasSidebar ? "qx-shell qx-shell--sidebar" : "qx-shell"}>
          <div class="qx-main-col">
            <QixidiHeader
              site={site}
              labels={labels}
              homeHref={homeHref}
              headerActions={headerActions}
              searchPlaceholder={placeholder}
            />

            {render.pageBanner ? <div class="rin-slot-banner qx-slot-banner">{render.pageBanner}</div> : null}

            <main id="main" class="qx-main" tabindex={-1}>
              {children}
            </main>

            {render.pageAfterMain ? <div class="qx-slot-after-main">{render.pageAfterMain}</div> : null}

            {!hasSidebar ? <QixidiFooter site={site} labels={labels} rssHref={rssHref} /> : null}
          </div>
          {sidebar ? <div class="qx-side-col">{sidebar}</div> : null}
        </div>

        {render.footerExtra ? <div class="qx-footer-extra">{render.footerExtra}</div> : null}

        <InlineScript code={BODY_ENHANCE_SCRIPT} />
        <InlineScript code={BODY_ENTRY_SCRIPT} />
        <InlineScript code={BODY_MOMENT_COMMENTS_SCRIPT} />
        {render.bodyEndAssets}
        {render.bodyEndExtra}
      </body>
    </html>
  );
}
