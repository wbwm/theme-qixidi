import type { SupportedLocale } from "@openrin/contracts/lite";

export interface EssayLabels {
  all: string;
  recommendedAlbums: string;
  viewAllAlbums: (n: number) => string;
  popularAuthors: string;
  popularLabels: string;
  essays: string;
  albumEssays: string;
  essayCount: (n: number) => string;
  noMore: string;
  empty: string;
  loadMore: string;
  loading: string;
  clearFilter: string;
  filterLabel: string;
  detailTitle: string;
  category: string;
  time: string;
  like: string;
  comment: string;
  detail: string;
  copyLink: string;
  copied: string;
  close: string;
  loginRequired: string;
  backToEssays: string;
  sourceSep: string;
}

const LABELS: Record<string, EssayLabels> = {
  "zh-CN": {
    all: "全部",
    recommendedAlbums: "推荐专辑",
    viewAllAlbums: (n: number) => `查看全部 ${n} 个专辑`,
    popularAuthors: "热门作者",
    popularLabels: "热门标签",
    essays: "随笔",
    albumEssays: "专辑随笔",
    essayCount: (n: number) => `${n} 篇随笔`,
    noMore: "没有更多了",
    empty: "暂无随笔",
    loadMore: "加载更多",
    loading: "加载中…",
    clearFilter: "清除筛选",
    filterLabel: "当前筛选",
    detailTitle: "随笔详情",
    category: "分类",
    time: "时间",
    like: "点赞",
    comment: "评论",
    detail: "详情",
    copyLink: "复制链接",
    copied: "已复制链接",
    close: "关闭",
    loginRequired: "请先登录",
    backToEssays: "返回随笔",
    sourceSep: "——",
  },
  "zh-TW": {
    all: "全部",
    recommendedAlbums: "推薦專輯",
    viewAllAlbums: (n: number) => `查看全部 ${n} 個專輯`,
    popularAuthors: "熱門作者",
    popularLabels: "熱門標籤",
    essays: "隨筆",
    albumEssays: "專輯隨筆",
    essayCount: (n: number) => `${n} 篇隨筆`,
    noMore: "沒有更多了",
    empty: "暫無隨筆",
    loadMore: "載入更多",
    loading: "載入中…",
    clearFilter: "清除篩選",
    filterLabel: "目前篩選",
    detailTitle: "隨筆詳情",
    category: "分類",
    time: "時間",
    like: "點讚",
    comment: "評論",
    detail: "詳情",
    copyLink: "複製連結",
    copied: "已複製連結",
    close: "關閉",
    loginRequired: "請先登入",
    backToEssays: "返回隨筆",
    sourceSep: "——",
  },
  en: {
    all: "All",
    recommendedAlbums: "Recommended Albums",
    viewAllAlbums: (n: number) => `View all ${n} albums`,
    popularAuthors: "Popular Authors",
    popularLabels: "Popular Labels",
    essays: "Essays",
    albumEssays: "Album Essays",
    essayCount: (n: number) => `${n} essays`,
    noMore: "No more essays",
    empty: "No essays yet",
    loadMore: "Load more",
    loading: "Loading…",
    clearFilter: "Clear filter",
    filterLabel: "Filter",
    detailTitle: "Essay Detail",
    category: "Category",
    time: "Time",
    like: "Like",
    comment: "Comments",
    detail: "Detail",
    copyLink: "Copy link",
    copied: "Link copied",
    close: "Close",
    loginRequired: "Please sign in first",
    backToEssays: "Back to essays",
    sourceSep: "—",
  },
  ja: {
    all: "すべて",
    recommendedAlbums: "おすすめアルバム",
    viewAllAlbums: (n: number) => `すべての ${n} アルバムを見る`,
    popularAuthors: "人気の著者",
    popularLabels: "人気のラベル",
    essays: "随筆",
    albumEssays: "アルバムの随筆",
    essayCount: (n: number) => `${n} 件`,
    noMore: "これ以上ありません",
    empty: "随筆はまだありません",
    loadMore: "もっと読み込む",
    loading: "読み込み中…",
    clearFilter: "絞り込みを解除",
    filterLabel: "絞り込み",
    detailTitle: "随筆の詳細",
    category: "分類",
    time: "日時",
    like: "いいね",
    comment: "コメント",
    detail: "詳細",
    copyLink: "リンクをコピー",
    copied: "リンクをコピーしました",
    close: "閉じる",
    loginRequired: "先にログインしてください",
    backToEssays: "随筆一覧へ",
    sourceSep: "——",
  },
};

export function getEssayLabels(locale: SupportedLocale | string): EssayLabels {
  return LABELS[locale] ?? LABELS["zh-CN"]!;
}
