import type { ThemeMetadata } from "@openrin/contracts/lite";
import { themeQixidiSettingsSchema } from "./settings.ts";

export const themeQixidiMeta: ThemeMetadata = {
  id: "qixidi",
  name: "Qixidi",
  version: "1.0.0",
  description:
    "Personal knowledge-community theme inspired by yuziwei.cn: pill navbar, numbered feed, stats sidebar, time-notes moments page and timeline archive.",
  i18n: {
    "zh-CN": {
      name: "栖息地",
      description:
        "参考 yuziwei.cn 的栖息地主题：胶囊导航与搜索、编号文章流与统计侧栏、左右分栏的时光小记动态页，以及年份时间线归档页。",
    },
    "zh-TW": {
      name: "棲息地",
      description:
        "參考 yuziwei.cn 的棲息地主題：膠囊導航與搜尋、編號文章流與統計側欄、左右分欄的時光小記動態頁，以及年份時間線歸檔頁。",
    },
  },
  author: "jjww.cc",
  builtInThemeToggle: true,
  settingsSchema: themeQixidiSettingsSchema,
};

export default themeQixidiMeta;
