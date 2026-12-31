import type { SsrNode } from "@openrin/theme-sdk";

interface Props {
  title: string;
  count?: string;
  action?: SsrNode;
  subtitle?: string;
}

/** Simple page header like the reference "标签 共 56 个" row. */
export function QixidiPageHeading({ title, count, action, subtitle }: Props) {
  return (
    <header class="qx-page-head">
      <div class="qx-page-head-left">
        <h1 class="qx-page-title">{title}</h1>
        {count ? <span class="qx-page-count">{count}</span> : null}
      </div>
      {action ? <div class="qx-page-head-action">{action}</div> : null}
      {subtitle ? <p class="qx-page-subtitle">{subtitle}</p> : null}
    </header>
  );
}
