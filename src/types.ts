import type { EntryFeatures, RenderMode, SupportedLocale, TocItem } from "@openrin/contracts/lite";
import type { SsrNode, ThemeBaseSlots, ThemeSiteViewModel } from "@openrin/theme-sdk";

export interface TagDTO {
  id: number;
  slug: string;
  name: string;
  count?: number;
}

export interface CategorySummaryDTO {
  id: number;
  slug: string;
  name: string;
}

export interface CategoryDTO {
  id: number;
  slug: string;
  name: string;
  description: string;
  parentId: number | null;
  sortOrder: number;
  postCount: number;
  children?: CategoryDTO[];
}

export interface AuthorSummaryDTO {
  id: number;
  username: string;
  displayName: string;
  avatarUrl: string | null;
}

export interface EntrySummaryDTO {
  id: number;
  slug: string;
  path?: string;
  type: "post" | "page";
  status: "draft" | "published" | "archived";
  pinned: boolean;
  listed: boolean;
  coverImage: string | null;
  publishedAt: string | null;
  updatedAt: string;
  author: AuthorSummaryDTO;
  tags: TagDTO[];
  category?: CategorySummaryDTO | null;
  locale: SupportedLocale;
  requestedLocale: SupportedLocale;
  isFallbackLocale: boolean;
  availableLocales: SupportedLocale[];
  title: string;
  summary: string;
  aiSummary: string | null;
  readingTimeMinutes: number;
  isProtected?: boolean;
  passwordHint?: string | null;
}

export interface EntryDetailDTO extends EntrySummaryDTO {
  contentMd: string;
  renderedHtml: string;
  toc: TocItem[];
  features: EntryFeatures;
  renderVersion: number;
  renderMode: RenderMode;
}

export interface EntryStatsDTO {
  entryId: number;
  pv: number;
  uv: number;
}

export interface CommentDTO {
  id: number;
  entryId: number;
  parentId: number | null;
  authorName: string;
  authorAvatar: string | null;
  authorWebsite: string | null;
  isRegisteredUser: boolean;
  content: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

export interface MomentDTO {
  id: number;
  authorId: number;
  authorName: string;
  authorAvatar: string | null;
  contentMd: string;
  renderedHtml: string;
  media: string[];
  createdAt: string;
  updatedAt: string;
}

export interface FriendDTO {
  id: number;
  name: string;
  description: string;
  avatarUrl: string;
  siteUrl: string;
  rssUrl: string | null;
  status: "pending" | "approved" | "rejected";
  healthStatus: string;
  lastCheckedAt: string | null;
  sortOrder: number;
  createdAt: string;
}

export interface ArchiveYearGroup {
  year: string;
  entries: EntrySummaryDTO[];
}

export interface HomePageViewModel {
  site: ThemeSiteViewModel;
  entries: EntrySummaryDTO[];
  page: number;
  pageSize: number;
  total: number;
}

export interface EntryPageViewModel {
  site: ThemeSiteViewModel;
  entry: EntryDetailDTO;
  stats?: EntryStatsDTO;
  comments?: CommentDTO[];
}

export interface ArchivePageViewModel {
  site: ThemeSiteViewModel;
  groups: ArchiveYearGroup[];
}

export interface TagsPageViewModel {
  site: ThemeSiteViewModel;
  tags: TagDTO[];
}

export interface TagDetailPageViewModel {
  site: ThemeSiteViewModel;
  tagName: string;
  tagSlug: string;
  entries: EntrySummaryDTO[];
  total?: number;
  page?: number;
  pageSize?: number;
}

export interface CategoriesPageViewModel {
  site: ThemeSiteViewModel;
  categories: CategoryDTO[];
  flatCategories?: CategoryDTO[];
}

export interface CategoryDetailPageViewModel {
  site: ThemeSiteViewModel;
  category: CategoryDTO;
  ancestors: CategorySummaryDTO[];
  children: CategoryDTO[];
  entries: EntrySummaryDTO[];
  total: number;
  page: number;
  pageSize: number;
}

export interface MomentsPageViewModel {
  site: ThemeSiteViewModel;
  moments: MomentDTO[];
  total?: number;
  page?: number;
  pageSize?: number;
}

export interface MomentDetailViewModel {
  site: ThemeSiteViewModel;
  prefix: string;
  moment: {
    id: number;
    authorId: number;
    contentMd: string;
    renderedHtml: string;
    media: string[];
    createdAt: string;
    updatedAt: string;
  } | null;
  author: {
    id: number;
    username: string;
    displayName: string;
    avatarUrl: string;
  } | null;
  prevId: number | null;
  nextId: number | null;
}

export interface FriendsPageViewModel {
  site: ThemeSiteViewModel;
  friends: FriendDTO[];
  noticeHtml?: string;
}

export interface AlbumPhotoDTO {
  id: string;
  kind: "moment" | "entry";
  url: string;
  original?: string;
  date: string;
  href?: string;
  title?: string;
  excerpt?: string;
  authorName?: string;
  authorAvatar?: string;
  noteId?: number;
}

export interface AlbumPageViewModel {
  site: ThemeSiteViewModel;
  photos: AlbumPhotoDTO[];
}

export interface SearchPageViewModel {
  site: ThemeSiteViewModel;
  initialQuery: string;
}

export interface EssayDTO {
  id: number;
  content: string;
  author: string;
  worksName: string;
  groupId: number | null;
  groupName: string;
  albumId: number | null;
  albumName: string;
  labels: string[];
  likeTimes: number;
  liked: boolean;
  commentCount: number;
  createdAt: string;
}

export interface EssayGroupDTO {
  id: number;
  name: string;
  sortOrder: number;
  count: number;
}

export interface EssayAlbumDTO {
  id: number;
  name: string;
  cover: string;
  brief: string;
  createdAt: string;
  count: number;
}

export interface EssayStatDTO {
  author: string;
  count: number;
}

export interface EssayLabelStatDTO {
  label: string;
  count: number;
}

export interface EssaysPageViewModel {
  site: ThemeSiteViewModel;
  prefix: string;
  groups: EssayGroupDTO[];
  albums: EssayAlbumDTO[];
  totalAlbums: number;
  popularAuthors: EssayStatDTO[];
  popularLabels: EssayLabelStatDTO[];
  essays: EssayDTO[];
  total: number;
  page: number;
  pageSize: number;
  filters: {
    groupId: number | null;
    albumId: number | null;
    label: string;
    author: string;
    albumName: string;
  };
}

export interface EssayAlbumPageViewModel {
  site: ThemeSiteViewModel;
  prefix: string;
  album: EssayAlbumDTO | null;
  essays: EssayDTO[];
}

export interface EssayDetailViewModel {
  site: ThemeSiteViewModel;
  prefix: string;
  essay: EssayDTO | null;
  initialComments: CommentDTO[];
  siteTitle: string;
}

export interface EntryPageSlots extends ThemeBaseSlots {
  entryMeta?: SsrNode;
  beforeContent?: SsrNode;
  readonly afterProse?: SsrNode;
  afterContent?: SsrNode;
}

export interface FriendsPageSlots extends ThemeBaseSlots {
  friendApply?: SsrNode;
}

export interface SearchPageSlots extends ThemeBaseSlots {
  searchIsland?: SsrNode;
}

export type BlogThemeHostI18nKey =
  | "entry.pinned"
  | "entry.readingTime"
  | "entry.untranslatedNotice"
  | "entry.publishedOn"
  | "entry.updatedOn"
  | "entry.aiSummaryTitle"
  | "entry.emptyPosts"
  | "archive.title"
  | "archive.subtitle"
  | "archive.empty"
  | "archive.postCount"
  | "tags.title"
  | "tags.subtitle"
  | "tags.empty"
  | "tags.detailTitle"
  | "tags.emptyDetail"
  | "moments.title"
  | "moments.subtitle"
  | "moments.empty"
  | "friends.title"
  | "friends.subtitle"
  | "friends.empty"
  | "friends.unreachable"
  | "friends.applyTitle"
  | "search.title"
  | "search.subtitle";

declare module "@openrin/i18n" {
  interface I18nKeyRegistry extends Record<BlogThemeHostI18nKey, true> {}
}
