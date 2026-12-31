import { buildLocalizedPath } from "@openrin/i18n/routing";
import { Icon, RinEmptyState, type ThemePageProps } from "@openrin/theme-sdk";
import { CornerDownRight, Folder } from "lucide";
import { QixidiPageHeading } from "../components/QixidiPageHeading.tsx";
import { QixidiSidebar } from "../components/QixidiSidebar.tsx";
import { getQixidiLabels } from "../labels.ts";
import { readSettingBool } from "../lib/settings.ts";
import { BaseLayout } from "../layouts/BaseLayout.tsx";
import type { CategoriesPageViewModel, CategoryDTO } from "../types.ts";

const MAX_RENDER_DEPTH = 32;

function countAllNodes(nodes: readonly CategoryDTO[], visited = new Set<number>(), depth = 0): number {
  let total = 0;
  for (const node of nodes) {
    if (visited.has(node.id)) continue;
    visited.add(node.id);
    total += 1;
    if (depth < MAX_RENDER_DEPTH && node.children?.length) {
      total += countAllNodes(node.children, visited, depth + 1);
    }
  }
  return total;
}

function renderChildNodes(
  nodes: readonly CategoryDTO[],
  site: CategoriesPageViewModel["site"],
  depth: number,
  visited = new Set<number>(),
) {
  if (depth > MAX_RENDER_DEPTH) return null;
  return nodes.map((child) => {
    if (visited.has(child.id)) return null;
    visited.add(child.id);
    const indentLevel = Math.min(depth - 1, 6);
    return (
      <div class="qx-category-branch">
        <a
          href={buildLocalizedPath(`/categories/${child.slug}`, site.locale, site.defaultLocale)}
          class="qx-category-subrow"
          style={indentLevel > 0 ? `padding-left:${indentLevel * 18}px;` : undefined}
        >
          <span class="qx-category-subname">
            <Icon icon={CornerDownRight} size={13} />
            <span>{child.name}</span>
          </span>
          <span class="qx-term-count">{site.t("archive.postCount", { count: child.postCount })}</span>
        </a>
        {child.children?.length && depth < MAX_RENDER_DEPTH
          ? renderChildNodes(child.children, site, depth + 1, visited)
          : null}
      </div>
    );
  });
}

export function Categories({ model, slots, render }: ThemePageProps<CategoriesPageViewModel>) {
  const { site, categories, flatCategories } = model;
  const labels = getQixidiLabels(site.locale);
  const totalCount = flatCategories ? flatCategories.length : countAllNodes(categories);
  const sidebar = readSettingBool(site, "showSidebar", true) ? (
    <QixidiSidebar site={site} totalPosts={0} />
  ) : null;

  return (
    <BaseLayout
      site={site}
      render={render}
      headerActions={slots.headerActions}
      sidebar={sidebar}
      title={labels.categoriesTitle}
      description={labels.categoriesSubtitle}
      bodyClass="qx-page-categories"
    >
      <div class="qx-page">
        <QixidiPageHeading
          title={labels.categoriesTitle}
          count={`共 ${totalCount} 个`}
          subtitle={labels.categoriesSubtitle}
          action={
            <a class="qx-content-link" href={buildLocalizedPath("/archive", site.locale, site.defaultLocale)}>
              {labels.browseArchive} →
            </a>
          }
        />

        {categories.length === 0 ? (
          <RinEmptyState title={labels.categoriesTitle} />
        ) : (
          <div class="qx-category-list">
            {categories.map((cat) => (
              <section class="qx-category-card">
                <a
                  href={buildLocalizedPath(`/categories/${cat.slug}`, site.locale, site.defaultLocale)}
                  class="qx-category-head"
                >
                  <span class="qx-category-name">
                    <Icon icon={Folder} size={17} />
                    <h2>{cat.name}</h2>
                  </span>
                  <span class="qx-term-count">{labels.postCount(cat.postCount)}</span>
                </a>
                {cat.description ? <p class="qx-category-desc">{cat.description}</p> : null}
                {cat.children && cat.children.length > 0 ? (
                  <div class="qx-category-children">{renderChildNodes(cat.children, site, 1)}</div>
                ) : null}
              </section>
            ))}
          </div>
        )}
      </div>
    </BaseLayout>
  );
}
