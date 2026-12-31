/** Local preview generator: npx tsx scripts/preview.tsx */
import { writeFileSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { jsx, renderHtmlDocument } from "@openrin/jsx";
import { Home } from "../src/pages/Home.tsx";
import { Entry } from "../src/pages/Entry.tsx";
import { Archive } from "../src/pages/Archive.tsx";
import { Moments } from "../src/pages/Moments.tsx";
import { Tags } from "../src/pages/Tags.tsx";
import { Friends } from "../src/pages/Friends.tsx";
import { Search } from "../src/pages/Search.tsx";
import { Album } from "../src/pages/Album.tsx";

const outDir = resolve(process.cwd(), "../research4");
const css = readFileSync(resolve(process.cwd(), "dist/qixidi.css"), "utf8");

const T: Record<string, string> = {
  "entry.setupBannerTitle": "站点尚未初始化",
  "entry.setupBannerAction": "去初始化",
  "entry.readingTime": "约 {minutes} 分钟阅读",
  "entry.aiSummaryTitle": "文章摘要",
  "entry.copyCode": "复制代码",
  "entry.copiedCode": "已复制",
  "entry.emptyPosts": "还没有文章",
  "entry.untranslatedNotice": "当前显示 {resolved} 版本",
  "archive.empty": "还没有归档",
  "archive.postCount": "{count} 篇",
  "tags.empty": "还没有标签",
  "tags.detailTitle": "标签：{tag}",
  "tags.emptyDetail": "该标签下暂无文章",
  "moments.empty": "还没有动态",
  "friends.empty": "还没有友链",
  "friends.applyTitle": "申请友链",
};
function t(key: string, vars?: Record<string, unknown>): string {
  let s = T[key] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
  return s;
}

const navItems = [
  { label: "首页", href: "/", active: true },
  { label: "动态", href: "/moments" },
  { label: "归档", href: "/archive" },
  { label: "标签", href: "/tags" },
  { label: "友链", href: "/friends" },
  { label: "留言板", href: "/guestbook", folded: true },
  { label: "友链朋友圈", href: "/circle", folded: true },
  { label: "相册", href: "/album", folded: true },
  { label: "书影音墙", href: "/shelf", folded: true },
];

const site: any = {
  siteName: "叽叽歪歪",
  siteDescription: "一个中年男人的自留地",
  siteAvatar: "",
  siteFavicon: "",
  initialized: true,
  embeddedAdminEnabled: true,
  appVersion: "1.2.12",
  locale: "zh-CN",
  defaultLocale: "zh-CN",
  enabledLocales: ["zh-CN"],
  timezone: "Asia/Shanghai",
  localeLinks: [],
  navItems,
  modules: { auth: true, "ai-summary": true, search: true, comments: true, reactions: true, analytics: true },
  themeSettings: { footerSince: "2026", socialLinks: "GitHub|https://github.com/wbwm\nRSS|/rss.xml" },
  t,
};

const author = { id: 1, username: "wbwm", displayName: "龙城男人", avatarUrl: null };
const imgA = "https://picsum.photos/seed/qx1/900/600";
const imgB = "https://picsum.photos/seed/qx2/900/600";
const entries: any[] = [
  {
    id: 23, slug: "morning-coffee-light", path: "/post/morning-coffee-light", type: "post", status: "published",
    pinned: false, listed: true, coverImage: null, publishedAt: "2026-12-22T00:00:00Z", updatedAt: "2026-12-22T00:00:00Z",
    author, tags: [{ id: 9, slug: "生活", name: "生活" }, { id: 30, slug: "日常", name: "日常" }],
    category: { id: 2, slug: "Diary", name: "生活日记" }, locale: "zh-CN", requestedLocale: "zh-CN", isFallbackLocale: false,
    availableLocales: ["zh-CN"], title: "咖啡、晨光和半小时的空白", summary: "烧水、磨豆、等滤纸慢慢浸透，整个过程不需要动脑，却刚好把身体从睡意里捞出来。不给早晨安排任务，就坐在窗边看光线一点点挪过桌角。",
    aiSummary: null, readingTimeMinutes: 1,
  },
  {
    id: 21, slug: "osmanthus-evening-metro", path: "/post/osmanthus-evening-metro", type: "post", status: "published",
    pinned: false, listed: true, coverImage: imgA, publishedAt: "2026-12-18T10:00:00Z", updatedAt: "2026-12-18T10:00:00Z",
    author, tags: [{ id: 30, slug: "日常", name: "日常" }], category: { id: 2, slug: "Diary", name: "生活日记" },
    locale: "zh-CN", requestedLocale: "zh-CN", isFallbackLocale: false, availableLocales: ["zh-CN"],
    title: "桂香落在晚高峰的地铁口", summary: "下班出站时闻到一阵桂花香，才发现路边的树已经开了。人潮推着往前走，我故意慢了两步，多闻了一会儿。",
    aiSummary: null, readingTimeMinutes: 3,
  },
  {
    id: 19, slug: "on-keeping-writing", path: "/post/on-keeping-writing", type: "post", status: "published",
    pinned: true, listed: true, coverImage: null, publishedAt: "2026-12-11T09:00:00Z", updatedAt: "2026-12-11T09:00:00Z",
    author, tags: [{ id: 18, slug: "写作", name: "写作" }], category: { id: 1, slug: "Event", name: "大事记" },
    locale: "zh-CN", requestedLocale: "zh-CN", isFallbackLocale: false, availableLocales: ["zh-CN"],
    title: "关于持续写下去这件事", summary: "写东西最难的不是写好，而是坐下来开始写。把标准放低一点，先记下来，再慢慢整理，反而能坚持得更久。",
    aiSummary: null, readingTimeMinutes: 5,
  },
  {
    id: 17, slug: "weekend-lake", path: "/post/weekend-lake", type: "post", status: "published",
    pinned: false, listed: true, coverImage: imgB, publishedAt: "2026-11-29T09:00:00Z", updatedAt: "2026-11-29T09:00:00Z",
    author, tags: [{ id: 9, slug: "生活", name: "生活" }], category: { id: 2, slug: "Diary", name: "生活日记" },
    locale: "zh-CN", requestedLocale: "zh-CN", isFallbackLocale: false, availableLocales: ["zh-CN"],
    title: "周末去湖边走了走", summary: "天气不算好，云层压得很低，但风很舒服。沿着湖边走了一个下午，回来的时候天已经黑了。",
    aiSummary: null, readingTimeMinutes: 2,
  },
  {
    id: 15, slug: "deploy-notes", path: "/post/deploy-notes", type: "post", status: "published",
    pinned: false, listed: true, coverImage: null, publishedAt: "2026-11-15T09:00:00Z", updatedAt: "2026-11-15T09:00:00Z",
    author, tags: [{ id: 28, slug: "建站", name: "建站" }], category: { id: 3, slug: "Effort", name: "努力着" },
    locale: "zh-CN", requestedLocale: "zh-CN", isFallbackLocale: false, availableLocales: ["zh-CN"],
    title: "把博客搬到 Cloudflare Workers 之后", summary: "迁移花了两个晚上，踩了不少坑，但访问速度和稳定性都比之前好很多。记录一下过程和几个容易忽略的细节。",
    aiSummary: null, readingTimeMinutes: 6,
  },
  {
    id: 12, slug: "reading-notes", path: "/post/reading-notes", type: "post", status: "published",
    pinned: false, listed: true, coverImage: null, publishedAt: "2026-10-28T09:00:00Z", updatedAt: "2026-10-28T09:00:00Z",
    author, tags: [{ id: 18, slug: "写作", name: "写作" }], category: { id: 1, slug: "Event", name: "大事记" },
    locale: "zh-CN", requestedLocale: "zh-CN", isFallbackLocale: false, availableLocales: ["zh-CN"],
    title: "最近的几本闲书", summary: "断断续续读完了三本书，都不算厚，却值得反复翻。记一点零碎的感想，算是给这个月留个记号。",
    aiSummary: null, readingTimeMinutes: 4,
  },
];

const momentBody = (text: string, imgs: string[]) =>
  `<p>${text}</p>\n` + imgs.map((u) => `<p><img src="${u}" alt="" loading="lazy"></p>`).join("\n");
const moments: any[] = [
  {
    id: 4, authorId: 1, authorName: "龙城男人", authorAvatar: null,
    contentMd: "今晚不写代码了，打算把囤了很久的那部剧看两集，早些睡。\n\n![夜色](/blob/a.webp)",
    renderedHtml: momentBody("今晚不写代码了，打算把囤了很久的那部剧看两集，早些睡。", [imgA]),
    media: [], createdAt: "2026-12-22T08:04:42.649Z", updatedAt: "2026-12-22T08:04:42.649Z",
  },
  {
    id: 3, authorId: 1, authorName: "龙城男人", authorAvatar: null,
    contentMd: "傍晚出去走了一圈，路边的桂花开了，风一吹全是香味。",
    renderedHtml: momentBody("傍晚出去走了一圈，路边的桂花开了，风一吹全是香味。", [imgB]),
    media: [], createdAt: "2026-12-19T10:20:00.000Z", updatedAt: "2026-12-19T10:20:00.000Z",
  },
  {
    id: 2, authorId: 1, authorName: "龙城男人", authorAvatar: null,
    contentMd: "最近开始重新整理旧照片，发现很多当时觉得普通的画面，现在看起来都挺珍贵。",
    renderedHtml: momentBody("最近开始重新整理旧照片，发现很多当时觉得普通的画面，现在看起来都挺珍贵。", []),
    media: [], createdAt: "2026-11-30T13:05:00.000Z", updatedAt: "2026-11-30T13:05:00.000Z",
  },
  {
    id: 1, authorId: 1, authorName: "龙城男人", authorAvatar: null,
    contentMd: "新博客总算搭起来了，慢慢写吧。",
    renderedHtml: momentBody("新博客总算搭起来了，慢慢写吧。", []),
    media: [], createdAt: "2026-11-02T02:30:00.000Z", updatedAt: "2026-11-02T02:30:00.000Z",
  },
];

const emptySlots: any = { headerActions: null };

const cssLink = `<link rel="stylesheet" href="file:///${resolve(process.cwd(), "dist/qixidi.css").replace(/\\/g, "/")}">`;
function write(name: string, node: any) {
  let html = renderHtmlDocument(node);
  html = html.replace("</head>", `${cssLink}\n<style>${css.replace(/<\/style>/g, "")}</style></head>`);
  writeFileSync(resolve(outDir, name), html, "utf8");
  console.log("wrote", name);
}

const renderHome: any = { origin: "https://jjww.cc", pathname: "/", headAssets: null, bodyEndAssets: null };
write("prev-home.html", Home({ model: { site, entries, total: 32, page: 1, pageSize: 6 }, slots: emptySlots, render: renderHome } as any));

const archiveGroups = [
  { year: "2026", entries: entries.slice(0, 4) },
  { year: "2025", entries: entries.slice(4) },
];
write("prev-archive.html", Archive({ model: { site, groups: archiveGroups }, slots: emptySlots, render: { ...renderHome, pathname: "/archive" } } as any));

write("prev-moments.html", Moments({ model: { site, moments, total: 4, page: 1, pageSize: 10 }, slots: emptySlots, render: { ...renderHome, pathname: "/moments" } } as any));

const detailEntry = {
  ...entries[2],
  contentMd: "",
  renderedHtml: `<p>　　写东西最难的不是写好，而是坐下来开始写。把标准放低一点，先记下来，再慢慢整理，反而能坚持得更久。</p>
<h2>先坐下来</h2>
<p>以前总想着要写点“值得写”的东西，结果往往一个字都没落下。后来换了个方式：每天只记三句话，不追求完整，也不追求好看。</p>
<blockquote><p>完成比完美更重要。</p></blockquote>
<p>慢慢发现，素材其实是攒出来的。今天觉得没什么可写，翻一翻前几天的碎记，总能找到一点线索。</p>
<h2>降低标准</h2>
<ul><li>写给自己看，不必端着；</li><li>先写下来，再谈修改；</li><li>短一点也没关系。</li></ul>
<p>这样做了一段时间，博客反而更新得更勤了。重要的是保持手感，而不是每一篇都成为代表作。</p>
<pre><code class="language-js">const write = (text) =&gt; {
  console.log(text);
};</code></pre>`,
  toc: [
    { id: "先坐下来", text: "先坐下来", depth: 2 },
    { id: "降低标准", text: "降低标准", depth: 2 },
  ],
  features: { hasMath: false },
};
write(
  "prev-entry.html",
  Entry({
    model: { site, entry: detailEntry, stats: { entryId: 19, pv: 23, uv: 10 }, comments: [
      { id: 101, entryId: 19, parentId: null, authorName: "阿澄", authorAvatar: null, authorWebsite: "https://example.com", isRegisteredUser: false, content: "写得真好，最近也在试着每天记一点东西。", createdAt: "2026-12-20T10:00:00.000Z" },
      { id: 102, entryId: 19, parentId: null, authorName: "晚柚", authorAvatar: null, authorWebsite: null, isRegisteredUser: false, content: "先坐下来这句太真实了。", createdAt: "2026-12-21T09:30:00.000Z" },
      { id: 103, entryId: 19, parentId: 102, authorName: "龙城男人", authorAvatar: null, authorWebsite: null, isRegisteredUser: true, content: "是的，开始比写好重要。", createdAt: "2026-12-21T12:00:00.000Z" },
    ] },
    slots: {
      ...emptySlots,
      afterProse: jsx("div", { class: "rin-reactions", children: "❤️ 觉得这篇文章不错？点个表情鼓励一下吧" }),
      afterContent: jsx("div", { class: "rin-comments-wrap", children: "评论区由评论插件渲染" }),
    },
    render: { ...renderHome, pathname: "/post/on-keeping-writing", bodyEndAssets: null },
  } as any),
);

const tags = [
  { id: 9, slug: "生活", name: "生活", count: 11 },
  { id: 18, slug: "写作", name: "写作", count: 4 },
  { id: 30, slug: "日常", name: "日常", count: 3 },
  { id: 28, slug: "建站", name: "建站", count: 2 },
  { id: 1, slug: "cloudflare-workers", name: "cloudflare-workers", count: 2 },
];
write("prev-tags.html", Tags({ model: { site, tags }, slots: emptySlots, render: { ...renderHome, pathname: "/tags" } } as any));

const friends = [
  { id: 2, name: "山月记", description: "写代码、读闲书，记录每周碎碎念", avatarUrl: "https://api.dicebear.com/9.x/identicon/svg?seed=shanyue", siteUrl: "https://shanyue.example.com/", healthStatus: "ok" },
  { id: 3, name: "清欢小筑", description: "人间有味是清欢", avatarUrl: "https://api.dicebear.com/9.x/identicon/svg?seed=qinghuan", siteUrl: "https://example.com/", healthStatus: "ok" },
  { id: 4, name: "慢半拍", description: "记录生活里的小确幸", avatarUrl: "https://api.dicebear.com/9.x/identicon/svg?seed=manbanpai", siteUrl: "https://example.org/", healthStatus: "unreachable" },
];
write("prev-friends.html", Friends({ model: { site, friends }, slots: emptySlots, render: { ...renderHome, pathname: "/friends" } } as any));

write("prev-search.html", Search({ model: { site, initialQuery: "" }, slots: emptySlots, render: { ...renderHome, pathname: "/search" } } as any));

const photoSeeds: Array<[string, number, number]> = [
  ["qxa1", 600, 900], ["qxa2", 600, 800], ["qxa3", 600, 600], ["qxa4", 600, 1000],
  ["qxa5", 600, 720], ["qxa6", 600, 860], ["qxa7", 600, 640], ["qxa8", 600, 940],
  ["qxa9", 600, 780], ["qxa10", 600, 660], ["qxa11", 600, 880], ["qxa12", 600, 760],
  ["qxa13", 600, 840], ["qxa14", 600, 680], ["qxa15", 600, 900], ["qxa16", 600, 720],
];
const photoDates = [
  "2026-12-22T08:00:00Z", "2026-12-19T10:00:00Z", "2026-12-11T09:00:00Z", "2026-12-08T12:00:00Z",
  "2026-11-29T09:00:00Z", "2026-11-20T09:00:00Z", "2026-11-15T09:00:00Z", "2026-11-02T09:00:00Z",
  "2026-10-28T09:00:00Z", "2026-10-12T09:00:00Z", "2026-09-18T09:00:00Z", "2026-09-02T09:00:00Z",
  "2026-08-15T09:00:00Z", "2026-08-03T09:00:00Z", "2025-12-24T09:00:00Z", "2025-11-11T09:00:00Z",
];
const albumPhotos = photoSeeds.map(([seed, w, h], i) => {
  const kind = i % 3 === 2 ? "moment" : "entry";
  return {
    id: `demo-${i}`,
    kind,
    url: `https://picsum.photos/seed/${seed}/${w}/${h}`,
    original: `https://picsum.photos/seed/${seed}/1200/${Math.round((1200 * h) / w)}`,
    date: photoDates[i],
    href: `/post/demo-${i}`,
    title: `示例图片 ${i + 1}`,
    excerpt: "",
    authorName: "龙城男人",
    noteId: kind === "moment" ? 4 - (i % 4) : undefined,
  };
});
write("prev-album.html", Album({ model: { site, photos: albumPhotos as any }, slots: emptySlots, render: { ...renderHome, pathname: "/album" } } as any));
