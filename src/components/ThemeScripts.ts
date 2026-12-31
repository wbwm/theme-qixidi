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

  // Header + tab bar sticky state on scroll
  var tabBarEl = d.querySelector(".qx-tab-bar");
  var mqSmall = w.matchMedia("(max-width: 768px)");
  var syncSticky = () => {
    var sy = w.scrollY || d.documentElement.scrollTop || 0;
    if (hdr) hdr.classList.toggle("is-sticky", sy > 4);
    if (tabBarEl) {
      var hh = mqSmall.matches ? 56 : 66;
      tabBarEl.classList.toggle("is-sticky", tabBarEl.getBoundingClientRect().top <= hh + 1);
    }
  };
  on(w, "scroll", syncSticky, { passive: true });
  on(w, "resize", syncSticky);
  syncSticky();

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
    fetch("/api/v1/entries?limit=1", { headers: { Accept: "application/json" } })
      .then((res) => res.ok ? res.json() : null)
      .then((j) => { if (j && typeof j.total === "number") setStat("posts", j.total); }).catch(() => {});
  }

  // Feed stats (views / likes / comments) hydration for every entry row
  var statCache = {}, statQueue = [], statActive = 0, STAT_CONCURRENCY = 4;
  var statFetch = (url) => fetch(url, { headers: { Accept: "application/json" } })
    .then((res) => res.ok ? res.json() : null).catch(() => null);
  var runStatQueue = () => {
    while (statActive < STAT_CONCURRENCY && statQueue.length) {
      var job = statQueue.shift();
      statActive++;
      job().catch(() => {}).then(() => { statActive--; runStatQueue(); });
    }
  };
  var setRowStat = (row, kind, val) => {
    var el = row.querySelector("[data-qx-feed-stat='" + kind + "'] [data-qx-feed-stat-value]");
    if (el) el.textContent = String(val);
  };
  var statValue = (key, loader) => {
    if (Object.prototype.hasOwnProperty.call(statCache, key)) return Promise.resolve(statCache[key]);
    return loader().then((v) => { statCache[key] = v; return v; });
  };
  var hydrateRow = (row) => {
    if (!row || row.dataset.qxStatsLoaded === "1" || row.dataset.qxStatsQueued === "1") return;
    var id = row.getAttribute("data-rin-entry-id");
    if (!id) return;
    row.dataset.qxStatsQueued = "1";
    statQueue.push(() => Promise.all([
      statValue(id + ":v", () => statFetch("/api/v1/analytics/stats/" + encodeURIComponent(id)).then((j) => j && typeof j.pv === "number" ? j.pv : 0)),
      statValue(id + ":l", () => statFetch("/api/v1/reactions/" + encodeURIComponent(id)).then((j) => {
        if (!j) return 0;
        if (j.counts && typeof j.counts.like === "number") return j.counts.like;
        return typeof j.total === "number" ? j.total : 0;
      })),
      statValue(id + ":c", () => statFetch("/api/v1/comments?entryId=" + encodeURIComponent(id)).then((j) => j && Array.isArray(j.items) ? j.items.length : 0))
    ]).then((vals) => {
      row.dataset.qxStatsLoaded = "1";
      setRowStat(row, "views", vals[0]);
      setRowStat(row, "likes", vals[1]);
      setRowStat(row, "comments", vals[2]);
    }));
    runStatQueue();
  };
  var hydrateRows = (scope) => {
    var root = scope || d;
    Array.prototype.slice.call(root.querySelectorAll(".qx-feed-row[data-rin-entry-id]")).forEach(hydrateRow);
  };
  hydrateRows();

  // Sidebar hot list fallback (pages without SSR entries)
  Array.prototype.slice.call(d.querySelectorAll("[data-qx-hot-list]")).forEach((ol) => {
    if (ol.children.length) return;
    fetch("/api/v1/entries?limit=10", { headers: { Accept: "application/json" } })
      .then((res) => res.ok ? res.json() : null)
      .then((j) => {
        var items = j && Array.isArray(j.items) ? j.items.slice(0, 10) : [];
        items.forEach((e, i) => {
          var rank = i + 1;
          var li = d.createElement("li");
          li.className = "qx-rank-item";
          var num = d.createElement("span");
          num.className = rank <= 3 ? "qx-rank-num qx-rank-top-" + rank : "qx-rank-num";
          num.textContent = String(rank);
          var a = d.createElement("a");
          a.className = "qx-rank-title";
          a.href = e.path || "/post/" + encodeURIComponent(e.slug || "");
          a.title = e.title || "";
          a.textContent = e.title || "";
          li.appendChild(num);
          li.appendChild(a);
          ol.appendChild(li);
        });
      }).catch(() => {});
  });

  // Home tab bar: append category pills
  var tabExtra = d.querySelector("[data-qx-tab-extra]");
  if (tabExtra) {
    var tabBarOwner = tabExtra.closest("[data-qx-tab-bar]");
    var activeCat = tabBarOwner ? tabBarOwner.getAttribute("data-qx-active-category") || "" : "";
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
          var on = activeCat !== "" && String(c.slug) === activeCat;
          a.className = on ? "qx-tab is-active" : "qx-tab";
          if (on) a.setAttribute("aria-current", "page");
          a.href = "/categories/" + encodeURIComponent(c.slug);
          a.textContent = c.name;
          frag.appendChild(a);
        });
        tabExtra.appendChild(frag);
      }).catch(() => {});
  }

  // Friends page: list / apply tabs
  var flTabs = d.querySelector("[data-qx-fl-tabs]");
  if (flTabs) {
    var flPanels = Array.prototype.slice.call(d.querySelectorAll("[data-qx-fl-panel]"));
    var flSwitch = (name) => {
      Array.prototype.slice.call(flTabs.querySelectorAll("[data-qx-fl-tab]")).forEach((b) => {
        var onTab = b.getAttribute("data-qx-fl-tab") === name;
        b.classList.toggle("is-active", onTab);
        b.setAttribute("aria-selected", String(onTab));
      });
      flPanels.forEach((p) => { p.hidden = p.getAttribute("data-qx-fl-panel") !== name; });
    };
    Array.prototype.slice.call(flTabs.querySelectorAll("[data-qx-fl-tab]")).forEach((b) => {
      on(b, "click", (e) => { e.preventDefault(); flSwitch(b.getAttribute("data-qx-fl-tab") || "list"); });
    });
    if (w.location.hash === "#apply" || /[?&]tab=apply/.test(w.location.search)) flSwitch("apply");
  }

  // Category page: "latest / recommended" tabs reorder the feed by views
  var catTabs = d.querySelector("[data-qx-cat-tabs]");
  if (catTabs) {
    var catList = d.getElementById("qx-feed");
    if (catList) {
      var catRows = () => Array.prototype.filter.call(catList.children, (c) => c.classList && c.classList.contains("qx-feed-row"));
      catRows().forEach((row, i) => { row.setAttribute("data-qx-order", String(i)); });
      var sortCat = (mode) => {
        var rows = catRows();
        var val = (row) => {
          var n = row.querySelector("[data-qx-feed-stat='views'] [data-qx-feed-stat-value]");
          return n ? (parseInt(n.textContent || "0", 10) || 0) : 0;
        };
        if (mode === "recommended") {
          rows.sort((a, b) => {
            var d2 = val(b) - val(a);
            if (d2 !== 0) return d2;
            return (parseInt(a.getAttribute("data-qx-order") || "0", 10) || 0) - (parseInt(b.getAttribute("data-qx-order") || "0", 10) || 0);
          });
        } else {
          rows.sort((a, b) => (parseInt(a.getAttribute("data-qx-order") || "0", 10) || 0) - (parseInt(b.getAttribute("data-qx-order") || "0", 10) || 0));
        }
        rows.forEach((row) => catList.appendChild(row));
      };
      Array.prototype.slice.call(catTabs.querySelectorAll("[data-qx-cat-tab]")).forEach((btn) => {
        on(btn, "click", (e) => {
          e.preventDefault();
          var mode = btn.getAttribute("data-qx-cat-tab") || "latest";
          Array.prototype.slice.call(catTabs.querySelectorAll("[data-qx-cat-tab]")).forEach((b) => {
            var on = b === btn;
            b.classList.toggle("is-active", on);
            b.setAttribute("aria-selected", String(on));
          });
          sortCat(mode);
        });
      });
    }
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
      if (feedEl) hydrateRows(feedEl);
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

  // Entry rail: jump to comments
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

export const BODY_ENTRY_SCRIPT = compactInlineJs(`(() => {
  var d = document, w = window,
    on = (t, e, f, o) => t.addEventListener(e, f, o),
    el = (tag, cls, text) => {
      var n = d.createElement(tag);
      if (cls) n.className = cls;
      if (text != null) n.textContent = text;
      return n;
    };

  // Decorate markdown code blocks (mac dots + language + copy button)
  Array.prototype.slice.call(d.querySelectorAll(".markdown-body pre")).forEach((pre) => {
    if (pre.querySelector(".code-block-header")) return;
    var code = pre.querySelector("code");
    if (!code) return;
    var lang = pre.getAttribute("data-language") || "";
    if (!lang) {
      var m = String(code.className || "").match(/language-([a-z0-9+#_-]+)/i);
      if (m) lang = m[1];
    }
    var header = el("div", "code-block-header");
    var dots = el("span", "code-block-dots");
    dots.innerHTML = "<i></i><i></i><i></i>";
    var right = el("span", "code-block-right");
    if (lang) right.appendChild(el("span", "code-block-lang", lang));
    var copy = el("button", "code-block-copy", "复制");
    copy.type = "button";
    copy.setAttribute("data-qx-copy-code", "");
    copy.setAttribute("aria-label", "复制代码");
    right.appendChild(copy);
    header.appendChild(dots);
    header.appendChild(right);
    pre.insertBefore(header, pre.firstChild);
  });
  on(d, "click", (e) => {
    if (!(e.target instanceof Element)) return;
    var btn = e.target.closest("[data-qx-copy-code]");
    if (!btn) return;
    e.preventDefault();
    var pre = btn.closest("pre");
    var code = pre ? pre.querySelector("code") : null;
    if (!code) return;
    var text = code.textContent || "";
    var done = () => {
      btn.classList.add("copied");
      btn.textContent = "已复制";
      w.setTimeout(() => { btn.classList.remove("copied"); btn.textContent = "复制"; }, 1400);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => {});
    } else {
      var ta = d.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      d.body.appendChild(ta);
      ta.select();
      try { d.execCommand("copy"); done(); } catch {}
      ta.remove();
    }
  });

  // Entry action rail: reactions-backed like button
  var rail = d.querySelector("[data-qx-entry-rail]");
  var entryId = rail ? rail.getAttribute("data-entry-id") || "" : "";
  var likeBtn = d.querySelector("[data-qx-entry-like]");
  if (rail && entryId) {
    var storeKey = "rin:reactions:" + entryId;
    var readKeys = () => {
      try {
        var v = JSON.parse(localStorage.getItem(storeKey) || "[]");
        return Array.isArray(v) ? v.filter((k) => typeof k === "string") : [];
      } catch { return []; }
    };
    var writeKeys = (arr) => {
      try {
        if (arr.length) localStorage.setItem(storeKey, JSON.stringify(arr));
        else localStorage.removeItem(storeKey);
      } catch {}
    };
    var setLike = (active, count) => {
      if (!likeBtn) return;
      likeBtn.classList.toggle("is-active", !!active);
      likeBtn.setAttribute("aria-pressed", String(!!active));
      if (typeof count === "number") {
        var c = likeBtn.querySelector("[data-qx-like-count]");
        if (c) c.textContent = String(Math.max(0, count));
      }
    };
    var likeSeq = 0;
    if (likeBtn) setLike(readKeys().indexOf("like") >= 0, null);
    fetch("/api/v1/reactions/" + encodeURIComponent(entryId), { headers: { Accept: "application/json" } })
      .then((r) => r.ok ? r.json() : null)
      .then((j) => {
        if (likeSeq === 0 && j && j.counts) setLike(readKeys().indexOf("like") >= 0, Number(j.counts.like || 0));
      }).catch(() => {});
    if (likeBtn) {
      on(likeBtn, "click", (e) => {
        e.preventDefault();
        var seq = ++likeSeq;
        var keys = readKeys();
        var active = keys.indexOf("like") >= 0;
        var next = !active;
        var cntEl = likeBtn.querySelector("[data-qx-like-count]");
        var base = cntEl ? (parseInt(cntEl.textContent || "0", 10) || 0) : 0;
        setLike(next, Math.max(0, base + (next ? 1 : -1)));
        if (next) { if (keys.indexOf("like") < 0) keys.push("like"); }
        else keys = keys.filter((k) => k !== "like");
        writeKeys(keys);
        fetch("/api/v1/reactions/toggle", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ entryId: Number(entryId), reactionKey: "like", action: next ? "add" : "remove" })
        }).then((r) => {
          if (!r.ok) throw new Error("http " + r.status);
          return r.json();
        }).then((j) => {
          if (seq !== likeSeq) return;
          if (j && typeof j.active === "boolean") setLike(j.active, null);
          if (j && j.counts) setLike(j.active !== false, Number(j.counts.like || 0));
          else if (j && typeof j.count === "number") setLike(j.active !== false, j.count);
        }).catch(() => {
          if (seq !== likeSeq) return;
          setLike(active, base);
          var k2 = readKeys().filter((k) => k !== "like");
          if (active) k2.push("like");
          writeKeys(k2);
        });
      });
    }
  }

  // TOC scroll spy + vertical progress bar
  var tocList = d.querySelector("[data-qx-toc-list]");
  if (tocList) {
    var links = Array.prototype.slice.call(tocList.querySelectorAll("a[data-qx-toc-link]"));
    var targets = links.map((a) => {
      var href = a.getAttribute("href") || "";
      var id = href.charAt(0) === "#" ? href.slice(1) : "";
      var target = null;
      try { target = id ? d.getElementById(decodeURIComponent(id)) : null; } catch {}
      if (!target && id) target = d.getElementById(id);
      return { a: a, el: target, li: a.parentElement };
    }).filter((it) => it.el);
    var syncToc = () => {
      if (!targets.length) return;
      var line = 110, current = 0;
      for (var i = 0; i < targets.length; i++) {
        if (targets[i].el.getBoundingClientRect().top <= line) current = i;
        else break;
      }
      targets.forEach((it, idx) => { if (it.li) it.li.classList.toggle("active", idx === current); });
      var cur = targets[current];
      if (cur && cur.li) {
        var bottom = cur.li.offsetTop + cur.li.offsetHeight - 4;
        tocList.style.setProperty("--toc-progress", Math.max(0, bottom) + "px");
      }
    };
    on(w, "scroll", syncToc, { passive: true });
    on(w, "resize", syncToc);
    syncToc();
  }

  // Comments section
  var sec = d.querySelector("[data-qx-comments]");
  if (!sec) return;
  var cEntryId = Number(sec.getAttribute("data-entry-id") || "0");
  var LAB = {
    sent: sec.getAttribute("data-label-sent") || "评论已发表。",
    pending: sec.getAttribute("data-label-pending") || "评论已提交，等待审核。",
    failed: sec.getAttribute("data-label-failed") || "评论提交失败，请稍后重试。",
    nameRequired: sec.getAttribute("data-label-name") || "请先填写昵称。",
    reply: sec.getAttribute("data-label-reply") || "回复",
    cancel: sec.getAttribute("data-label-cancel") || "取消回复"
  };
  var list = sec.querySelector("[data-qx-comment-list]");
  var emptyEl = sec.querySelector("[data-qx-comment-empty]");
  var input = sec.querySelector("[data-qx-comment-input]");
  var submitBtn = sec.querySelector("[data-qx-comment-submit]");
  var nameInput = sec.querySelector("[data-qx-comment-name]");
  var emailInput = sec.querySelector("[data-qx-comment-email]");
  var replyInfo = sec.querySelector("[data-qx-reply-info]");
  var replyUser = sec.querySelector("[data-qx-reply-user]");
  var replyContent = sec.querySelector("[data-qx-reply-content]");
  var statusEl = sec.querySelector("[data-qx-comment-status]");
  var picker = sec.querySelector("[data-qx-emoji-picker]");
  var emojiBtn = sec.querySelector("[data-qx-emoji-btn]");
  var replying = null;

  on(sec, "click", (e) => {
    if (!(e.target instanceof Element)) return;
    var cancel = e.target.closest("[data-qx-reply-cancel]");
    if (cancel) { e.preventDefault(); clearReply(); return; }
    var replyTrigger = e.target.closest("[data-qx-reply-to]");
    if (replyTrigger) {
      e.preventDefault();
      var rootId = replyTrigger.getAttribute("data-qx-reply-to") || "";
      var rootItem = list ? list.querySelector(".qx-tcs-item[data-comment-id='" + rootId + "']") : null;
      var replyItem = replyTrigger.closest(".qx-tcs-reply-item");
      var authorEl = replyItem ? replyItem.querySelector(".qx-tcs-reply-author") : rootItem ? rootItem.querySelector(".qx-tcs-author") : null;
      var textEl = replyItem ? replyItem.querySelector(".qx-tcs-reply-text") : rootItem ? rootItem.querySelector(".qx-tcs-text") : null;
      startReply(rootId, authorEl ? (authorEl.textContent || "") : "", textEl ? (textEl.textContent || "") : "");
      return;
    }
    var em = e.target.closest("[data-qx-emoji-item]");
    if (em) {
      e.preventDefault();
      insertAtCursor(input, em.getAttribute("data-emoji") || em.textContent || "");
      if (picker) picker.hidden = true;
      if (emojiBtn) emojiBtn.setAttribute("aria-expanded", "false");
      return;
    }
    if (e.target.closest("[data-qx-emoji-btn]")) {
      e.preventDefault();
      if (!picker) return;
      var open = picker.hidden;
      picker.hidden = !open;
      if (emojiBtn) emojiBtn.setAttribute("aria-expanded", String(open));
      return;
    }
    if (picker && !picker.hidden && !e.target.closest("[data-qx-emoji-picker]") && !e.target.closest("[data-qx-emoji-btn]")) {
      picker.hidden = true;
      if (emojiBtn) emojiBtn.setAttribute("aria-expanded", "false");
    }
  });

  var safeUrl = (u) => {
    var t = String(u || "").trim();
    if (!t) return "";
    if (t.charAt(0) === "/" && t.charAt(1) !== "/") return t;
    if (t.indexOf("http://") === 0 || t.indexOf("https://") === 0) {
      try {
        var p = new URL(t);
        return p.protocol === "http:" || p.protocol === "https:" ? p.href : "";
      } catch { return ""; }
    }
    return "";
  };
  var relTime = (iso) => {
    var t = new Date(iso).getTime();
    if (!isFinite(t)) return "";
    var diff = Date.now() - t;
    if (diff < 0) diff = 0;
    var min = Math.floor(diff / 60000);
    if (min < 1) return "刚刚";
    if (min < 60) return min + "分钟前";
    var hr = Math.floor(min / 60);
    if (hr < 24) return hr + "小时前";
    var day = Math.floor(hr / 24);
    if (day < 30) return day + "天前";
    var dt = new Date(t), pad = (n) => (n < 10 ? "0" : "") + n;
    return dt.getFullYear() + "-" + pad(dt.getMonth() + 1) + "-" + pad(dt.getDate());
  };
  var avatarNode = (name, avatar, cls) => {
    var src = safeUrl(avatar);
    if (src) {
      var img = el("img", cls);
      img.src = src;
      img.alt = name || "";
      img.loading = "lazy";
      img.decoding = "async";
      img.referrerPolicy = "no-referrer";
      on(img, "error", () => { img.replaceWith(avatarNode("", "", cls)); });
      return img;
    }
    return el("span", cls + " qx-tcs-avatar-fallback", (String(name || "?").trim().charAt(0) || "?").toUpperCase());
  };
  var replyIcon = () => {
    var s = d.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("class", "qx-tcs-btn-icon");
    s.innerHTML = "<path d='M9 17 4 12l5-5'/><path d='M20 18v-2a4 4 0 0 0-4-4H4'/>";
    return s;
  };
  var startReply = (id, name, content) => {
    replying = { id: id, name: name };
    if (replyInfo) {
      replyInfo.hidden = false;
      if (replyUser) replyUser.textContent = name;
      if (replyContent) {
        var t = String(content || "").replace(/\\s+/g, " ").trim();
        replyContent.textContent = t.length > 36 ? t.slice(0, 36) + "…" : t;
      }
    }
    if (input) input.focus();
  };
  var clearReply = () => {
    replying = null;
    if (replyInfo) replyInfo.hidden = true;
    if (replyUser) replyUser.textContent = "";
    if (replyContent) replyContent.textContent = "";
  };
  var insertAtCursor = (ta, text) => {
    if (!ta) return;
    var start = typeof ta.selectionStart === "number" ? ta.selectionStart : ta.value.length;
    var end = typeof ta.selectionEnd === "number" ? ta.selectionEnd : ta.value.length;
    ta.value = ta.value.slice(0, start) + text + ta.value.slice(end);
    var pos = start + text.length;
    try { ta.setSelectionRange(pos, pos); } catch {}
    ta.focus();
    updateSubmit();
  };
  var refreshCount = () => {
    if (!list) return;
    var n = list.querySelectorAll("[data-comment-id]").length;
    Array.prototype.slice.call(d.querySelectorAll("[data-qx-comment-count]")).forEach((node) => {
      node.textContent = String(n);
    });
    if (emptyEl) emptyEl.hidden = n > 0;
  };
  var updateSubmit = () => {
    if (submitBtn) submitBtn.disabled = !(input && input.value.trim());
  };

  var makeReply = (c, rootId) => {
    var it = el("div", "qx-tcs-reply-item");
    it.setAttribute("data-comment-id", String(c.id || ""));
    it.appendChild(avatarNode(c.authorName, c.authorAvatar, "qx-tcs-reply-avatar"));
    var rc = el("div", "qx-tcs-reply-content");
    var hd = el("div", "qx-tcs-reply-header");
    hd.appendChild(el("span", "qx-tcs-reply-author", c.authorName || "访客"));
    var tm = el("time", "qx-tcs-reply-time", relTime(c.createdAt));
    tm.dateTime = c.createdAt || "";
    hd.appendChild(tm);
    rc.appendChild(hd);
    rc.appendChild(el("p", "qx-tcs-reply-text", c.content || ""));
    var rb = el("button", "qx-tcs-reply-action-btn");
    rb.type = "button";
    rb.appendChild(replyIcon());
    rb.appendChild(d.createTextNode(LAB.reply));
    on(rb, "click", () => startReply(rootId, c.authorName || "", c.content || ""));
    rc.appendChild(rb);
    it.appendChild(rc);
    return it;
  };
  var makeComment = (c) => {
    var item = el("div", "qx-tcs-item");
    item.setAttribute("data-comment-id", String(c.id || ""));
    item.appendChild(avatarNode(c.authorName, c.authorAvatar, "qx-tcs-avatar"));
    var wrap = el("div", "qx-tcs-content-wrapper");
    var meta = el("div", "qx-tcs-meta");
    var author = el("span", "qx-tcs-author");
    var site = safeUrl(c.authorWebsite);
    if (site) {
      var link = el("a", null, c.authorName || "访客");
      link.href = site;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      author.appendChild(link);
    } else {
      author.textContent = c.authorName || "访客";
    }
    meta.appendChild(author);
    var time = el("time", "qx-tcs-time", relTime(c.createdAt));
    time.dateTime = c.createdAt || "";
    meta.appendChild(time);
    wrap.appendChild(meta);
    wrap.appendChild(el("p", "qx-tcs-text", c.content || ""));
    var replies = el("div", "qx-tcs-reply-list");
    replies.hidden = true;
    wrap.appendChild(replies);
    var rb = el("button", "qx-tcs-reply-btn");
    rb.type = "button";
    rb.appendChild(replyIcon());
    rb.appendChild(d.createTextNode(LAB.reply));
    on(rb, "click", () => startReply(c.id, c.authorName || "", c.content || ""));
    wrap.appendChild(rb);
    item.appendChild(wrap);
    item._replyList = replies;
    item._rootId = c.id;
    return item;
  };
  var addComment = (c) => {
    if (!list) return;
    if (c.parentId) {
      var rootId = c.parentId;
      var item = list.querySelector(".qx-tcs-item[data-comment-id='" + String(rootId) + "']");
      if (!item) {
        var parentNode = list.querySelector("[data-comment-id='" + String(rootId) + "']");
        item = parentNode ? parentNode.closest(".qx-tcs-item") : null;
        if (item) rootId = item.getAttribute("data-comment-id") || rootId;
      }
      if (item && item._replyList) {
        item._replyList.hidden = false;
        item._replyList.appendChild(makeReply(c, rootId));
      } else {
        list.appendChild(makeComment(c));
      }
    } else {
      list.appendChild(makeComment(c));
    }
    refreshCount();
  };

  var submit = () => {
    if (!input) return;
    var content = input.value.trim();
    if (!content) { input.focus(); return; }
    var guestName = nameInput ? nameInput.value.trim() : "";
    if (nameInput) nameInput.classList.remove("is-invalid");
    if (statusEl) statusEl.textContent = "";
    if (submitBtn) submitBtn.disabled = true;
    var payload = { entryId: cEntryId, content: content };
    if (replying) payload.parentId = replying.id;
    if (guestName) payload.guestName = guestName;
    if (emailInput && emailInput.value.trim()) payload.guestEmail = emailInput.value.trim();
    try { if (guestName) localStorage.setItem("qx-guest", JSON.stringify({ name: guestName })); } catch {}
    fetch("/api/v1/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload)
    }).then((r) => r.json().then((j) => ({ ok: r.ok, status: r.status, data: j })))
      .then((out) => {
        if (!out.ok) {
          var raw = JSON.stringify(out.data || {});
          if (raw.indexOf("guestNameRequired") >= 0 || /guestName|昵称/.test(raw)) {
            if (statusEl) statusEl.textContent = LAB.nameRequired;
            if (nameInput) { nameInput.classList.add("is-invalid"); nameInput.focus(); }
            return;
          }
          var msg = out.data && out.data.error ? (out.data.error.message || out.data.error.code || "") : (out.data && out.data.message) || "";
          throw new Error(msg || ("HTTP " + out.status));
        }
        var c = out.data && out.data.comment;
        if (!c) throw new Error("invalid response");
        if (c.status && c.status !== "approved") {
          if (statusEl) statusEl.textContent = LAB.pending;
          input.value = "";
          clearReply();
          return;
        }
        addComment(c);
        input.value = "";
        clearReply();
        if (statusEl) {
          statusEl.textContent = LAB.sent;
          w.setTimeout(() => { if (statusEl.textContent === LAB.sent) statusEl.textContent = ""; }, 2600);
        }
      })
      .catch((err) => {
        if (statusEl) statusEl.textContent = LAB.failed + (err && err.message ? "（" + err.message + "）" : "");
      })
      .then(() => { updateSubmit(); });
  };

  if (submitBtn) on(submitBtn, "click", (e) => { e.preventDefault(); submit(); });
  if (input) {
    on(input, "input", updateSubmit);
    on(input, "keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); submit(); }
    });
  }
  if (nameInput) on(nameInput, "input", () => nameInput.classList.remove("is-invalid"));
  updateSubmit();
})();`);
