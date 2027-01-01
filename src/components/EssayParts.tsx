import { getEssayLabels } from "../essay-labels.ts";
import { getDatePartsInTz } from "../lib/format-time.ts";
import type {
  EssayAlbumDTO,
  EssayDTO,
  EssayGroupDTO,
  EssayLabelStatDTO,
  EssayStatDTO,
} from "../types.ts";

export function essayHref(prefix: string, path: string): string {
  return `${prefix}${path}`;
}

function Icon({ name, cls = "qx-essay-icon" }: { name: string; cls?: string }) {
  const d: Record<string, string> = {
    folder: "M5 4h4l3 3h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2",
    user: "M6 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2",
    hash: "M5 9h14 M5 15h14 M11 4L7 20 M17 4l-4 16",
    heart: "M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z",
    comment: "M7.9 20A9 9 0 1 0 4 16.1L2 22Z",
    chevronRight: "m9 18 6-6-6-6",
    chevronDown: "m6 9 6 6 6-6",
    link: "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71 M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71",
    share: "M8.59 13.51 15.42 17.49 M15.41 6.51 8.59 10.49",
    x: "M18 6 6 18M6 6l12 12",
    book: "M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20",
    arrowLeft: "m12 19-7-7 7-7 M19 12H5",
  };
  return (
    <svg
      class={cls}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      {(d[name] ?? "").split(" M").map((seg, i) => (
        <path d={i === 0 ? seg : "M" + seg} />
      ))}
      {name === "user" ? <circle cx="12" cy="7" r="4" /> : null}
      {name === "share" ? (
        <>
          <circle cx="18" cy="5" r="3" />
          <circle cx="6" cy="12" r="3" />
          <circle cx="18" cy="19" r="3" />
        </>
      ) : null}
    </svg>
  );
}

export function formatEssayRelative(iso: string): string {
  const t = new Date(iso).getTime();
  if (!Number.isFinite(t)) return "";
  const diff = Math.max(0, Date.now() - t);
  const min = Math.floor(diff / 60_000);
  if (min < 1) return "刚刚";
  if (min < 60) return `${min}分钟前`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}小时前`;
  const day = Math.floor(hr / 24);
  if (day < 30) return `${day}天前`;
  const month = Math.floor(day / 30);
  if (month < 12) return `${month}个月前`;
  return `${Math.floor(day / 365)}年前`;
}

export function formatEssayDate(iso: string, tz = "Asia/Shanghai"): string {
  const p = getDatePartsInTz(iso, tz);
  return p ? `${p.year}年${Number(p.month)}月${Number(p.day)}日` : iso.slice(0, 10);
}

export function sourceText(essay: EssayDTO): string {
  const parts: string[] = [];
  if (essay.author) parts.push(essay.author);
  if (essay.worksName) parts.push(`《${essay.worksName}》`);
  return parts.length ? `—— ${parts.join(" ")}` : "";
}

export function EssayCard({ essay, prefix }: { essay: EssayDTO; prefix: string }) {
  const labels = getEssayLabels("zh-CN");
  const src = sourceText(essay);
  return (
    <article
      class="qx-essay-card"
      data-qx-essay-id={String(essay.id)}
      style={{ "--delay": String(Math.min(essay.id % 8, 7)) }}
    >
      <div
        class="qx-essay-card-content"
        data-qx-essay-open={String(essay.id)}
        role="button"
        tabindex="0"
      >
        {essay.content}
      </div>
      {src ? (
        <div class="qx-essay-card-source">
          <span class="qx-essay-source-sep">——</span>
          <span class="qx-essay-author-name">{essay.author}</span>
          {essay.worksName ? <span class="qx-essay-work-name">《{essay.worksName}》</span> : null}
        </div>
      ) : null}
      <div class="qx-essay-card-meta">
        {essay.groupName ? (
          <a class="qx-essay-meta-badge" href={essayHref(prefix, `/essays?groupId=${essay.groupId}`)}>
            <Icon name="folder" cls="qx-essay-meta-icon" />
            <span>{essay.groupName}</span>
          </a>
        ) : null}
        {essay.albumName ? (
          <a class="qx-essay-meta-badge" href={essayHref(prefix, `/essays?albumId=${essay.albumId}`)}>
            <Icon name="book" cls="qx-essay-meta-icon" />
            <span>{essay.albumName}</span>
          </a>
        ) : null}
        {essay.labels.slice(0, 4).map((label) => (
          <a
            class="qx-essay-meta-badge"
            href={essayHref(prefix, `/essays?label=${encodeURIComponent(label)}`)}
          >
            <span># {label}</span>
          </a>
        ))}
      </div>
      <div class="qx-essay-card-footer">
        <div class="qx-essay-footer-left">
          <span class="qx-essay-time">{formatEssayRelative(essay.createdAt)}</span>
        </div>
        <button
          type="button"
          class={`qx-essay-stat qx-essay-like${essay.liked ? " is-liked" : ""}`}
          data-qx-essay-like={String(essay.id)}
          aria-label={labels.like}
          aria-pressed={essay.liked ? "true" : "false"}
        >
          <Icon name="heart" cls="qx-essay-stat-icon" />
          <span data-qx-essay-like-count="">{essay.likeTimes}</span>
        </button>
      </div>
    </article>
  );
}

export function EssayMetaBadges({ essay, prefix }: { essay: EssayDTO; prefix: string }) {
  return (
    <div class="qx-essay-meta-row">
      {essay.groupName ? (
        <a class="qx-essay-meta-badge" href={essayHref(prefix, `/essays?groupId=${essay.groupId}`)}>
          <Icon name="folder" cls="qx-essay-meta-icon" />
          <span>{essay.groupName}</span>
        </a>
      ) : null}
      {essay.albumName ? (
        <a class="qx-essay-meta-badge" href={essayHref(prefix, `/essays/album/${essay.albumId}`)}>
          <Icon name="book" cls="qx-essay-meta-icon" />
          <span>{essay.albumName}</span>
        </a>
      ) : null}
      {essay.labels.map((label) => (
        <a
          class="qx-essay-label-tag"
          href={essayHref(prefix, `/essays?label=${encodeURIComponent(label)}`)}
        >
          {label}
        </a>
      ))}
    </div>
  );
}

export function EssaySidebar({
  prefix,
  albums,
  totalAlbums,
  popularAuthors,
  popularLabels,
  activeAlbumId,
}: {
  prefix: string;
  albums: EssayAlbumDTO[];
  totalAlbums: number;
  popularAuthors: EssayStatDTO[];
  popularLabels: EssayLabelStatDTO[];
  activeAlbumId: number | null;
}) {
  const L = getEssayLabels("zh-CN");
  return (
    <div class="reading-essays-sidebar" data-qx-essay-sidebar="">
      <section class="qx-essay-side-section">
        <div class="qx-essay-section-title">
          <Icon name="folder" cls="qx-essay-section-icon" />
          <span>{L.recommendedAlbums}</span>
        </div>
        <div class="qx-essay-album-list">
          {albums.slice(0, 5).map((album) => (
            <a
              class={`qx-essay-album-card${activeAlbumId === album.id ? " active" : ""}`}
              href={essayHref(prefix, `/essays?albumId=${album.id}`)}
            >
              <div class="qx-essay-album-cover">
                {album.cover ? (
                  <img src={album.cover} alt={album.name} loading="lazy" referrerpolicy="no-referrer" />
                ) : (
                  <span>{album.name.slice(0, 1)}</span>
                )}
              </div>
              <div class="qx-essay-album-info">
                <div class="qx-essay-album-name">{album.name}</div>
                <div class="qx-essay-album-count">{L.essayCount(album.count)}</div>
              </div>
            </a>
          ))}
        </div>
        <button type="button" class="qx-essay-view-all" data-qx-essay-view-albums="">
          <span>{L.viewAllAlbums(totalAlbums || albums.length)}</span>
          <Icon name="chevronRight" cls="qx-essay-btn-icon" />
        </button>
      </section>

      <section class="qx-essay-side-section">
        <div class="qx-essay-section-title is-clickable" data-qx-essay-collapse="">
          <Icon name="user" cls="qx-essay-section-icon" />
          <span>{L.popularAuthors}</span>
          <Icon name="chevronDown" cls="qx-essay-chevron expanded" />
        </div>
        <div class="qx-essay-tag-cloud">
          {popularAuthors.map((a) => (
            <a
              class="qx-essay-tag-item"
              href={essayHref(prefix, `/essays?author=${encodeURIComponent(a.author)}`)}
            >
              {a.author} +{a.count}
            </a>
          ))}
        </div>
      </section>

      <section class="qx-essay-side-section">
        <div class="qx-essay-section-title is-clickable" data-qx-essay-collapse="">
          <Icon name="hash" cls="qx-essay-section-icon" />
          <span>{L.popularLabels}</span>
          <Icon name="chevronDown" cls="qx-essay-chevron expanded" />
        </div>
        <div class="qx-essay-tag-cloud">
          {popularLabels.map((l) => (
            <a
              class="qx-essay-tag-item"
              href={essayHref(prefix, `/essays?label=${encodeURIComponent(l.label)}`)}
            >
              # {l.label} +{l.count}
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}

export function EssayAlbumModal({ albums, prefix }: { albums: EssayAlbumDTO[]; prefix: string }) {
  const L = getEssayLabels("zh-CN");
  return (
    <div class="qx-essay-modal" data-qx-essay-album-modal="" hidden>
      <div class="qx-essay-modal-backdrop" data-qx-essay-album-close="" />
      <div class="qx-essay-modal-dialog" role="dialog" aria-modal="true" aria-label={L.recommendedAlbums}>
        <div class="qx-essay-modal-header">
          <h2>{L.recommendedAlbums}</h2>
          <button type="button" class="qx-essay-icon-btn" data-qx-essay-album-close="" aria-label={L.close}>
            <Icon name="x" cls="qx-essay-btn-icon" />
          </button>
        </div>
        <div class="qx-essay-modal-grid">
          {albums.map((album) => (
            <a
              class="qx-essay-modal-album"
              href={essayHref(prefix, `/essays/album/${album.id}`)}
            >
              <div class="qx-essay-modal-cover">
                {album.cover ? (
                  <img src={album.cover} alt={album.name} loading="lazy" referrerpolicy="no-referrer" />
                ) : (
                  <span>{album.name.slice(0, 1)}</span>
                )}
              </div>
              <div class="qx-essay-modal-album-name">{album.name}</div>
              <div class="qx-essay-modal-album-meta">{L.essayCount(album.count)}</div>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

export function EssayDetailHeading({
  essay,
  prefix,
  tz = "Asia/Shanghai",
}: {
  essay: EssayDTO;
  prefix: string;
  tz?: string;
}) {
  const L = getEssayLabels("zh-CN");
  const src = sourceText(essay);
  return (
    <div class="qx-essay-detail-heading">
      <div class="qx-essay-detail-content">{essay.content}</div>
      {src ? (
        <div class="qx-essay-detail-source">
          <span>{L.sourceSep}</span>
          <span class="qx-essay-author-name">{essay.author}</span>
          {essay.worksName ? <span class="qx-essay-work-name">《{essay.worksName}》</span> : null}
        </div>
      ) : null}
      <div class="qx-essay-detail-divider" />
      <div class="qx-essay-detail-meta">
        <div class="qx-essay-detail-meta-row">
          <span class="qx-essay-meta-label">{L.category}</span>
          <span>{essay.groupName || "—"}</span>
        </div>
        <div class="qx-essay-detail-meta-row">
          <span class="qx-essay-meta-label">{L.time}</span>
          <span>{formatEssayDate(essay.createdAt, tz)}</span>
        </div>
      </div>
      {essay.albumId ? (
        <div class="qx-essay-detail-album">
          <a href={essayHref(prefix, `/essays/album/${essay.albumId}`)}>
            <Icon name="book" cls="qx-essay-meta-icon" />
            <span>{essay.albumName}</span>
          </a>
        </div>
      ) : null}
    </div>
  );
}

export { EssayCard as DefaultEssayCard };
