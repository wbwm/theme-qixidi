import type { SupportedLocale } from "@openrin/contracts/lite";

export interface UiText {
  latest: string;
  moments: string;
  archiveTitle: string;
}

const TEXT: Record<string, UiText> = {
  "zh-CN": { latest: "最新", moments: "动态", archiveTitle: "归档" },
  "zh-TW": { latest: "最新", moments: "動態", archiveTitle: "歸檔" },
  ja: { latest: "最新", moments: "つぶやき", archiveTitle: "アーカイブ" },
  en: { latest: "Latest", moments: "Moments", archiveTitle: "Archive" },
};

export function getUiText(locale: SupportedLocale): UiText {
  return TEXT[locale] ?? TEXT["zh-CN"];
}
