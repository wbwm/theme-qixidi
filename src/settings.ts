import type { ThemeSettingsSchema } from "@openrin/contracts/lite";

export const themeQixidiSettingsSchema = [
  {
    key: "accentColor",
    label: "Accent Color",
    description: "Primary color used by links, active tabs, month headers and buttons",
    i18n: {
      "zh-CN": {
        label: "强调色",
        description: "用于链接、选中标签、月份标题与按钮；下方开启「恢复默认强调色」时忽略此项",
      },
    },
    type: "color",
    defaultValue: "#3d5a80",
  },
  {
    key: "resetAccent",
    label: "Restore Default Accent",
    description: "Enable and save to ignore the custom accent color above and restore #3d5a80",
    i18n: {
      "zh-CN": {
        label: "恢复默认强调色",
        description: "开启并保存后忽略上方自定义颜色，恢复主题默认的墨蓝色 #3d5a80",
      },
    },
    type: "boolean",
    defaultValue: false,
  },
  {
    key: "loadWebFonts",
    label: "Load Web Fonts",
    description: "Load Noto Serif SC, Noto Sans SC, Inter and LXGW WenKai from CDN",
    i18n: {
      "zh-CN": {
        label: "加载网络字体",
        description: "从 CDN 加载思源宋体、思源黑体、Inter 与霞鹜文楷；关闭后回退系统字体",
      },
    },
    type: "boolean",
    defaultValue: true,
  },
  {
    key: "homeMode",
    label: "Homepage Feed Mode",
    i18n: { "zh-CN": { label: "首页文章流模式" } },
    type: "select",
    defaultValue: "auto",
    options: [
      {
        label: "Auto load more on scroll",
        value: "auto",
        i18n: { "zh-CN": "滚动到底部自动加载更多" },
      },
      {
        label: "Pagination buttons",
        value: "paginated",
        i18n: { "zh-CN": "底部分页按钮" },
      },
    ],
  },
  {
    key: "showSidebar",
    label: "Show Right Sidebar",
    description: "Site stats, hot posts ranking and site info card on the right of home and archive",
    i18n: {
      "zh-CN": {
        label: "显示右侧边栏",
        description: "首页与归档页右侧显示站点数据、热门文章与站点信息卡片",
      },
    },
    type: "boolean",
    defaultValue: true,
  },
  {
    key: "siteSlogan",
    label: "Sidebar Slogan",
    description: "Shown in the site info card; leave empty to use the site description",
    i18n: {
      "zh-CN": { label: "侧栏站点标语", description: "站点信息卡片中的标语；留空时使用站点简介" },
    },
    type: "text",
    defaultValue: "",
  },
  {
    key: "showHotPosts",
    label: "Show Hot Posts",
    description: "Show the top-10 ranking card in the sidebar",
    i18n: { "zh-CN": { label: "显示热门文章", description: "侧边栏显示 1-10 排行的热门文章卡片" } },
    type: "boolean",
    defaultValue: true,
  },
  {
    key: "showRunningTime",
    label: "Show Running Time",
    description: "Display the running-days badge in the sidebar site info card",
    i18n: { "zh-CN": { label: "显示本站运行天数" } },
    type: "boolean",
    defaultValue: true,
  },
  {
    key: "footerSince",
    label: "Site Launch Year",
    description: "Used for the running-time badge and copyright range",
    i18n: { "zh-CN": { label: "建站年份", description: "用于运行天数与版权年份区间" } },
    type: "text",
    defaultValue: "2026",
  },
  {
    key: "socialLinks",
    label: "Social Links",
    description: "One per line in Name|URL format, shown in the sidebar site info card",
    i18n: {
      "zh-CN": {
        label: "社交链接",
        description: "每行一条，格式为「名称|链接」，如 GitHub|https://github.com/yourname",
      },
    },
    type: "textarea",
    defaultValue: "",
  },
  {
    key: "showAdminEntry",
    label: "Show Admin Entry",
    i18n: { "zh-CN": { label: "显示管理后台入口" } },
    type: "boolean",
    defaultValue: true,
  },
] as const satisfies ThemeSettingsSchema;
