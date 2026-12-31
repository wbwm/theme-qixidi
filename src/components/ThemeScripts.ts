/**
 * Strip comments and collapse whitespace from static inline JS at module load
 * so SSR HTML stays compact while keeping the source readable.
 */
function compactInlineJs(source: string): string {
  let out = "";
  let i = 0;
  let pendingSpace = false;
  const isWord = (c: string) => /[A-Za-z0-9_$]/.test(c);

  while (i < source.length) {
    const ch = source.charAt(i);
    if (ch === '"' || ch === "'" || ch === "`") {
      pendingSpace = false;
      const quote = ch;
      out += source.charAt(i++);
      while (i < source.length) {
        const c = source.charAt(i++);
        out += c;
        if (c === "\\" && i < source.length) out += source.charAt(i++);
        else if (c === quote) break;
      }
      continue;
    }
    if (ch === "/" && source[i + 1] === "/") {
      i += 2;
      while (i < source.length && source[i] !== "\n") i++;
      pendingSpace = true;
      continue;
    }
    if (ch <= " ") {
      pendingSpace = true;
      i++;
      continue;
    }
    if (ch === "}" && out[out.length - 1] === ";") out = out.slice(0, -1);
    if (pendingSpace) {
      const prev = out[out.length - 1] ?? "";
      if ((isWord(prev) && isWord(ch)) || (prev === ch && (ch === "+" || ch === "-"))) {
        out += " ";
      }
      pendingSpace = false;
    }
    out += ch;
    i++;
  }
  return out;
}

export const HEAD_QIXIDI_SCRIPT = compactInlineJs(`(() => {
  var r = document.documentElement;
  r.classList.add("theme-qixidi", "qx-js");
  try {
    var s = localStorage.getItem("rin-theme-mode"),
      p = s === "light" || s === "dark" || s === "auto" ? s : "auto",
      dk = p === "dark" || (p === "auto" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    r.dataset.colorPreference = p;
    r.dataset.colorMode = dk ? "dark" : "light";
    r.classList.toggle("dark", dk);
    r.classList.toggle("light", !dk);
  } catch {}
})();`);

export const BODY_ENHANCE_SCRIPT = compactInlineJs(`(() => {
  var d = document, w = window, r = d.documentElement,
    on = (t, e, f, o) => t.addEventListener(e, f, o),
    K = "rin-theme-mode", D = "dark", L = "light",
    darkMq = w.matchMedia("(prefers-color-scheme: dark)"),
    readPref = () => { try { return localStorage.getItem(K) || "auto"; } catch { return "auto"; } },
    savePref = (p) => { try { localStorage.setItem(K, p); } catch {} },
    apply = (p) => {
      var dk = p === D || (p !== L && p !== D && darkMq.matches);
      r.dataset.colorPreference = p;
      r.dataset.colorMode = dk ? D : L;
      r.classList.toggle(D, dk);
      r.classList.toggle(L, !dk);
      d.querySelectorAll("[data-qx-theme-toggle]").forEach((btn) => {
        var label = dk ? btn.dataset.labelLight || "浅色模式" : btn.dataset.labelDark || "深色模式";
        btn.setAttribute("aria-label", label);
        btn.setAttribute("title", label);
      });
    };
  apply(readPref());
  on(darkMq, "change", () => { var p = readPref(); if (p === "auto") apply(p); });
  on(w, "storage", (e) => { if (e.key === K || e.key === null) apply(readPref()); });
  on(d, "click", (e) => {
    if (!(e.target instanceof Element)) return;
    var btn = e.target.closest("[data-qx-theme-toggle]");
    if (!btn) return;
    e.preventDefault();
    var next = r.dataset.colorMode === D ? L : D;
    savePref(next);
    apply(next);
  });

  // Header: mobile menu + dropdowns
  var hdr = d.querySelector(".qx-header");
  if (hdr) {
    var menuBtn = hdr.querySelector("[data-qx-menu-btn]");
    var mobNav = d.getElementById("qx-mobile-nav");
    var setMenu = (open) => {
      hdr.classList.toggle("is-menu-open", open);
      if (menuBtn) menuBtn.setAttribute("aria-expanded", String(open));
      if (mobNav) mobNav.hidden = !open;
      d.documentElement.classList.toggle("qx-menu-open", open);
    };
    if (menuBtn && mobNav) {
      on(menuBtn, "click", () => setMenu(!hdr.classList.contains("is-menu-open")));
    }
    var drops = Array.from(hdr.querySelectorAll(".qx-dropdown"));
    drops.forEach((dd) => {
      var trg = dd.querySelector(".qx-dropdown-trigger");
      if (!trg) return;
      on(trg, "click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        var open = !dd.classList.contains("is-open");
        drops.forEach((o) => {
          o.classList.remove("is-open");
          var t = o.querySelector(".qx-dropdown-trigger");
          if (t) t.setAttribute("aria-expanded", "false");
        });
        dd.classList.toggle("is-open", open);
        trg.setAttribute("aria-expanded", String(open));
      });
    });
    on(d, "click", (e) => {
      drops.forEach((dd) => {
        if (!dd.contains(e.target)) {
          dd.classList.remove("is-open");
          var t = dd.querySelector(".qx-dropdown-trigger");
          if (t) t.setAttribute("aria-expanded", "false");
        }
      });
    });
    on(d, "keydown", (e) => {
      if (e.key !== "Escape") return;
      setMenu(false);
      drops.forEach((dd) => dd.classList.remove("is-open"));
    });
    // Search toggle
    var sBtn = hdr.querySelector("[data-qx-search-btn]");
    var sWrap = hdr.querySelector(".qx-search");
    if (sBtn && sWrap) {
      on(sBtn, "click", (e) => {
        e.preventDefault();
        var open = !sWrap.classList.contains("is-expanded");
        sWrap.classList.toggle("is-expanded", open);
        if (open) {
          var inp = sWrap.querySelector("input");
          if (inp) inp.focus();
        }
      });
    }
  }

  // Sidebar live stats
  var statEls = Array.prototype.slice.call(d.querySelectorAll("[data-qx-stat]"));
  if (statEls.length) {
    var setStat = (key, val) => {
      if (typeof val !== "number" || !isFinite(val)) return;
      statEls.forEach((el) => { if (el.getAttribute("data-qx-stat") === key) el.textContent = String(val); });
    };
    fetch("/api/v1/moments?limit=1", { headers: { Accept: "application/json" } })
      .then((res) => res.ok ? res.json() : null)
      .then((j) => { if (j && typeof j.total === "number") setStat("moments", j.total); }).catch(() => {});
    fetch("/api/v1/tags", { headers: { Accept: "application/json" } })
      .then((res) => res.ok ? res.json() : null)
      .then((j) => { if (j && Array.isArray(j.items)) setStat("tags", j.items.length); }).catch(() => {});
    fetch("/api/v1/categories", { headers: { Accept: "application/json" } })
      .then((res) => res.ok ? res.json() : null)
      .then((j) => { if (j && Array.isArray(j.items)) setStat("categories", j.items.length); }).catch(() => {});
    fetch("/api/v1/friends", { headers: { Accept: "application/json" } })
      .then((res) => res.ok ? res.json() : null)
      .then((j) => { if (j && Array.isArray(j.items)) setStat("friends", j.items.length); }).catch(() => {});
  }

  // Home tab bar: append category pills
  var tabExtra = d.querySelector("[data-qx-tab-extra]");
  if (tabExtra) {
    fetch("/api/v1/categories", { headers: { Accept: "application/json" } })
      .then((res) => res.ok ? res.json() : null)
      .then((j) => {
        var items = j && Array.isArray(j.items) ? j.items : [];
        if (!items.length) return;
        var frag = d.createDocumentFragment();
        var sep = d.createElement("span");
        sep.className = "qx-tab-divider";
        frag.appendChild(sep);
        items.slice(0, 10).forEach((c) => {
          var a = d.createElement("a");
          a.className = "qx-tab";
          a.href = "/categories/" + encodeURIComponent(c.slug);
          a.textContent = c.name;
          frag.appendChild(a);
        });
        tabExtra.appendChild(frag);
      }).catch(() => {});
  }

  // Home infinite scroll
  var sentinel = d.querySelector("[data-qx-feed-next]");
  if (sentinel && "IntersectionObserver" in w) {
    var feedEl = d.getElementById("qx-feed");
    var loading = false;
    var stripText = (el) => { el.textContent = ""; };
    var appendPage = (html) => {
      var doc = new DOMParser().parseFromString(html, "text/html");
      var rows = Array.prototype.slice.call(doc.querySelectorAll("#qx-feed > .qx-feed-row"));
      if (!rows.length) return null;
      var base = rows.length ? (feedEl ? feedEl.children.length : 0) : 0;
      rows.forEach((row, idx) => {
        var num = row.querySelector(".qx-feed-num");
        if (num && base > 0) {
          var n = Number.parseInt(num.textContent || "0", 10);
          if (isFinite(n)) num.textContent = (n + base < 10 ? "0" : "") + (n + base);
        }
        if (feedEl) feedEl.appendChild(row);
      });
      var next = doc.querySelector("[data-qx-feed-next]");
      return next ? next.getAttribute("data-qx-feed-next") : null;
    };
    var loadNext = () => {
      if (loading) return;
      var href = sentinel.getAttribute("data-qx-feed-next");
      if (!href) return;
      loading = true;
      sentinel.classList.add("is-loading");
      fetch(href, { headers: { Accept: "text/html" } })
        .then((res) => { if (!res.ok) throw new Error("http " + res.status); return res.text(); })
        .then((html) => {
          var next = appendPage(html);
          if (next) sentinel.setAttribute("data-qx-feed-next", next);
          else {
            sentinel.removeAttribute("data-qx-feed-next");
            sentinel.classList.add("is-done");
          }
        })
        .catch(() => { sentinel.classList.add("is-error"); })
        .then(() => { loading = false; sentinel.classList.remove("is-loading"); });
    };
    var io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) loadNext(); });
    }, { rootMargin: "320px 0px" });
    io.observe(sentinel);
  }

  // Moments (time-notes): note switching, like, share
  var notesRoot = d.querySelector("[data-qx-notes]");
  if (notesRoot) {
    var noteItems = Array.prototype.slice.call(notesRoot.querySelectorAll("[data-qx-note-id]"));
    var noteDetails = Array.prototype.slice.call(notesRoot.querySelectorAll("[data-qx-note-detail]"));
    var mobMq = w.matchMedia("(max-width: 900px)");
    var activateNote = (id, doScroll) => {
      var found = false;
      noteItems.forEach((it) => {
        var on = it.getAttribute("data-qx-note-id") === id;
        it.classList.toggle("is-active", on);
        if (on) found = true;
      });
      noteDetails.forEach((dt) => {
        var on = dt.getAttribute("data-qx-note-detail") === id;
        dt.classList.toggle("is-active", on);
        dt.hidden = !on;
      });
      if (found && doScroll && mobMq.matches) {
        var active = notesRoot.querySelector('[data-qx-note-detail="' + id + '"]');
        if (active) active.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      return found;
    };
    noteItems.forEach((it) => {
      on(it, "click", (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        var id = it.getAttribute("data-qx-note-id");
        if (id) activateNote(id, true);
      });
    });
    var initialId = "";
    try {
      var hash = w.location.hash || "";
      if (hash.indexOf("#note-") === 0) initialId = hash.slice(6);
      var q = new URLSearchParams(w.location.search).get("note");
      if (!initialId && q) initialId = q;
    } catch {}
    if (initialId && activateNote(initialId, false)) {
      var initDetail = notesRoot.querySelector('[data-qx-note-detail="' + initialId + '"]');
      if (initDetail) {
        var initPath = initDetail.getAttribute("data-qx-path");
        if (initPath) try { history.replaceState(null, "", initPath); } catch {}
      }
    }
    // Like buttons
    var readLikes = () => { try { return JSON.parse(localStorage.getItem("qx-likes") || "{}") || {}; } catch { return {}; } };
    var likes = readLikes();
    var syncLike = (btn, liked) => {
      btn.classList.toggle("is-liked", liked);
      var cnt = btn.querySelector(".qx-like-count");
      if (cnt) {
        var base = Number.parseInt(btn.getAttribute("data-base-count") || "0", 10) || 0;
        cnt.textContent = String(base + (liked ? 1 : 0));
      }
    };
    Array.prototype.slice.call(d.querySelectorAll("[data-qx-like]")).forEach((btn) => {
      var key = btn.getAttribute("data-qx-like") || "";
      syncLike(btn, Boolean(likes[key]));
      on(btn, "click", (e) => {
        e.preventDefault();
        var next = !btn.classList.contains("is-liked");
        syncLike(btn, next);
        if (next) likes[key] = 1; else delete likes[key];
        try { localStorage.setItem("qx-likes", JSON.stringify(likes)); } catch {}
      });
    });
    // Share
    Array.prototype.slice.call(d.querySelectorAll("[data-qx-share]")).forEach((btn) => {
      on(btn, "click", (e) => {
        e.preventDefault();
        var url = w.location.href;
        var done = () => {
          btn.classList.add("is-copied");
          var tip = btn.getAttribute("data-copied") || "已复制";
          var old = btn.getAttribute("data-old-title");
          btn.setAttribute("title", tip);
          w.setTimeout(() => { btn.classList.remove("is-copied"); if (old) btn.setAttribute("title", old); }, 1400);
        };
        if (navigator.share) {
          navigator.share({ title: d.title, url }).catch(() => {});
          return;
        }
        if (navigator.clipboard) {
          navigator.clipboard.writeText(url).then(done).catch(() => {});
        }
      });
    });
  }

  // Entry rail: like + jump to comments
  var entryLike = d.querySelector("[data-qx-entry-like]");
  if (entryLike) {
    var eKey = entryLike.getAttribute("data-qx-entry-like") || "";
    var eLikes = {};
    try { eLikes = JSON.parse(localStorage.getItem("qx-likes") || "{}") || {}; } catch {}
    if (eLikes[eKey]) entryLike.classList.add("is-liked");
    on(entryLike, "click", (e) => {
      e.preventDefault();
      var next = !entryLike.classList.contains("is-liked");
      entryLike.classList.toggle("is-liked", next);
      if (next) eLikes[eKey] = 1; else delete eLikes[eKey];
      try { localStorage.setItem("qx-likes", JSON.stringify(eLikes)); } catch {}
    });
  }
  Array.prototype.slice.call(d.querySelectorAll("[data-qx-to-comments]")).forEach((btn) => {
    on(btn, "click", (e) => {
      e.preventDefault();
      var target = d.getElementById("qx-comments");
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
  Array.prototype.slice.call(d.querySelectorAll("[data-qx-share]")).forEach((btn) => {
    if (btn.closest("[data-qx-notes]")) return;
    on(btn, "click", (e) => {
      e.preventDefault();
      var url = w.location.href;
      var done = () => {
        btn.classList.add("is-copied");
        w.setTimeout(() => btn.classList.remove("is-copied"), 1400);
      };
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(done).catch(() => {});
    });
  });

  // Friends feed (friend-circle plugin API) on the friends page
  var fFeed = d.querySelector("[data-qx-friend-feed]");
  if (fFeed) {
    var fApi = fFeed.getAttribute("data-api") || "/api/v1/friend-circle/channels/circle/items",
      fSize = parseInt(fFeed.getAttribute("data-page-size") || "10", 10) || 10,
      fLoading = fFeed.querySelector("[data-qx-friends-feed-loading]"),
      fError = fFeed.querySelector("[data-qx-friends-feed-error]"),
      fGrid = fFeed.querySelector("[data-qx-friends-feed-grid]"),
      fMore = fFeed.querySelector("[data-qx-friends-feed-more]"),
      fMoreBtn = fFeed.querySelector("[data-qx-friends-feed-more-btn]"),
      fUpdated = fFeed.querySelector("[data-qx-friends-feed-updated]"),
      fRetry = fFeed.querySelector("[data-qx-friends-feed-retry]"),
      fPage = 0, fBusy = false,
      fPad = (n) => (n < 10 ? "0" + n : "" + n),
      fTime = (v) => {
        var t = new Date(v);
        return isNaN(t.getTime()) ? "" : t.getFullYear() + "年" + fPad(t.getMonth() + 1) + "月" + fPad(t.getDate()) + "日 " + fPad(t.getHours()) + ":" + fPad(t.getMinutes());
      },
      fSafe = (u) => {
        if (typeof u !== "string") return "";
        var v = u.trim(), low = v.toLowerCase();
        if (low.indexOf("http://") === 0 || low.indexOf("https://") === 0) return v;
        return v.charAt(0) === "/" && v.charAt(1) !== "/" ? v : "";
      },
      fState = (st) => {
        if (fLoading) fLoading.classList.toggle("is-hidden", st !== "loading");
        if (fError) fError.classList.toggle("is-hidden", st !== "error");
      },
      fCard = (it) => {
        var art = d.createElement("article"), content = d.createElement("div"),
          head = d.createElement("div"), info = d.createElement("div"),
          name = d.createElement("div"), nameLink = d.createElement("a"),
          date = d.createElement("div"), title = d.createElement("div"),
          titleLink = d.createElement("a"), nameText = String(it.sourceName || ""),
          avatar = fSafe(it.sourceAvatarUrl),
          initial = (nameText.trim().charAt(0) || "?").toUpperCase(),
          makePh = () => {
            var ph = d.createElement("span");
            ph.className = "qx-friend-avatar qx-friend-avatar--fallback";
            ph.setAttribute("aria-hidden", "true");
            ph.textContent = initial;
            return ph;
          };
        art.className = "qx-friend-post";
        content.className = "qx-friend-post-content";
        head.className = "qx-friend-post-head";
        if (avatar) {
          var img = d.createElement("img");
          img.className = "qx-friend-avatar";
          img.src = avatar;
          img.alt = nameText;
          img.loading = "lazy";
          img.decoding = "async";
          img.referrerPolicy = "no-referrer";
          on(img, "error", () => { img.replaceWith(makePh()); });
          head.appendChild(img);
        } else {
          head.appendChild(makePh());
        }
        info.className = "qx-friend-post-info";
        name.className = "qx-friend-post-name";
        nameLink.href = fSafe(it.sourceSiteUrl) || fSafe(it.link) || "#";
        nameLink.target = "_blank";
        nameLink.rel = "noopener noreferrer";
        nameLink.textContent = nameText;
        name.appendChild(nameLink);
        info.appendChild(name);
        date.className = "qx-friend-post-date";
        date.textContent = fTime(it.publishedAt || it.fetchedAt);
        info.appendChild(date);
        head.appendChild(info);
        content.appendChild(head);
        title.className = "qx-friend-post-title";
        titleLink.href = fSafe(it.link) || "#";
        titleLink.target = "_blank";
        titleLink.rel = "noopener noreferrer";
        var titleText = String(it.title || "");
        if (titleText.length > 60) titleText = titleText.slice(0, 60) + "...";
        titleLink.textContent = titleText;
        title.appendChild(titleLink);
        content.appendChild(title);
        art.appendChild(content);
        return art;
      },
      fLoad = (page) => {
        if (fBusy) return;
        fBusy = true;
        if (fMoreBtn) fMoreBtn.disabled = true;
        fetch(fApi + "?page=" + page + "&pageSize=" + fSize, { headers: { Accept: "application/json" } })
          .then((res) => {
            if (res.status === 404 || res.status === 403) {
              fFeed.hidden = true;
              throw new Error("unavailable");
            }
            if (!res.ok) throw new Error("http " + res.status);
            return res.json();
          })
          .then((data) => {
            var items = Array.isArray(data && data.items) ? data.items : [],
              total = data && typeof data.total === "number" ? data.total : items.length;
            if (page === 1 && (!items.length || total === 0)) { fFeed.hidden = true; return; }
            fPage = page;
            fState("ready");
            var frag = d.createDocumentFragment();
            items.forEach((it) => frag.appendChild(fCard(it)));
            if (fGrid) fGrid.appendChild(frag);
            var loaded = fGrid ? fGrid.children.length : 0;
            if (fMore) fMore.classList.toggle("is-hidden", loaded >= total);
            if (fUpdated) {
              var latest = "";
              items.forEach((it) => { var ts = it.fetchedAt || it.publishedAt; if (ts && ts > latest) latest = ts; });
              var tmpl = fFeed.getAttribute("data-updated-template") || "";
              fUpdated.textContent = latest ? tmpl.replace("{time}", fTime(latest)) : "";
            }
          })
          .catch((err) => {
            if (String(err && err.message) === "unavailable") return;
            fState("error");
          })
          .then(() => { fBusy = false; if (fMoreBtn) fMoreBtn.disabled = false; });
      };
    if (fRetry) on(fRetry, "click", () => {
      if (!fGrid) return;
      fGrid.textContent = "";
      fPage = 0;
      fState("loading");
      fLoad(1);
    });
    if (fMoreBtn) on(fMoreBtn, "click", () => { if (fPage > 0) fLoad(fPage + 1); });
    fLoad(1);
  }
})();`);

export const BODY_MOMENT_COMMENTS_SCRIPT = compactInlineJs(`(() => {
  var d = document;
  var sections = Array.prototype.slice.call(d.querySelectorAll("[data-qx-moment-comments]"));
  if (!sections.length) return;
  var GUEST_KEY = "qx-mc-guest";
  var readGuest = () => { try { return JSON.parse(localStorage.getItem(GUEST_KEY) || "{}") || {}; } catch { return {}; } };
  var saveGuest = (v) => { try { localStorage.setItem(GUEST_KEY, JSON.stringify(v)); } catch {} };
  var safeUrl = (u) => {
    var t = String(u || "").trim();
    if (!/^https?:/i.test(t)) return "";
    try { var parsed = new URL(t); return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.href : ""; }
    catch { return ""; }
  };
  var formatTime = (iso) => {
    try { var dt = new Date(iso); return Number.isNaN(dt.getTime()) ? String(iso || "") : dt.toLocaleString(); }
    catch { return String(iso || ""); }
  };
  var makeItem = (c) => {
    var li = d.createElement("li");
    li.className = "qx-mc-item";
    var av = d.createElement("span");
    av.className = "qx-mc-avatar";
    av.setAttribute("aria-hidden", "true");
    av.textContent = (c.authorName || "?").charAt(0).toUpperCase();
    var body = d.createElement("div");
    body.className = "qx-mc-body";
    var head = d.createElement("div");
    head.className = "qx-mc-item-head";
    var name = d.createElement("span");
    name.className = "qx-mc-author";
    var site = safeUrl(c.authorWebsite);
    if (site) {
      var a = d.createElement("a");
      a.href = site; a.target = "_blank"; a.rel = "noopener noreferrer";
      a.textContent = c.authorName || "Guest";
      name.appendChild(a);
    } else {
      name.textContent = c.authorName || "Guest";
    }
    var time = d.createElement("time");
    time.className = "qx-mc-time";
    time.dateTime = c.createdAt || "";
    time.textContent = formatTime(c.createdAt);
    head.appendChild(name);
    head.appendChild(time);
    var text = d.createElement("p");
    text.className = "qx-mc-text";
    text.textContent = c.content || "";
    body.appendChild(head);
    body.appendChild(text);
    li.appendChild(av);
    li.appendChild(body);
    return li;
  };
  var renderList = (sec, items) => {
    var list = sec.querySelector("[data-qx-mc-list]");
    var count = sec.querySelector("[data-qx-mc-count]");
    var label = sec.getAttribute("data-label-comments") || "评论";
    if (!list) return;
    list.textContent = "";
    if (count) count.textContent = items.length > 0 ? String(items.length) + " " + label : label;
    if (!items.length) {
      var empty = d.createElement("li");
      empty.className = "qx-mc-empty";
      empty.textContent = sec.getAttribute("data-label-empty") || "";
      list.appendChild(empty);
      return;
    }
    items.forEach((c) => list.appendChild(makeItem(c)));
  };
  var guest = readGuest();
  sections.forEach((sec) => {
    var form = sec.querySelector("[data-qx-mc-form]");
    if (!form) return;
    var nameEl = form.querySelector("[name=guestName]");
    var emailEl = form.querySelector("[name=guestEmail]");
    var webEl = form.querySelector("[name=guestWebsite]");
    if (nameEl) nameEl.value = guest.guestName || "";
    if (emailEl) emailEl.value = guest.guestEmail || "";
    if (webEl) webEl.value = guest.guestWebsite || "";
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      var ta = form.querySelector("textarea[name=content]");
      var status = sec.querySelector("[data-qx-mc-status]");
      var submitBtn = sec.querySelector("[data-qx-mc-submit]");
      var content = ta ? ta.value.trim() : "";
      var guestName = nameEl ? nameEl.value.trim() : "";
      if (!content) { ta && ta.focus(); return; }
      if (!guestName) { nameEl && nameEl.focus(); return; }
      if (status) status.textContent = "";
      if (submitBtn) submitBtn.disabled = true;
      var payload = {
        momentId: Number(sec.getAttribute("data-moment-id")),
        content: content,
        guestName: guestName,
        guestEmail: emailEl ? emailEl.value.trim() : "",
        guestWebsite: webEl ? webEl.value.trim() : ""
      };
      saveGuest({ guestName: guestName, guestEmail: payload.guestEmail, guestWebsite: payload.guestWebsite });
      fetch("/api/v1/moment-comments", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload)
      }).then((res) => res.json().then((j) => ({ ok: res.ok, data: j })))
        .then((out) => {
          if (!out.ok) throw new Error((out.data && out.data.error && out.data.error.message) || "error");
          if (out.data.pending) {
            if (status) status.textContent = sec.getAttribute("data-label-pending") || "";
            return;
          }
          var c = out.data.comment;
          if (c) {
            var items = sec._mcItems || [];
            items.push(c);
            sec._mcItems = items;
            renderList(sec, items);
          }
          if (ta) ta.value = "";
          if (status) status.textContent = sec.getAttribute("data-label-sent") || "";
        })
        .catch((err) => {
          if (status) status.textContent = (sec.getAttribute("data-label-failed") || "提交失败") + " (" + (err && err.message ? err.message : "error") + ")";
        })
        .then(() => { if (submitBtn) submitBtn.disabled = false; });
    });
  });
  var ids = sections.map((s) => s.getAttribute("data-moment-id")).filter(Boolean);
  fetch("/api/v1/moment-comments?momentIds=" + encodeURIComponent(ids.join(",")), {
    headers: { Accept: "application/json" }
  }).then((res) => { if (!res.ok) throw new Error("http " + res.status); return res.json(); })
    .then((data) => {
      var map = (data && data.byMoment) || {};
      sections.forEach((sec) => {
        var items = Array.isArray(map[sec.getAttribute("data-moment-id")]) ? map[sec.getAttribute("data-moment-id")] : [];
        sec._mcItems = items;
        renderList(sec, items);
        var count = sec.querySelector("[data-qx-mc-count]");
        if (count && items.length === 0) {
          var label = sec.getAttribute("data-label-comments") || "评论";
          count.textContent = label;
        }
      });
    }).catch(() => {});
})();`);
