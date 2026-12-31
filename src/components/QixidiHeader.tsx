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
}

const MAX_PRIMARY = 5;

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

export function QixidiHeader({ site, labels, homeHref, headerActions, searchPlaceholder }: Props) {
  const allItems: NavItem[] = site.navItems.filter((item) => !isSearchItem(item as NavItem));
  const primary: NavItem[] = [];
  const overflow: NavItem[] = [];
  const albumIdx = allItems.findIndex((item) => /\/album\/?$/i.test((item.href.split(/[?#]/)[0] ?? "")));
  if (albumIdx >= MAX_PRIMARY) {
    allItems.forEach((item, idx) => {
      if (idx < MAX_PRIMARY - 1) primary.push(item);
    });
    primary.push(allItems[albumIdx]!);
    allItems.forEach((item, idx) => {
      if (idx >= MAX_PRIMARY - 1 && idx !== albumIdx) overflow.push(item);
    });
  } else {
    for (const item of allItems) {
      if (primary.length < MAX_PRIMARY) primary.push(item);
      else overflow.push(item);
    }
  }
  const suggestHref = `${homeHref.replace(/\/+$/, "")}/search`;
  const showAdmin = site.embeddedAdminEnabled && readSettingBool(site, "showAdminEntry", true);
  const moreChildren: readonly ThemeNavItem[] = overflow.flatMap((item) =>
    hasChildren(item) ? [item as ThemeNavItem, ...item.children] : [item as ThemeNavItem],
  );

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
            <button type="button" class="qx-search-btn" data-qx-search-btn="" aria-label={labels.searchSubmit}>
              <SearchIcon />
            </button>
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
            {moreChildren.length > 0 ? (
              <div class="qx-nav-item qx-dropdown">
                <button type="button" class="qx-nav-link qx-dropdown-trigger" aria-expanded="false" aria-haspopup="true">
                  <span>{labels.navMore}</span>
                  <Chevron />
                </button>
                <div class="qx-dropdown-menu">
                  {moreChildren.map((child) => renderLink(child as NavItem, "qx-dropdown-link"))}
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
          {showAdmin ? (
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
              <MobileGroup label={labels.navMore} children={moreChildren} active={overflow.some((item) => isItemActive(item))} />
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
    </header>
  );
}
