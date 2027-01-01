import { RawHtml, type SsrNode, type ThemeNavItem, type ThemeSiteViewModel } from "@openrin/theme-sdk";
import { Icon } from "@openrin/theme-sdk";
import { Settings } from "lucide";
import type { QixidiLabels } from "../labels.ts";
import { readSettingBool } from "../lib/settings.ts";

type NavItem = ThemeNavItem & {
  readonly folded?: boolean;
  readonly children?: readonly ThemeNavItem[];
};

interface Props {
  site: ThemeSiteViewModel;
  labels: QixidiLabels;
  homeHref: string;
  headerActions?: SsrNode;
  searchPlaceholder: string;
  origin?: string;
}

function hasChildren(item: NavItem): item is NavItem & { readonly children: readonly ThemeNavItem[] } {
  return Array.isArray(item.children) && item.children.length > 0;
}

function isSearchItem(item: NavItem): boolean {
  const path = (item.href.split(/[?#]/)[0] ?? "").replace(/\/+$/, "");
  return /(^|\/)search$/i.test(path);
}

function isItemActive(item: NavItem): boolean {
  if (item.active) return true;
  return Boolean(item.children?.some((child) => child.active));
}

const Droplet = () => (
  <svg class="qx-logo-mark" width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M12 2.2c3.55 4.35 6.6 8.05 6.6 11.75A6.6 6.6 0 0 1 5.4 13.95C5.4 10.25 8.45 6.55 12 2.2Z"
      fill="currentColor"
    />
    <path d="M9.1 14.3a3.1 3.1 0 0 0 3.1 3.1" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".6" />
  </svg>
);

const SearchIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="11" cy="11" r="7.5" />
    <path d="m20.5 20.5-4.2-4.2" />
  </svg>
);

const ClockIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
);

const SunIcon = () => (
  <svg class="qx-icon-sun" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="4.2" />
    <path d="M12 2.5v2M12 19.5v2M4.4 4.4l1.4 1.4M18.2 18.2l1.4 1.4M2.5 12h2M19.5 12h2M4.4 19.6l1.4-1.4M18.2 5.8l1.4-1.4" />
  </svg>
);

const MoonIcon = () => (
  <svg class="qx-icon-moon" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z" />
  </svg>
);

function Chevron() {
  return (
    <svg class="qx-chevron" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function renderIcon(item: NavItem) {
  if (!item.iconSvg && !item.iconUrl) return null;
  const svg = item.active ? item.activeIconSvg || item.iconSvg : item.iconSvg;
  const url = item.active ? item.activeIconUrl || item.iconUrl : item.iconUrl;
  return (
    <span class="qx-nav-icon" aria-hidden="true">
      {svg ? <RawHtml html={svg} /> : url ? <img src={url} alt="" decoding="async" /> : null}
    </span>
  );
}

function renderLink(item: NavItem, cls = "qx-nav-link") {
  return (
    <a
      href={item.href}
      class={cls}
      aria-current={item.active ? "page" : undefined}
      target={item.external ? "_blank" : undefined}
      rel={item.external ? "noopener noreferrer" : undefined}
    >
      {renderIcon(item)}
      <span>{item.label}</span>
    </a>
  );
}

function renderDropdown(item: NavItem & { readonly children: readonly ThemeNavItem[] }, index: number) {
  return (
    <div class={isItemActive(item) ? "qx-nav-item qx-dropdown is-active" : "qx-nav-item qx-dropdown"}>
      <button type="button" class="qx-nav-link qx-dropdown-trigger" aria-expanded="false" aria-haspopup="true">
        {renderIcon(item)}
        <span>{item.label}</span>
        <Chevron />
      </button>
      <div class="qx-dropdown-menu" id={`qx-dropdown-${index}`}>
        {item.children.map((child) => renderLink(child, "qx-dropdown-link"))}
      </div>
    </div>
  );
}



function MobileLink({ item }: { item: NavItem }) {
  return (
    <a
      class={item.active ? "qx-mobile-item is-active" : "qx-mobile-item"}
      href={item.href}
      aria-current={item.active ? "page" : undefined}
      target={item.external ? "_blank" : undefined}
      rel={item.external ? "noopener noreferrer" : undefined}
    >
      <span>{item.label}</span>
    </a>
  );
}

function MobileGroup({ label, children, active }: { label: string; children: readonly ThemeNavItem[]; active?: boolean }) {
  return (
    <div class="qx-mobile-group" data-qx-mobile-group="">
      <button
        type="button"
        class={active ? "qx-mobile-item qx-mobile-toggle is-active" : "qx-mobile-item qx-mobile-toggle"}
        data-qx-mobile-toggle=""
        aria-expanded="false"
      >
        <span>{label}</span>
        <Chevron />
      </button>
      <div class="qx-mobile-sublist" hidden>
        {children.map((child) => (
          <a
            class="qx-mobile-subitem"
            href={child.href}
            aria-current={child.active ? "page" : undefined}
            target={child.external ? "_blank" : undefined}
            rel={child.external ? "noopener noreferrer" : undefined}
          >
            {child.label}
          </a>
        ))}
      </div>
    </div>
  );
}

export function QixidiHeader({ site, labels, homeHref, headerActions, searchPlaceholder, origin }: Props) {
  const navItems: NavItem[] = site.navItems.filter((item) => !isSearchItem(item as NavItem));
  // Honor the backend navigation "fold" divider: items before it stay in the
  // primary bar, items after it (folded: true) go into the "More" menu.
  const isPrimaryPluginNav = (item: NavItem) => {
    const path = (item.href.split(/[?#]/)[0] ?? "").replace(/\/+$/, "");
    return path === "/essays" || path.endsWith("/essays");
  };
  const primary: NavItem[] = navItems.filter((item) => !item.folded || isPrimaryPluginNav(item));
  const folded: NavItem[] = navItems.filter((item) => Boolean(item.folded) && !isPrimaryPluginNav(item));
  const foldedActive = folded.some((item) => isItemActive(item));
  const suggestHref = `${homeHref.replace(/\/+$/, "")}/search`;
  const showAuth = Boolean((site.modules as Record<string, boolean | undefined>)["auth"]);
  const showAdmin = !showAuth && site.embeddedAdminEnabled && readSettingBool(site, "showAdminEntry", true);
  const moreChildren: readonly ThemeNavItem[] = folded.flatMap((item) =>
    hasChildren(item) ? [item as ThemeNavItem, ...item.children] : [item as ThemeNavItem],
  );
  let host = "";
  if (origin) {
    try {
      host = new URL(origin).host;
    } catch {
      host = origin.replace(/^https?:\/\//, "").replace(/\/+$/, "");
    }
  }
  return (
    <header class="qx-header">
      <div class="qx-navbar">
        <button
          type="button"
          class="qx-menu-btn"
          data-qx-menu-btn=""
          aria-label={labels.menuOpen}
          aria-controls="qx-mobile-menu"
          aria-expanded="false"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
            <path d="M3 6h18M3 12h18M3 18h18" />
          </svg>
        </button>

        <div class="qx-nav-left">
          <a class="qx-logo" href={homeHref} aria-label={site.siteName}>
            <Droplet />
            <span class="qx-logo-text">{site.siteName}</span>
          </a>
        </div>

        <div class="qx-nav-center">
          <div
            class="qx-search"
            data-qx-search=""
            data-label-history={labels.searchHistory}
            data-label-empty={labels.searchHistoryEmpty}
            data-label-clear={labels.searchHistoryClear}
          >
            <form class="qx-search-form" action={suggestHref} method="get" role="search" data-qx-search-form="">
              <SearchIcon />
              <input
                type="search"
                name="q"
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                autocomplete="off"
                data-qx-search-input=""
              />
            </form>
            <div class="qx-search-dropdown" data-qx-search-dropdown="" hidden>
              <div class="qx-search-dropdown-content" data-qx-search-dropdown-content="">
                <div class="qx-search-history-empty">
                  <ClockIcon />
                  <span>{labels.searchHistoryEmpty}</span>
                </div>
              </div>
            </div>
          </div>
          <nav class="qx-nav" aria-label="Main Navigation">
            {primary.map((item, index) =>
              hasChildren(item) ? renderDropdown(item, index) : (
                <div class="qx-nav-item">{renderLink(item)}</div>
              ),
            )}
            {folded.length > 0 ? (
              <div class={foldedActive ? "qx-nav-item qx-dropdown is-active" : "qx-nav-item qx-dropdown"} data-qx-nav-more="">
                <button type="button" class="qx-nav-link qx-dropdown-trigger" aria-expanded="false" aria-haspopup="true">
                  <span>{labels.navMore}</span>
                  <Chevron />
                </button>
                <div class="qx-dropdown-menu qx-dropdown-menu--more">
                  {folded.map((item) =>
                    hasChildren(item) ? (
                      <div class="qx-dropdown-group">
                        <div class="qx-dropdown-heading">{item.label}</div>
                        {item.children.map((child) => renderLink(child, "qx-dropdown-link"))}
                      </div>
                    ) : (
                      renderLink(item, "qx-dropdown-link")
                    ),
                  )}
                </div>
              </div>
            ) : null}
          </nav>
        </div>

        <div class="qx-nav-right">
          <button
            type="button"
            class="qx-icon-btn qx-theme-toggle"
            data-qx-theme-toggle=""
            data-label-light={labels.themeLight}
            data-label-dark={labels.themeDark}
            aria-label={labels.themeDark}
            title={labels.themeDark}
          >
            <SunIcon />
            <MoonIcon />
          </button>
          {headerActions ? <div class="qx-header-actions">{headerActions}</div> : null}
          {showAuth ? (
            <div class="qx-account" data-qx-account="">
              <a href="/admin/login" class="qx-login-btn" data-qx-login-btn="">
                {labels.login}
              </a>
              <button
                type="button"
                class="qx-avatar-btn"
                data-qx-avatar-btn=""
                aria-haspopup="menu"
                aria-expanded="false"
                aria-label={labels.accountMenu}
                hidden
              >
                <img data-qx-avatar-img="" alt="" hidden />
                <span data-qx-avatar-initial="" />
              </button>
              <div class="qx-account-menu" data-qx-account-menu="" role="menu" hidden>
                <div class="qx-account-head">
                  <span class="qx-account-name" data-qx-account-name="" />
                  <span class="qx-account-sub" data-qx-account-sub="" />
                </div>
                <a class="qx-account-link" href="/admin/" role="menuitem">
                  {labels.adminDashboard}
                </a>
                <button type="button" class="qx-account-link qx-account-logout" data-qx-logout="" role="menuitem">
                  {labels.logout}
                </button>
              </div>
            </div>
          ) : showAdmin ? (
            <a href="/admin/" class="qx-icon-btn qx-admin-entry" aria-label={labels.adminDashboard} title={labels.adminDashboard}>
              <Icon icon={Settings} size={17} />
            </a>
          ) : null}
        </div>
      </div>

      <div id="qx-mobile-menu" class="qx-mobile-menu" data-qx-mobile-menu="" hidden>
        <div class="qx-mobile-backdrop" data-qx-mobile-close="" />
        <div class="qx-mobile-drawer" role="dialog" aria-modal="true" aria-label={labels.menuOpen}>
          <div class="qx-mobile-drawer-head">
            <a class="qx-mobile-logo" href={homeHref} aria-label={site.siteName}>
              <Droplet />
              <span class="qx-mobile-logo-text">{site.siteName}</span>
            </a>
            <button type="button" class="qx-mobile-close" data-qx-mobile-close="" aria-label={labels.menuClose}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
          <nav class="qx-mobile-list" aria-label="Mobile Navigation">
            {primary.map((item) =>
              hasChildren(item) ? (
                <MobileGroup label={item.label} children={item.children} active={isItemActive(item)} />
              ) : (
                <MobileLink item={item} />
              ),
            )}
            {moreChildren.length > 0 ? (
              <MobileGroup label={labels.navMore} children={moreChildren} active={foldedActive} />
            ) : null}
          </nav>
          {site.localeLinks.length > 1 ? (
            <div class="qx-mobile-locales">
              {site.localeLinks.map((link) => (
                <a href={link.href} lang={link.locale} hreflang={link.locale} aria-current={link.active ? "page" : undefined}>
                  {link.label}
                </a>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      {showAuth ? (
        <div
          class="qx-login-modal"
          data-qx-login-modal=""
          data-label-submit={labels.loginSubmit}
          data-label-submitting={labels.loginSubmitting}
          data-label-error={labels.loginError}
          data-label-network={labels.loginNetworkError}
          data-label-show-pass={labels.showPassword}
          data-label-hide-pass={labels.hidePassword}
          hidden
        >
          <div class="qx-login-backdrop" data-qx-login-close="" />
          <div class="qx-login-dialog" role="dialog" aria-modal="true" aria-labelledby="qx-login-title">
            <div class="qx-login-card">
              <button type="button" class="qx-login-close" data-qx-login-close="" aria-label={labels.loginClose}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
              <div class="qx-login-brand">
                <span class="qx-login-brand-icon">
                  <Droplet />
                </span>
                <div class="qx-login-brand-name">{site.siteName}</div>
                {site.siteDescription ? <p class="qx-login-brand-desc">{site.siteDescription}</p> : null}
                <span class="qx-login-brand-rule" aria-hidden="true" />
                {host ? <div class="qx-login-brand-url">{host}</div> : null}
              </div>
              <div class="qx-login-body">
                <h2 id="qx-login-title" class="qx-login-title">{labels.loginTitle}</h2>
                <p class="qx-login-sub">{labels.loginSubtitle}</p>
                <form class="qx-login-form" data-qx-login-form="">
                  <input
                    type="text"
                    name="username"
                    class="qx-login-input"
                    placeholder={labels.loginUsernamePlaceholder}
                    aria-label={labels.loginUsernamePlaceholder}
                    autocomplete="username"
                    required
                    data-qx-login-username=""
                  />
                  <div class="qx-login-pass">
                    <input
                      type="password"
                      name="password"
                      class="qx-login-input"
                      placeholder={labels.loginPasswordPlaceholder}
                      aria-label={labels.loginPasswordPlaceholder}
                      autocomplete="current-password"
                      required
                      data-qx-login-password=""
                    />
                    <button type="button" class="qx-login-eye" data-qx-login-eye="" aria-label={labels.showPassword}>
                      <svg class="qx-eye-open" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z" />
                        <circle cx="12" cy="12" r="2.8" />
                      </svg>
                      <svg class="qx-eye-off" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M3 3l18 18M10.6 5.7A10.9 10.9 0 0 1 12 5.5c6.4 0 10 6.5 10 6.5a18.2 18.2 0 0 1-3.3 4.1M6.3 6.8A18 18 0 0 0 2 12s3.6 6.5 10 6.5c1.5 0 2.9-.3 4.1-.9" />
                        <path d="M9.9 9.9a2.8 2.8 0 0 0 4.1 4.1" />
                      </svg>
                    </button>
                  </div>
                  <p class="qx-login-error" data-qx-login-error="" role="alert" hidden />
                  <button type="submit" class="qx-login-submit" data-qx-login-submit="">
                    {labels.loginSubmit}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
