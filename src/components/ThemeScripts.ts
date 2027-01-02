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
  try {
    var qs = new URLSearchParams(location.search);
    if (qs.get("groupId") || qs.get("albumId") || qs.get("label") || qs.get("author")) {
      r.classList.add("qx-essay-filter-pending");
      setTimeout(function () { r.classList.remove("qx-essay-filter-pending"); }, 3000);
    }
  } catch {}
  try {
    var nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
    var p0 = location.pathname;
    var isHome = p0 === "/" || p0 === "/en" || p0 === "/en/";
    if (nav && nav.type === "reload" && isHome && !location.hash) {
      if ("scrollRestoration" in history) history.scrollRestoration = "manual";
      window.__qxHomeReset = true;
      window.scrollTo(0, 0);
      document.addEventListener("DOMContentLoaded", function () { window.scrollTo(0, 0); });
      window.addEventListener("load", function () { window.scrollTo(0, 0); });
    }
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

  // Header: mobile drawer menu + dropdowns + search box
  var hdr = d.querySelector(".qx-header");
  if (hdr) {
    var mk = (tag, cls, text) => {
      var n = d.createElement(tag);
      if (cls) n.className = cls;
      if (text != null) n.textContent = text;
      return n;
    };
    var menuBtn = hdr.querySelector("[data-qx-menu-btn]");
    var mobMenu = hdr.querySelector("[data-qx-mobile-menu]");
    var setMenu = (open) => {
      hdr.classList.toggle("is-menu-open", open);
      if (menuBtn) menuBtn.setAttribute("aria-expanded", String(open));
      if (mobMenu) mobMenu.hidden = !open;
      d.documentElement.classList.toggle("qx-menu-open", open);
      if (open && mobMenu) {
        var cb = mobMenu.querySelector(".qx-mobile-close");
        if (cb && cb.focus) try { cb.focus(); } catch {}
      }
    };
    if (menuBtn && mobMenu) {
      on(menuBtn, "click", (e) => { e.preventDefault(); setMenu(!hdr.classList.contains("is-menu-open")); });
      Array.prototype.slice.call(mobMenu.querySelectorAll("[data-qx-mobile-close]")).forEach((node) => {
        on(node, "click", (e) => { e.preventDefault(); setMenu(false); });
      });
      Array.prototype.slice.call(mobMenu.querySelectorAll("[data-qx-mobile-toggle]")).forEach((btn) => {
        on(btn, "click", (e) => {
          e.preventDefault();
          var group = btn.closest("[data-qx-mobile-group]");
          var sub = group ? group.querySelector(".qx-mobile-sublist") : null;
          if (!sub) return;
          var open = sub.hidden;
          sub.hidden = !open;
          btn.setAttribute("aria-expanded", String(open));
          group.classList.toggle("is-open", open);
        });
      });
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
    // Account: login button + sign-in modal + logged-in avatar menu
    var account = hdr.querySelector("[data-qx-account]");
    var loginModal = d.querySelector("[data-qx-login-modal]");
    if (account && loginModal) {
      var loginBtn = account.querySelector("[data-qx-login-btn]");
      var avatarBtn = account.querySelector("[data-qx-avatar-btn]");
      var accMenu = account.querySelector("[data-qx-account-menu]");
      var setAccMenu = (open) => {
        if (!accMenu) return;
        accMenu.hidden = !open;
        if (avatarBtn) avatarBtn.setAttribute("aria-expanded", String(open));
      };
      if (avatarBtn) on(avatarBtn, "click", (e) => { e.preventDefault(); e.stopPropagation(); setAccMenu(accMenu ? accMenu.hidden : false); });
      if (accMenu) on(accMenu, "click", (e) => { e.stopPropagation(); });
      on(d, "click", (e) => { if (accMenu && !account.contains(e.target)) setAccMenu(false); });
      var applyUser = (user) => {
        if (!user) return;
        if (loginBtn) loginBtn.hidden = true;
        if (avatarBtn) avatarBtn.hidden = false;
        var uname = user.username || "";
        var name = user.displayName || user.name || user.nickname || uname || "User";
        var initial = String(name).trim().charAt(0).toUpperCase() || "U";
        var img = account.querySelector("[data-qx-avatar-img]");
        var initialEl = account.querySelector("[data-qx-avatar-initial]");
        var src = user.avatar || user.avatarUrl || user.avatar_url || user.image || "";
        if (img && src) {
          img.hidden = false;
          if (initialEl) initialEl.hidden = true;
          on(img, "error", () => { img.hidden = true; if (initialEl) { initialEl.hidden = false; initialEl.textContent = initial; } });
          img.src = src;
        } else if (initialEl) {
          initialEl.hidden = false;
          initialEl.textContent = initial;
        }
        var nameEl = account.querySelector("[data-qx-account-name]");
        var subEl = account.querySelector("[data-qx-account-sub]");
        if (nameEl) nameEl.textContent = name;
        if (subEl) subEl.textContent = uname && uname !== name ? uname : "";
        d.querySelectorAll(".qx-admin-entry").forEach((el) => { el.hidden = true; });
      };
      fetch("/api/v1/auth/me", { headers: { Accept: "application/json" }, credentials: "same-origin" })
        .then((res) => res.ok ? res.json() : null)
        .then((j) => { if (j && j.user) applyUser(j.user); })
        .catch(() => {});
      var logoutBtn = account.querySelector("[data-qx-logout]");
      if (logoutBtn) on(logoutBtn, "click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        logoutBtn.disabled = true;
        fetch("/api/v1/auth/logout", { method: "POST", headers: { Accept: "application/json" }, credentials: "same-origin" })
          .catch(() => {})
          .then(() => { w.location.reload(); });
      });
      var loginForm = loginModal.querySelector("[data-qx-login-form]");
      var loginErr = loginModal.querySelector("[data-qx-login-error]");
      var loginSubmit = loginModal.querySelector("[data-qx-login-submit]");
      var loginUser = loginModal.querySelector("[data-qx-login-username]");
      var loginPass = loginModal.querySelector("[data-qx-login-password]");
      var loginEye = loginModal.querySelector("[data-qx-login-eye]");
      var loginBusy = false;
      var setLoginErr = (msg) => {
        if (!loginErr) return;
        loginErr.textContent = msg || "";
        loginErr.hidden = !msg;
      };
      var closeLogin = () => {
        if (loginModal.hidden) return;
        loginModal.hidden = true;
        r.classList.remove("qx-modal-open");
        if (loginPass) loginPass.value = "";
        setLoginErr("");
      };
      var openLogin = () => {
        closeSearch();
        setAccMenu(false);
        setMenu(false);
        loginModal.hidden = false;
        r.classList.add("qx-modal-open");
        setLoginErr("");
        w.setTimeout(() => { if (loginUser) { try { loginUser.focus(); } catch {} } }, 30);
      };
      w.__qxOpenLogin = openLogin;
      Array.prototype.slice.call(hdr.querySelectorAll("[data-qx-login-btn]")).forEach((btn) => {
        on(btn, "click", (e) => { e.preventDefault(); openLogin(); });
      });
      Array.prototype.slice.call(loginModal.querySelectorAll("[data-qx-login-close]")).forEach((btn) => {
        on(btn, "click", (e) => { e.preventDefault(); closeLogin(); });
      });
      on(d, "keydown", (e) => { if (e.key === "Escape") closeLogin(); });
      if (loginEye && loginPass) on(loginEye, "click", (e) => {
        e.preventDefault();
        var show = loginPass.type === "password";
        loginPass.type = show ? "text" : "password";
        loginEye.classList.toggle("is-visible", show);
        loginEye.setAttribute("aria-label", show ? (loginModal.getAttribute("data-label-hide-pass") || "Hide password") : (loginModal.getAttribute("data-label-show-pass") || "Show password"));
      });
      if (loginForm) on(loginForm, "submit", (e) => {
        e.preventDefault();
        if (loginBusy) return;
        var u = loginUser ? loginUser.value.trim() : "";
        var p = loginPass ? loginPass.value : "";
        if (!u) { setLoginErr(loginUser && loginUser.validationMessage ? loginUser.validationMessage : ""); if (loginUser) loginUser.focus(); return; }
        if (!p) { setLoginErr(loginPass && loginPass.validationMessage ? loginPass.validationMessage : ""); if (loginPass) loginPass.focus(); return; }
        loginBusy = true;
        setLoginErr("");
        var label0 = loginSubmit ? loginSubmit.textContent : "";
        if (loginSubmit) { loginSubmit.disabled = true; loginSubmit.textContent = loginModal.getAttribute("data-label-submitting") || "..."; }
        fetch("/api/v1/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ username: u, password: p, mode: "cookie" }),
        })
          .then((res) => res.json().catch(() => null).then((j) => ({ ok: res.ok, status: res.status, j: j })))
          .then((rr) => {
            if (rr.ok) { w.location.reload(); return; }
            var key = rr.j && rr.j.error && rr.j.error.messageKey;
            var msg = (rr.status === 400 || rr.status === 401 || key === "auth.invalidCredentials" || key === "auth.invalidLoginPayload")
              ? (loginModal.getAttribute("data-label-error") || "")
              : (loginModal.getAttribute("data-label-network") || "");
            setLoginErr(msg);
            if (loginPass) { loginPass.value = ""; loginPass.focus(); }
            loginBusy = false;
            if (loginSubmit) { loginSubmit.disabled = false; loginSubmit.textContent = label0 || loginModal.getAttribute("data-label-submit") || ""; }
          })
          .catch(() => {
            setLoginErr(loginModal.getAttribute("data-label-network") || "");
            loginBusy = false;
            if (loginSubmit) { loginSubmit.disabled = false; loginSubmit.textContent = label0 || loginModal.getAttribute("data-label-submit") || ""; }
          });
      });
    }

    // Search box (always-visible pill with history dropdown)
    var searchEl = hdr.querySelector("[data-qx-search]");
    var closeSearch = () => {};
    if (searchEl) {
      var sForm = searchEl.querySelector("[data-qx-search-form]");
      var sInput = searchEl.querySelector("[data-qx-search-input]");
      var sDrop = searchEl.querySelector("[data-qx-search-dropdown]");
      var sDropContent = searchEl.querySelector("[data-qx-search-dropdown-content]");
      var SH_KEY = "qx-search-history";
      var readHistory = () => {
        try {
          var v = JSON.parse(localStorage.getItem(SH_KEY) || "[]");
          return Array.isArray(v) ? v.filter((x) => typeof x === "string" && x) : [];
        } catch { return []; }
      };
      var writeHistory = (arr) => { try { localStorage.setItem(SH_KEY, JSON.stringify(arr.slice(0, 10))); } catch {} };
      var addHistory = (q) => {
        var t = String(q || "").trim();
        if (!t) return;
        var arr = readHistory().filter((x) => x !== t);
        arr.unshift(t);
        writeHistory(arr);
      };
      var clockSvg = (size) => "<svg viewBox='0 0 24 24' width='" + size + "' height='" + size + "' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><circle cx='12' cy='12' r='9'/><path d='M12 7v5l3 2'/></svg>";
      var renderSearchDropdown = () => {
        if (!sDropContent) return;
        var arr = readHistory();
        sDropContent.textContent = "";
        if (!arr.length) {
          var empty = mk("div", "qx-search-history-empty");
          empty.innerHTML = clockSvg(20);
          empty.appendChild(mk("span", null, searchEl.getAttribute("data-label-empty") || "暂无搜索历史"));
          sDropContent.appendChild(empty);
          return;
        }
        var sec = mk("div", "qx-search-history-section");
        var title = mk("div", "qx-search-history-title");
        title.innerHTML = clockSvg(14);
        title.appendChild(mk("span", null, searchEl.getAttribute("data-label-history") || "搜索历史"));
        var clearBtn = mk("button", "qx-search-history-clear", searchEl.getAttribute("data-label-clear") || "清空");
        clearBtn.type = "button";
        on(clearBtn, "click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          try { localStorage.removeItem(SH_KEY); } catch {}
          renderSearchDropdown();
        });
        title.appendChild(clearBtn);
        sec.appendChild(title);
        var tags = mk("div", "qx-search-history-tags");
        arr.forEach((term) => {
          var tag = mk("button", "qx-search-history-tag", term);
          tag.type = "button";
          on(tag, "click", (e) => {
            e.preventDefault();
            if (sInput) sInput.value = term;
            if (sForm) sForm.submit();
          });
          tags.appendChild(tag);
        });
        sec.appendChild(tags);
        sDropContent.appendChild(sec);
      };
      var openSearch = (open) => {
        if (open) {
          if (sDrop) { renderSearchDropdown(); sDrop.hidden = false; }
        } else {
          if (sDrop) sDrop.hidden = true;
        }
      };
      closeSearch = () => openSearch(false);
      if (sInput) {
        on(sInput, "focus", () => { openSearch(true); });
        on(sInput, "click", () => { openSearch(true); });
        on(sInput, "input", () => { renderSearchDropdown(); });
      }
      if (sForm) {
        on(sForm, "submit", () => { if (sInput) addHistory(sInput.value); });
        on(sForm, "click", (e) => e.stopPropagation());
      }
      if (sDrop) on(sDrop, "click", (e) => e.stopPropagation());
      on(d, "click", (e) => { if (searchEl && !searchEl.contains(e.target)) openSearch(false); });
    }
    on(d, "keydown", (e) => {
      if (e.key !== "Escape") return;
      setMenu(false);
      closeSearch();
      drops.forEach((dd) => dd.classList.remove("is-open"));
    });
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
  w.__qxHydrateRows = hydrateRows;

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
  var feedEl = d.getElementById("qx-feed");
  var feedObserver = null;
  var markFeedDone = () => {
    if (!sentinel) return;
    sentinel.removeAttribute("data-qx-feed-next");
    sentinel.classList.remove("is-loading", "is-error");
    sentinel.classList.add("is-done");
    var spinner = sentinel.querySelector(".qx-feed-load-spinner");
    if (spinner) spinner.style.display = "none";
    var txt = sentinel.querySelector(".qx-feed-load-text");
    if (txt) txt.textContent = sentinel.getAttribute("data-qx-end-label") || "— 到底了 —";
    if (feedObserver) { feedObserver.disconnect(); feedObserver = null; }
  };
  if (sentinel && feedEl) {
    var holdAuto = Boolean(w.__qxHomeReset);
    if (holdAuto) { w.scrollTo(0, 0); w.__qxHomeReset = false; }
    var feedLoading = false;
    var appendPage = (html) => {
      var doc = new DOMParser().parseFromString(html, "text/html");
      var rows = Array.prototype.slice.call(doc.querySelectorAll("#qx-feed > .qx-feed-row"));
      if (!rows.length) return { added: 0, next: null };
      rows.forEach((row) => { feedEl.appendChild(row); });
      hydrateRows(feedEl);
      var next = doc.querySelector("[data-qx-feed-next]");
      return { added: rows.length, next: next ? next.getAttribute("data-qx-feed-next") : null };
    };
    var setFeedText = (text) => {
      var txt = sentinel.querySelector(".qx-feed-load-text");
      if (txt) txt.textContent = text;
    };
    var loadNext = () => {
      if (feedLoading) return;
      var href = sentinel.getAttribute("data-qx-feed-next");
      if (!href) { markFeedDone(); return; }
      feedLoading = true;
      sentinel.classList.remove("is-error", "is-done");
      sentinel.classList.add("is-loading");
      var spinner = sentinel.querySelector(".qx-feed-load-spinner");
      if (spinner) spinner.style.display = "";
      setFeedText(sentinel.getAttribute("data-qx-loading-label") || "加载中…");
      fetch(href, { headers: { Accept: "text/html" } })
        .then((res) => { if (!res.ok) throw new Error("http " + res.status); return res.text(); })
        .then((html) => {
          var out = appendPage(html);
          if (out.next && out.added > 0) sentinel.setAttribute("data-qx-feed-next", out.next);
          else markFeedDone();
        })
        .catch(() => {
          sentinel.classList.remove("is-loading");
          sentinel.classList.add("is-error");
          var sp = sentinel.querySelector(".qx-feed-load-spinner");
          if (sp) sp.style.display = "none";
          setFeedText(sentinel.getAttribute("data-qx-error-label") || "加载失败，点击重试");
        })
        .then(() => { feedLoading = false; sentinel.classList.remove("is-loading"); });
    };
    on(sentinel, "click", () => {
      if (!sentinel.classList.contains("is-error")) return;
      loadNext();
    });
    var attachFeedAuto = () => {
      if (feedObserver) return;
      if ("IntersectionObserver" in w) {
        var feedObserverRef = new IntersectionObserver((entries) => {
          entries.forEach((en) => { if (en.isIntersecting && !sentinel.classList.contains("is-error")) loadNext(); });
        }, { rootMargin: "320px 0px" });
        feedObserver = feedObserverRef;
        feedObserverRef.observe(sentinel);
      } else {
        on(w, "scroll", () => {
          if (sentinel.getBoundingClientRect().top < w.innerHeight + 320) loadNext();
        }, { passive: true });
      }
    };
    if (holdAuto) {
      // Reloaded homepage: wait until the scroll reset settles (or the user
      // starts scrolling) before arming auto load-more, otherwise the restored
      // scroll offset would immediately pull the next page.
      var armed = false;
      var armFeedAuto = () => {
        if (armed) return;
        armed = true;
        attachFeedAuto();
      };
      on(w, "wheel", armFeedAuto, { passive: true, once: true });
      on(w, "touchstart", armFeedAuto, { passive: true, once: true });
      on(w, "keydown", armFeedAuto, { once: true });
      on(d, "click", armFeedAuto, { once: true });
      w.setTimeout(armFeedAuto, 1000);
    } else {
      attachFeedAuto();
    }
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
        var id = it.getAttribute("data-qx-note-id");
        if (mobMq.matches && id) { e.preventDefault(); w.location.assign("/moment/" + id); return; }
        e.preventDefault();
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

    // ---------- Scroll-load more notes (mirrors yuziwei.cn time-notes list) ----------
    var notesScroll = notesRoot.querySelector(".qx-notes-scroll");
    var notesSentinel = notesRoot.querySelector("[data-qx-notes-more]");
    var detailWrap = notesRoot.querySelector(".qx-notes-detail-wrap");
    var notesApi = notesRoot.getAttribute("data-qx-notes-api") || "/api/v1/moments";
    var notesTotal = parseInt(notesRoot.getAttribute("data-qx-notes-total") || "0", 10) || 0;
    var notesPageSize = parseInt(notesRoot.getAttribute("data-qx-notes-page-size") || "20", 10) || 20;
    var notesLoaded = parseInt(notesRoot.getAttribute("data-qx-notes-loaded") || "0", 10) || 0;
    var notesTz = notesRoot.getAttribute("data-qx-tz") || "";
    var notesBusy = false;
    var notesObserver = null;
    if (notesSentinel && notesScroll && detailWrap) {
      var escHtml = (s) => String(s == null ? "" : s)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/[\\x22]/g, "&quot;")
        .replace(/[\\x27]/g, "&#39;");
      var stripPlain = (s) => String(s || "")
        .replace(/[\\x60]{3}[\\s\\S]*?[\\x60]{3}/g, " ")
        .replace(/!\\[[^\\]]*\\]\\([^)]*\\)/g, " ")
        .replace(/\\[([^\\]]*)\\]\\([^)]*\\)/g, "$1")
        .replace(/<[^>]+>/g, " ")
        .replace(/[#>*\\x60~\\-]+/g, " ")
        .replace(/\\s+/g, " ")
        .trim();
      var noteTitleOf = (md) => {
        var lines = String(md || "").split(/\\r?\\n/);
        for (var li = 0; li < lines.length; li++) {
          var t = lines[li].trim();
          if (!t || /^!\\[/.test(t)) continue;
          var plain = stripPlain(t);
          if (plain) return plain;
        }
        return "小记";
      };
      var notesDate = (iso) => {
        try {
          var dt = new Date(iso);
          if (isNaN(dt.getTime())) return null;
          var tzOpt = notesTz ? { timeZone: notesTz } : {};
          var p = {};
          new Intl.DateTimeFormat("en-US", Object.assign({}, tzOpt, { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false })).formatToParts(dt).forEach((x) => { p[x.type] = x.value; });
          if (p.hour === "24") p.hour = "00";
          var mi = parseInt(p.month, 10) || 0;
          var MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
          return {
            year: p.year,
            monthNum: mi,
            monthDay: p.month + "-" + p.day,
            monthLabel: p.year + "年" + mi + "月",
            monEn: MON[mi - 1] || "",
            day: p.day,
            dateTime: p.year + "-" + p.month + "-" + p.day + " " + p.hour + ":" + p.minute,
          };
        } catch { return null; }
      };
      var ICON_OPEN = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 7H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-5"/><path d="M10 14 20 4M15 4h5v5"/></svg>';
      var ICON_SHARE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="12" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><path d="M8.7 10.7l6.6-3.4M8.7 13.3l6.6 3.4"/></svg>';
      var ICON_HEART = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19.5 13.6 12 21l-7.5-7.4A5 5 0 1 1 12 7a5 5 0 1 1 7.5 6.6Z"/></svg>';
      var ICON_DOC = '<svg class="qx-note-doc" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/></svg>';
      var groupByKey = {};
      Array.prototype.slice.call(notesRoot.querySelectorAll(".qx-month-group")).forEach((g) => {
        var head = g.querySelector(".qx-month-head > span");
        if (!head) return;
        var mm = /^(\\d{4})年(\\d{1,2})月$/.exec(head.textContent.trim());
        if (mm) groupByKey[mm[1] + "-" + parseInt(mm[2], 10)] = g;
      });
      var bindNoteLike = (btn) => {
        var key = btn.getAttribute("data-qx-like") || "";
        syncLike(btn, Boolean(likes[key]));
        on(btn, "click", (e) => {
          e.preventDefault();
          var next = !btn.classList.contains("is-liked");
          syncLike(btn, next);
          if (next) likes[key] = 1; else delete likes[key];
          try { localStorage.setItem("qx-likes", JSON.stringify(likes)); } catch {}
        });
      };
      var bindNoteShare = (btn) => {
        on(btn, "click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          var shareAttr = btn.getAttribute("data-qx-share-url") || "";
          var url = shareAttr ? new URL(shareAttr, w.location.origin).href : w.location.href;
          var done = () => {
            btn.classList.add("is-copied");
            btn.setAttribute("title", btn.getAttribute("data-copied") || "已复制");
            w.setTimeout(() => { btn.classList.remove("is-copied"); }, 1400);
          };
          if (navigator.share) { navigator.share({ title: d.title, url }).then(done).catch(() => { copyShareUrl(url).then(done); }); return; }
          copyShareUrl(url).then(done);
        });
      };
      var buildComments = (id) => {
        var tpl = notesRoot.querySelector("[data-qx-comments]");
        if (!tpl || !w.__qxInitComments) return null;
        var sec = tpl.cloneNode(true);
        sec.removeAttribute("id");
        sec.setAttribute("id", "qx-comments-" + id);
        sec.setAttribute("data-moment-id", id);
        sec.removeAttribute("data-entry-id");
        sec.removeAttribute("data-essay-id");
        var cnt2 = sec.querySelector("[data-qx-comment-count]");
        if (cnt2) cnt2.textContent = "0";
        var listEl = sec.querySelector("[data-qx-comment-list]");
        if (listEl) listEl.textContent = "";
        var emptyEl = sec.querySelector("[data-qx-comment-empty]");
        if (emptyEl) emptyEl.hidden = false;
        var st = sec.querySelector("[data-qx-comment-status]");
        if (st) st.textContent = "";
        var ri = sec.querySelector("[data-qx-reply-info]");
        if (ri) ri.hidden = true;
        var ta = sec.querySelector("[data-qx-comment-input]");
        if (ta) ta.value = "";
        var nm = sec.querySelector("[data-qx-comment-name]");
        if (nm) { nm.value = ""; nm.classList.remove("is-invalid"); }
        w.__qxInitComments(sec);
        return sec;
      };
      var appendNotes = (items) => {
        items.forEach((m) => {
          var id = String(m.id);
          var meta = notesDate(m.createdAt);
          var title = noteTitleOf(m.contentMd);
          var rich = /<img\\b|<pre\\b|<ul\\b|<ol\\b|<blockquote\\b|<h[1-6]\\b|<table\\b/.test(m.renderedHtml || "");
          var key = meta ? meta.year + "-" + meta.monthNum : "unknown";
          var g = groupByKey[key];
          if (!g) {
            g = d.createElement("div");
            g.className = "qx-month-group";
            var head = d.createElement("div");
            head.className = "qx-month-head";
            head.innerHTML = "<span>" + escHtml(meta ? meta.monthLabel : "小记") + '</span><span class="qx-month-count">「0篇」</span>';
            g.appendChild(head);
            notesScroll.insertBefore(g, notesSentinel);
            groupByKey[key] = g;
          }
          var cnt = g.querySelector(".qx-month-count");
          if (cnt) {
            var gc = (parseInt((cnt.textContent.match(/\\d+/) || ["0"])[0], 10) || 0) + 1;
            cnt.textContent = "「" + gc + " 篇」";
          }
          var a = d.createElement("a");
          a.className = "qx-note-item";
          a.href = "#note-" + id;
          a.setAttribute("data-qx-note-id", id);
          a.setAttribute("data-qx-note-path", "/moments#note-" + id);
          a.innerHTML = '<span class="qx-note-date">' + escHtml(meta ? meta.monthDay : "") + '</span><span class="qx-note-title"><span class="qx-note-title-text">' + escHtml(title) + "</span>" + (rich ? ICON_DOC : "") + "</span>";
          on(a, "click", (e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey) return;
            var nid = a.getAttribute("data-qx-note-id");
            if (mobMq.matches && nid) { e.preventDefault(); w.location.assign("/moment/" + nid); return; }
            e.preventDefault();
            if (nid) activateNote(nid, true);
          });
          g.appendChild(a);
          noteItems.push(a);
          var bodyHtml = m.renderedHtml || "";
          var lead = bodyHtml.match(/^\\s*<p>([\\s\\S]*?)<\\/p>/);
          if (lead && stripPlain(lead[1]) === title) bodyHtml = bodyHtml.slice(lead[0].length).trim();
          (m.media || []).forEach((u) => {
            var src = typeof u === "string" ? u : "";
            var lowSrc = src.toLowerCase();
            if (!src || (lowSrc.indexOf("http://") !== 0 && lowSrc.indexOf("https://") !== 0 && lowSrc.indexOf("//") !== 0 && src.charAt(0) !== "/")) return;
            bodyHtml += '<p><img src="' + escHtml(src) + '" alt="" loading="lazy" decoding="async"></p>';
          });
          var authorName = String(m.authorName || "");
          var avatar = String(m.authorAvatar || "");
          var authorBlock = avatar && avatar.charAt(0) === "/"
            ? '<img class="qx-detail-avatar" src="' + escHtml(avatar) + '" alt="" width="22" height="22" loading="lazy" />'
            : '<span class="qx-detail-avatar qx-detail-avatar--fallback" aria-hidden="true">' + escHtml((authorName.trim().charAt(0) || "?").toUpperCase()) + "</span>";
          var art = d.createElement("article");
          art.className = "qx-note-detail";
          art.setAttribute("data-qx-note-detail", id);
          art.setAttribute("data-qx-path", "/moments#note-" + id);
          art.setAttribute("id", "note-" + id);
          art.hidden = true;
          art.innerHTML =
            '<div class="qx-detail-actions"><div class="qx-actions-left"></div><div class="qx-actions-right">' +
              '<a class="qx-detail-btn" href="/moment/' + id + '" target="_blank" rel="noopener noreferrer" title="在新窗口打开" aria-label="在新窗口打开">' + ICON_OPEN + "</a>" +
              '<button type="button" class="qx-detail-btn" data-qx-share="" data-qx-share-url="/moment/' + id + '" title="分享" aria-label="分享">' + ICON_SHARE + "</button></div></div>" +
            '<div class="qx-detail-content"><header class="qx-detail-header"><div class="qx-detail-meta">' +
              '<div class="qx-detail-date"><span class="qx-date-day">' + escHtml(meta ? meta.day : "") + '</span><span class="qx-date-month">' + escHtml(meta ? meta.monEn : "") + '</span><span class="qx-date-year">' + escHtml(meta ? meta.year : "") + "</span></div>" +
              '<span class="qx-detail-divider" aria-hidden="true">·</span><span class="qx-detail-author">' + authorBlock + "<span>" + escHtml(authorName) + "</span></span></div>" +
              '<h1 class="qx-detail-title">' + escHtml(title) + '</h1><time class="qx-detail-time" datetime="' + escHtml(m.createdAt) + '">' + escHtml(meta ? meta.dateTime : "") + "</time></header>" +
              (bodyHtml ? '<div class="qx-detail-body"><div class="markdown-body rin-prose">' + bodyHtml + "</div></div>" : "") + "</div>" +
            '<div class="qx-detail-footer"><button type="button" class="qx-like" data-qx-like="moment-' + id + '" data-base-count="0" title="点赞">' + ICON_HEART + '<span class="qx-like-count">0</span></button></div>';
          var sec = buildComments(id);
          if (sec) art.appendChild(sec);
          detailWrap.appendChild(art);
          noteDetails.push(art);
          Array.prototype.slice.call(art.querySelectorAll("[data-qx-like]")).forEach(bindNoteLike);
          Array.prototype.slice.call(art.querySelectorAll("[data-qx-share]")).forEach(bindNoteShare);
        });
      };
      var setNotesText = (text) => {
        var txt = notesSentinel.querySelector(".qx-notes-load-text");
        if (txt) txt.textContent = text;
      };
      var markNotesDone = () => {
        notesSentinel.classList.add("is-done");
        var sp = notesSentinel.querySelector(".qx-notes-load-spinner");
        if (sp) sp.style.display = "none";
        setNotesText("— 到底了 —");
        if (notesObserver) { notesObserver.disconnect(); notesObserver = null; }
      };
      var loadNotesMore = () => {
        if (notesBusy) return;
        if (notesLoaded >= notesTotal) { markNotesDone(); return; }
        notesBusy = true;
        notesSentinel.classList.remove("is-error", "is-done");
        notesSentinel.classList.add("is-loading");
        var sp = notesSentinel.querySelector(".qx-notes-load-spinner");
        if (sp) sp.style.display = "";
        setNotesText("加载中…");
        fetch(notesApi + "?limit=" + notesPageSize + "&offset=" + notesLoaded, { headers: { Accept: "application/json" } })
          .then((res) => { if (!res.ok) throw new Error("http " + res.status); return res.json(); })
          .then((j) => {
            if (!j || !Array.isArray(j.items) || !j.items.length) { markNotesDone(); return; }
            appendNotes(j.items);
            notesLoaded += j.items.length;
            notesRoot.setAttribute("data-qx-notes-loaded", String(notesLoaded));
            if (j.total != null ? notesLoaded >= j.total : notesLoaded >= notesTotal) markNotesDone();
          })
          .catch(() => {
            notesSentinel.classList.remove("is-loading");
            notesSentinel.classList.add("is-error");
            var sp2 = notesSentinel.querySelector(".qx-notes-load-spinner");
            if (sp2) sp2.style.display = "none";
            setNotesText("加载失败，点击重试");
          })
          .then(() => { notesBusy = false; notesSentinel.classList.remove("is-loading"); });
      };
      on(notesSentinel, "click", () => {
        if (!notesSentinel.classList.contains("is-error")) return;
        loadNotesMore();
      });
      if ("IntersectionObserver" in w) {
        notesObserver = new IntersectionObserver((entries) => {
          entries.forEach((en) => { if (en.isIntersecting && !notesSentinel.classList.contains("is-error")) loadNotesMore(); });
        }, { rootMargin: "240px 0px" });
        notesObserver.observe(notesSentinel);
      } else {
        on(notesScroll, "scroll", () => {
          if (notesSentinel.getBoundingClientRect().top < w.innerHeight + 240) loadNotesMore();
        }, { passive: true });
        on(w, "scroll", () => {
          if (notesSentinel.getBoundingClientRect().top < w.innerHeight + 240) loadNotesMore();
        }, { passive: true });
      }
    }
  }

  // Entry rail: jump to comments
  Array.prototype.slice.call(d.querySelectorAll("[data-qx-to-comments]")).forEach((btn) => {
    on(btn, "click", (e) => {
      e.preventDefault();
      var target = d.getElementById("qx-comments");
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
  var fallbackCopy = (text) => {
    var ta = d.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    d.body.appendChild(ta);
    ta.select();
    try { d.execCommand("copy"); } catch {}
    ta.remove();
  };
  var copyShareUrl = (text) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(() => { fallbackCopy(text); });
    }
    fallbackCopy(text);
    return Promise.resolve();
  };
  Array.prototype.slice.call(d.querySelectorAll("[data-qx-share]")).forEach((btn) => {
    on(btn, "click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      var shareAttr = btn.getAttribute("data-qx-share-url") || "";
      var url = shareAttr ? new URL(shareAttr, w.location.origin).href : w.location.href;
      var done = () => {
        btn.classList.add("is-copied");
        var tip = btn.getAttribute("data-copied") || "已复制";
        var old = btn.getAttribute("data-old-title");
        btn.setAttribute("title", tip);
        w.setTimeout(() => { btn.classList.remove("is-copied"); if (old) btn.setAttribute("title", old); }, 1400);
      };
      if (navigator.share) {
        navigator.share({ title: d.title, url }).then(done).catch(() => { copyShareUrl(url).then(done); });
        return;
      }
      copyShareUrl(url).then(done);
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

  // Search page: tabs + client-side results (articles / notes / tags / users)
  var sPage = d.querySelector("[data-qx-search-page]");
  if (sPage) {
    var sRes = sPage.querySelector("[data-qx-search-results]");
    var sTabBtns = Array.prototype.slice.call(sPage.querySelectorAll("[data-qx-search-tab]"));
    var sPrefix = sPage.getAttribute("data-locale-prefix") || "";
    var sLbl = (k, fb) => sPage.getAttribute("data-label-" + k) || fb;
    var sMk = (tag, cls, text) => { var n = d.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
    var sStrip = (html) => String(html || "").replace(/<[^>]*>/g, " ").replace(/\\s+/g, " ").trim();
    var sFmtDate = (iso) => { var t = new Date(iso); if (!isFinite(t.getTime())) return ""; var pd = (n) => (n < 10 ? "0" : "") + n; return t.getFullYear() + "-" + pd(t.getMonth() + 1) + "-" + pd(t.getDate()); };
    var sNum = (i) => { var n = i + 1; return n < 10 ? "0" + n : String(n); };
    var sParams = new URLSearchParams(location.search);
    var sTab = sParams.get("type") || "article";
    if (["article", "notes", "tags", "users"].indexOf(sTab) < 0) sTab = "article";
    var sQuery = (sParams.get("q") || sPage.getAttribute("data-initial-query") || "").trim();
    var sReq = 0;
    var sEmptyIcon = () => {
      var svg = d.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("class", "qx-empty-state-icon");
      svg.setAttribute("width", "48"); svg.setAttribute("height", "48");
      svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("fill", "none");
      svg.setAttribute("stroke", "currentColor"); svg.setAttribute("stroke-width", "1.4");
      svg.setAttribute("stroke-linecap", "round"); svg.setAttribute("stroke-linejoin", "round");
      svg.setAttribute("aria-hidden", "true");
      svg.innerHTML = "<path d='M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z'/><path d='M14 2v6h6'/><circle cx='11.5' cy='14.5' r='3'/><path d='m13.8 16.8 2.2 2.2'/>";
      return svg;
    };
    var sShowEmpty = (text) => {
      sRes.textContent = "";
      var wrap = sMk("div", "qx-search-empty");
      var st = sMk("div", "qx-empty-state");
      st.appendChild(sEmptyIcon());
      st.appendChild(sMk("p", "qx-empty-state-text", text));
      wrap.appendChild(st);
      sRes.appendChild(wrap);
    };
    var sShowLoading = () => {
      sRes.textContent = "";
      var wrap = sMk("div", "qx-search-empty");
      wrap.appendChild(sMk("p", "qx-search-loading-text", sLbl("loading", "搜索中…")));
      sRes.appendChild(wrap);
    };
    var sStatSvg = (kind) => {
      var p = kind === "views"
        ? "<path d='M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z'/><circle cx='12' cy='12' r='3'/>"
        : kind === "likes"
          ? "<path d='M7 10v12'/><path d='M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z'/>"
          : "<path d='M7.9 20A9 9 0 1 0 4 16.1L2 22Z'/>";
      return "<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>" + p + "</svg>";
    };
    var sRow = (idx, href, title, excerpt, dateIso) => {
      var row = sMk("article", "qx-feed-row");
      row.style.setProperty("--delay", String(idx));
      var a = sMk("a", "qx-feed-main");
      a.href = href;
      a.appendChild(sMk("span", "qx-feed-num", sNum(idx)));
      var body = sMk("div", "qx-feed-body");
      body.appendChild(sMk("h3", "qx-feed-title", title));
      if (excerpt) body.appendChild(sMk("p", "qx-feed-excerpt", excerpt));
      a.appendChild(body);
      row.appendChild(a);
      var meta = sMk("div", "qx-feed-meta");
      if (dateIso) {
        var tm = sMk("time", "qx-feed-date", sFmtDate(dateIso));
        tm.dateTime = dateIso;
        meta.appendChild(tm);
      }
      row.appendChild(meta);
      return row;
    };
    var sRunArticle = (q) => {
      sShowLoading();
      var seq = ++sReq;
      fetch("/api/v1/search?q=" + encodeURIComponent(q) + "&limit=20", { headers: { Accept: "application/json" } })
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => {
          if (seq !== sReq) return;
          var items = j && Array.isArray(j.items) ? j.items : [];
          if (!items.length) { sShowEmpty(sLbl("no-article", "未找到相关文章")); return; }
          sRes.textContent = "";
          var list = sMk("div", "qx-feed-list");
          items.forEach((it, i) => {
            var p = String(it.path || ("/post/" + encodeURIComponent(it.slug || "")));
            if (sPrefix && p.charAt(0) === "/" && p.indexOf(sPrefix + "/") !== 0) p = sPrefix + p;
            var row = sRow(i, p, it.title || it.slug || "", it.snippet || it.summary || "", it.publishedAt || "");
            if (it.entryId) {
              row.setAttribute("data-rin-entry-id", String(it.entryId));
              var meta = row.querySelector(".qx-feed-meta");
              var stats = sMk("div", "qx-feed-stats");
              ["views", "likes", "comments"].forEach((k) => {
                var st = sMk("span", "qx-feed-stat");
                st.setAttribute("data-qx-feed-stat", k);
                st.setAttribute("title", k === "views" ? "阅读" : k === "likes" ? "点赞" : "评论");
                st.innerHTML = sStatSvg(k);
                var v = sMk("span", null, "0");
                v.setAttribute("data-qx-feed-stat-value", "");
                st.appendChild(v);
                stats.appendChild(st);
              });
              meta.appendChild(stats);
            }
            list.appendChild(row);
          });
          sRes.appendChild(list);
          if (w.__qxHydrateRows) w.__qxHydrateRows(list);
        })
        .catch(() => { if (seq === sReq) sShowEmpty(sLbl("no-results", "未找到相关内容")); });
    };
    var sRunNotes = (q) => {
      sShowLoading();
      var seq = ++sReq;
      var ql = q.toLowerCase();
      fetch("/api/v1/moments?limit=100", { headers: { Accept: "application/json" } })
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => {
          if (seq !== sReq) return;
          var items = j && Array.isArray(j.items) ? j.items : [];
          var matched = items.filter((m) => {
            var raw = String((m.contentMd || "") + " " + (m.renderedHtml || "")).toLowerCase();
            return raw.indexOf(ql) >= 0;
          });
          if (!matched.length) { sShowEmpty(sLbl("no-note", "未找到相关小记")); return; }
          sRes.textContent = "";
          var list = sMk("div", "qx-feed-list");
          matched.forEach((m, i) => {
            var md = m.contentMd ? String(m.contentMd).replace(/!\\[[^\\]]*\\]\\([^)]*\\)/g, " ").replace(/\\[([^\\]]*)\\]\\([^)]*\\)/g, "$1") : m.renderedHtml;
            var plain = sStrip(md);
            var title = plain ? (plain.length > 42 ? plain.slice(0, 42) + "…" : plain) : ("小记 #" + m.id);
            var idx = plain.toLowerCase().indexOf(ql);
            var excerpt = idx >= 0 ? (idx > 24 ? "…" : "") + plain.slice(Math.max(0, idx - 24), idx + 64) : plain.slice(0, 88);
            list.appendChild(sRow(i, sPrefix + "/moments#note-" + m.id, title, excerpt, m.createdAt || ""));
          });
          sRes.appendChild(list);
        })
        .catch(() => { if (seq === sReq) sShowEmpty(sLbl("no-results", "未找到相关内容")); });
    };
    var sRunTags = (q) => {
      sShowLoading();
      var seq = ++sReq;
      var ql = q.toLowerCase();
      fetch("/api/v1/tags?limit=100", { headers: { Accept: "application/json" } })
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => {
          if (seq !== sReq) return;
          var items = j && Array.isArray(j.items) ? j.items : [];
          var matched = items.filter((t) => String(t.name || "").toLowerCase().indexOf(ql) >= 0 || String(t.slug || "").toLowerCase().indexOf(ql) >= 0);
          if (!matched.length) { sShowEmpty(sLbl("no-tag", "未找到相关标签")); return; }
          sRes.textContent = "";
          var grid = sMk("div", "qx-label-grid");
          matched.forEach((t) => {
            var card = sMk("a", "qx-label-card qx-bm-card");
            card.href = sPrefix + "/tags/" + encodeURIComponent(t.slug || "");
            var cover = sMk("div", "qx-label-card-cover");
            cover.setAttribute("aria-hidden", "true");
            var ph = sMk("span", "qx-label-card-placeholder");
            ph.innerHTML = "<svg width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'><path d='M20.6 13.4 12 22l-9-9V4h9l8.6 8.6a1 1 0 0 1 0 1.4Z'/><circle cx='7.5' cy='8.5' r='1.3'/></svg>";
            cover.appendChild(ph);
            card.appendChild(cover);
            var body = sMk("div", "qx-label-card-body");
            body.appendChild(sMk("h3", "qx-label-card-name", t.name || t.slug || ""));
            var meta = sMk("div", "qx-label-card-meta");
            meta.appendChild(sMk("span", null, (t.count || 0) + " " + sLbl("posts", "文章")));
            body.appendChild(meta);
            card.appendChild(body);
            grid.appendChild(card);
          });
          sRes.appendChild(grid);
        })
        .catch(() => { if (seq === sReq) sShowEmpty(sLbl("no-results", "未找到相关内容")); });
    };
    var sSyncTabs = () => {
      sTabBtns.forEach((b) => {
        var active = b.getAttribute("data-qx-search-tab") === sTab;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", active ? "true" : "false");
      });
    };
    var sRun = () => {
      if (!sQuery) { sShowEmpty(sLbl("prompt", "请输入搜索关键词")); return; }
      if (sTab === "notes") sRunNotes(sQuery);
      else if (sTab === "tags") sRunTags(sQuery);
      else if (sTab === "users") sShowEmpty(sLbl("no-user", "未找到相关用户"));
      else sRunArticle(sQuery);
    };
    sTabBtns.forEach((b) => on(b, "click", () => {
      sTab = b.getAttribute("data-qx-search-tab") || "article";
      sSyncTabs();
      try {
        var u = new URL(location.href);
        if (sQuery) u.searchParams.set("q", sQuery); else u.searchParams.delete("q");
        if (sTab !== "article") u.searchParams.set("type", sTab); else u.searchParams.delete("type");
        history.replaceState(null, "", u.pathname + (u.search || ""));
      } catch {}
      sRun();
    }));
    sSyncTabs();
    sRun();
  }

  // Album page: year/month filter, masonry layout, lightbox, note drawer
  var aPage = d.querySelector("[data-qx-album]");
  if (aPage) {
    var aMasonry = aPage.querySelector("[data-qx-album-masonry]");
    var aMonthNav = aPage.querySelector("[data-qx-album-month-nav]");
    var aEmpty = aPage.querySelector("[data-qx-album-empty]");
    var aMk = (tag, cls, text) => { var n = d.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
    var aItems = Array.prototype.slice.call(aPage.querySelectorAll("[data-qx-album-item]"));
    var aYearBtns = Array.prototype.slice.call(aPage.querySelectorAll("[data-qx-album-year]"));
    var aYear = "", aMonth = "";
    var aMonthSuffix = aPage.getAttribute("data-label-month-suffix") || "月";
    var aAllLabel = aPage.getAttribute("data-label-all") || "全部";
    var aLoadingLabel = aPage.getAttribute("data-label-loading") || "加载中…";
    var aMomentsPath = aPage.getAttribute("data-moments-path") || "/moments";
    var aCols = [];
    var aRelayoutTimer = 0;
    var aLayout = () => {
      if (!aMasonry) return;
      var w = aMasonry.clientWidth || 800;
      var n = w < 480 ? 2 : Math.max(2, Math.min(4, Math.floor(w / 195)));
      if (aCols.length !== n) {
        aMasonry.textContent = "";
        aCols = [];
        for (var i = 0; i < n; i++) {
          var c = aMk("div", "qx-album-col");
          aMasonry.appendChild(c);
          aCols.push(c);
        }
      }
      var heights = aCols.map(() => 0);
      aItems.forEach((it) => {
        if (it.hidden) return;
        var bi = 0;
        for (var k = 1; k < heights.length; k++) if (heights[k] < heights[bi]) bi = k;
        aCols[bi].appendChild(it);
        var h = it.offsetHeight || 240;
        heights[bi] += h + 8;
      });
    };
    var aSchedule = () => { clearTimeout(aRelayoutTimer); aRelayoutTimer = setTimeout(aLayout, 120); };
    aItems.forEach((it) => {
      var aimg = it.querySelector("[data-qx-album-photo]");
      if (!aimg) return;
      on(aimg, "load", aSchedule);
      on(aimg, "error", () => { it.hidden = true; aSchedule(); });
    });
    on(w, "resize", aSchedule);
    on(w, "load", aSchedule);
    var aApplyFilter = () => {
      var shown = 0;
      aItems.forEach((it) => {
        var okY = !aYear || it.getAttribute("data-year") === aYear;
        var okM = !aMonth || it.getAttribute("data-month") === aMonth;
        var show = okY && okM;
        if (!show && it.getAttribute("data-broken") === "1") show = false;
        it.hidden = !show;
        if (show) shown++;
      });
      if (aEmpty) aEmpty.hidden = shown > 0;
      aLayout();
    };
    var aRenderMonths = () => {
      if (!aMonthNav) return;
      var counts = {}, order = [], total = 0;
      aItems.forEach((it) => {
        if (aYear && it.getAttribute("data-year") !== aYear) return;
        var m = it.getAttribute("data-month") || "";
        if (!m) return;
        if (!counts[m]) { counts[m] = 0; order.push(m); }
        counts[m]++;
        total++;
      });
      order.sort().reverse();
      var max = 1;
      order.forEach((m) => { if (counts[m] > max) max = counts[m]; });
      aMonthNav.textContent = "";
      var mkItem = (key, labelText, count, isAll, barPct) => {
        var b = aMk("button", "qx-album-month-nav-item" + (isAll ? " qx-album-month-nav-all" : ""));
        b.type = "button";
        if (isAll ? !aMonth : aMonth === key) b.classList.add("is-active");
        b.appendChild(aMk("span", "qx-album-month-nav-label", labelText));
        if (!isAll) {
          var bar = aMk("span", "qx-album-month-nav-bar");
          bar.style.width = barPct + "%";
          b.appendChild(bar);
        }
        b.appendChild(aMk("span", "qx-album-month-nav-count", String(count)));
        on(b, "click", () => {
          aMonth = isAll ? "" : (aMonth === key ? "" : key);
          aRenderMonths();
          aApplyFilter();
        });
        aMonthNav.appendChild(b);
      };
      mkItem("", aAllLabel, total, true, 0);
      order.forEach((m) => {
        var parts = m.split("-");
        var mm = parts.length > 1 ? parseInt(parts[1], 10) : m;
        mkItem(m, mm + aMonthSuffix, counts[m], false, Math.max(8, Math.round((counts[m] / max) * 100)));
      });
    };
    aYearBtns.forEach((btn) => {
      on(btn, "click", () => {
        aYear = btn.getAttribute("data-qx-album-year") || "";
        aMonth = "";
        aYearBtns.forEach((b) => {
          var active = (b.getAttribute("data-qx-album-year") || "") === aYear;
          b.classList.toggle("is-active", active);
          if (b.parentElement) b.parentElement.classList.toggle("is-active", active);
        });
        aRenderMonths();
        aApplyFilter();
      });
    });
    var aLockScroll = (locked) => { r.classList.toggle("qx-album-modal-open", locked); };

    // Lightbox
    var aLb = aPage.querySelector("[data-qx-lightbox]");
    var aLbImg = aPage.querySelector("[data-qx-lightbox-img]");
    var aLbStage = aPage.querySelector("[data-qx-lightbox-stage]");
    var aLbPct = aPage.querySelector("[data-qx-lightbox-percent]");
    var aScale = 1, aTx = 0, aTy = 0, aDragging = false, aDragX = 0, aDragY = 0;
    var aDrw = null;
    var aApplyT = () => {
      if (!aLbImg) return;
      aLbImg.style.transform = "translate(" + aTx + "px, " + aTy + "px) scale(" + aScale + ")";
      if (aLbPct) aLbPct.textContent = Math.round(aScale * 100) + "%";
    };
    var aResetLb = () => { aScale = 1; aTx = 0; aTy = 0; aApplyT(); };
    var aZoomTo = (s) => { aScale = Math.max(0.3, Math.min(6, s)); aApplyT(); };
    var aOpenLb = (item) => {
      if (!aLb || !aLbImg) return;
      var src = item.getAttribute("data-original") || "";
      var img0 = item.querySelector("[data-qx-album-photo]");
      if (!src && img0) src = img0.getAttribute("src") || "";
      if (!src) return;
      aLbImg.src = src;
      aLbImg.alt = item.getAttribute("data-title") || "";
      aResetLb();
      aLb.hidden = false;
      aLockScroll(true);
    };
    var aCloseLb = () => {
      if (!aLb) return;
      aLb.hidden = true;
      if (aLbImg) aLbImg.src = "";
      aDragging = false;
      if (aLbStage) aLbStage.classList.remove("is-dragging");
      if (aDrw && !aDrw.hidden) return;
      aLockScroll(false);
    };
    if (aLb) {
      on(aLb, "click", (e) => {
        if (!(e.target instanceof Element)) return;
        if (e.target.closest("[data-qx-lightbox-in]")) { e.stopPropagation(); aZoomTo(aScale * 1.25); return; }
        if (e.target.closest("[data-qx-lightbox-out]")) { e.stopPropagation(); aZoomTo(aScale / 1.25); return; }
        if (e.target.closest("[data-qx-lightbox-reset]")) { e.stopPropagation(); aResetLb(); return; }
        if (e.target.closest("[data-qx-lightbox-close]")) { aCloseLb(); return; }
        if (e.target.closest(".qx-lightbox-toolbar")) return;
        if (e.target.closest(".qx-lightbox-img")) return;
        aCloseLb();
      });
      on(aLb, "wheel", (e) => {
        if (aLb.hidden || !aLbImg) return;
        e.preventDefault();
        aZoomTo(aScale * (e.deltaY < 0 ? 1.15 : 0.87));
      }, { passive: false });
      if (aLbStage) {
        on(aLbStage, "pointerdown", (e) => {
          if (e.pointerType === "mouse" && e.button !== 0) return;
          aDragging = true;
          aDragX = e.clientX - aTx;
          aDragY = e.clientY - aTy;
          aLbStage.classList.add("is-dragging");
          try { aLbStage.setPointerCapture(e.pointerId); } catch {}
        });
        on(aLbStage, "pointermove", (e) => {
          if (!aDragging) return;
          aTx = e.clientX - aDragX;
          aTy = e.clientY - aDragY;
          aApplyT();
        });
        var aEndDrag = () => { if (!aDragging) return; aDragging = false; aLbStage.classList.remove("is-dragging"); };
        on(aLbStage, "pointerup", aEndDrag);
        on(aLbStage, "pointercancel", aEndDrag);
        on(aLbStage, "dblclick", (e) => { e.preventDefault(); aResetLb(); });
      }
    }

    // Note drawer
    aDrw = aPage.querySelector("[data-qx-album-drawer]");
    var aDrwDate = aPage.querySelector("[data-qx-album-drawer-date]");
    var aDrwAuthor = aPage.querySelector("[data-qx-album-drawer-author]");
    var aDrwTitle = aPage.querySelector("[data-qx-album-drawer-note-title]");
    var aDrwContent = aPage.querySelector("[data-qx-album-drawer-content]");
    var aDrwOpen = aPage.querySelector("[data-qx-album-drawer-open]");
    var aDrwShare = aPage.querySelector("[data-qx-album-drawer-share]");
    var aMomentsPromise = null;
    var aMoments = () => {
      if (!aMomentsPromise) {
        aMomentsPromise = fetch("/api/v1/moments?limit=100", { headers: { Accept: "application/json" } })
          .then((res) => (res.ok ? res.json() : null))
          .then((j) => (j && Array.isArray(j.items) ? j.items : []))
          .catch(() => []);
      }
      return aMomentsPromise;
    };
    var aMonthsEn = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
    var aFmtDay = (iso) => {
      var t = new Date(iso);
      if (!isFinite(t.getTime())) return "";
      return t.getDate() + " " + aMonthsEn[t.getMonth()] + " " + t.getFullYear();
    };
    var aPlain = (md) => String(md || "")
      .replace(/!\\[[^\\]]*\\]\\([^)]*\\)/g, " ")
      .replace(/\\[([^\\]]*)\\]\\([^)]*\\)/g, "$1")
      .replace(/<[^>]*>/g, " ")
      .replace(/[#>*_\\x60~\\-]+/g, " ")
      .replace(/\\s+/g, " ")
      .trim();
    var aOpenDrawer = (item) => {
      if (!aDrw) return;
      var id = item.getAttribute("data-note-id") || "";
      var dateIso = item.getAttribute("data-date") || "";
      var author = item.getAttribute("data-author") || "";
      var title0 = item.getAttribute("data-title") || "";
      if (aDrwDate) aDrwDate.textContent = aFmtDay(dateIso);
      if (aDrwAuthor) aDrwAuthor.textContent = author;
      if (aDrwTitle) aDrwTitle.textContent = title0;
      if (aDrwContent) aDrwContent.innerHTML = "";
      if (aDrwOpen) aDrwOpen.href = (aMomentsPath.endsWith("/") ? aMomentsPath.slice(0, -1) : aMomentsPath).replace(/moments$/, "moment") + "/" + id;
      aDrw.hidden = false;
      aLockScroll(true);
      var dbody = aDrw.querySelector("[data-qx-album-drawer-body]");
      if (dbody) dbody.scrollTop = 0;
      if (aDrwContent) {
        var ldp = aMk("p", "qx-album-drawer-loading", aLoadingLabel);
        aDrwContent.appendChild(ldp);
      }
      aMoments().then((items) => {
        if (aDrw.hidden) return;
        var m = null;
        for (var i = 0; i < items.length; i++) {
          if (String(items[i].id) === String(id)) { m = items[i]; break; }
        }
        if (!m) { if (aDrwContent) aDrwContent.textContent = ""; return; }
        if (aDrwDate) aDrwDate.textContent = aFmtDay(m.createdAt || dateIso);
        if (aDrwAuthor) aDrwAuthor.textContent = m.authorName || author;
        if (!title0) {
          var plain = aPlain(m.contentMd || m.renderedHtml || "");
          if (aDrwTitle) aDrwTitle.textContent = plain ? (plain.length > 40 ? plain.slice(0, 40) + "…" : plain) : "";
        }
        if (aDrwContent) aDrwContent.innerHTML = m.renderedHtml || "";
      });
    };
    var aCloseDrawer = () => {
      if (!aDrw) return;
      aDrw.hidden = true;
      if (aLb && !aLb.hidden) return;
      aLockScroll(false);
    };
    if (aDrw) {
      on(aDrw, "click", (e) => {
        if (e.target instanceof Element && e.target.closest("[data-qx-album-drawer-close]")) aCloseDrawer();
      });
    }
    if (aDrwShare) {
      on(aDrwShare, "click", () => {
        var url = aDrwOpen ? aDrwOpen.href : location.href;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).catch(() => {});
        } catch {}
      });
    }
    if (aMasonry) {
      on(aMasonry, "click", (e) => {
        if (!(e.target instanceof Element)) return;
        var item = e.target.closest("[data-qx-album-item]");
        if (!item) return;
        if (e.target.closest("[data-qx-album-note]")) {
          e.preventDefault();
          aOpenDrawer(item);
          return;
        }
        if (e.target.closest("[data-qx-album-quick-lightbox]") || e.target.closest("[data-qx-album-photo]")) {
          e.preventDefault();
          aOpenLb(item);
        }
      });
    }
    on(d, "keydown", (e) => {
      if (e.key !== "Escape") return;
      if (aDrw && !aDrw.hidden) { aCloseDrawer(); return; }
      if (aLb && !aLb.hidden) aCloseLb();
    });
    aRenderMonths();
    aLayout();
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

  // Comments sections: articles, moments and essays share the same UI
  var initComments = (sec) => {
  var cKind = sec.getAttribute("data-comment-kind") || "entry";
  var isMoment = cKind === "moment";
  var isEssay = cKind === "essay";
  var endpoint = isMoment || isEssay ? "/api/v1/moment-comments" : "/api/v1/comments";
  var idKey = isMoment ? "momentId" : isEssay ? "essayId" : "entryId";
  var cEntryId = Number(sec.getAttribute(isMoment ? "data-moment-id" : isEssay ? "data-essay-id" : "data-entry-id") || "0");
  if (!cEntryId) return;
  var LAB = {
    sent: sec.getAttribute("data-label-sent") || "评论已发表。",
    pending: sec.getAttribute("data-label-pending") || "评论已提交，等待审核。",
    failed: sec.getAttribute("data-label-failed") || "评论提交失败，请稍后重试。",
    nameRequired: sec.getAttribute("data-label-name") || "请先填写昵称。",
    reply: sec.getAttribute("data-label-reply") || "回复",
    cancel: sec.getAttribute("data-label-cancel") || "取消回复"
  };
  var list = sec.querySelector("[data-qx-comment-list]");
  if (list) {
    Array.prototype.slice.call(list.querySelectorAll(".qx-tcs-item")).forEach((it) => {
      if (!it._replyList) {
        var rl = it.querySelector(".qx-tcs-reply-list");
        if (rl) it._replyList = rl;
        var rid = it.getAttribute("data-comment-id");
        if (rid) it._rootId = rid;
      }
    });
  }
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
  var closePicker = () => {
    if (!picker || picker.hidden) return;
    picker.hidden = true;
    picker.classList.remove("is-up");
    if (emojiBtn) emojiBtn.setAttribute("aria-expanded", "false");
  };
  var openPicker = () => {
    if (!picker || !emojiBtn) return;
    picker.classList.remove("is-up");
    picker.hidden = false;
    emojiBtn.setAttribute("aria-expanded", "true");
    var r = emojiBtn.getBoundingClientRect();
    var vh = w.innerHeight || d.documentElement.clientHeight;
    var ph = picker.offsetHeight || 0;
    if (r.bottom + 10 + ph > vh - 8 && r.top - 10 - ph > 8) picker.classList.add("is-up");
  };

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
      closePicker();
      return;
    }
    if (e.target.closest("[data-qx-emoji-btn]")) {
      e.preventDefault();
      if (!picker) return;
      if (picker.hidden) openPicker(); else closePicker();
      return;
    }
    if (picker && !picker.hidden && !e.target.closest("[data-qx-emoji-picker]")) closePicker();
  });
  on(d, "click", (e) => {
    if (!(e.target instanceof Element)) return;
    if (!picker || picker.hidden) return;
    if (e.target.closest("[data-qx-emoji-picker]") || e.target.closest("[data-qx-emoji-btn]")) return;
    closePicker();
  });
  on(d, "keydown", (e) => {
    if (e.key !== "Escape" || !picker || picker.hidden) return;
    closePicker();
    if (emojiBtn) emojiBtn.focus();
  });
  on(w, "resize", closePicker);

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
    var countNodes = Array.prototype.slice.call(sec.querySelectorAll("[data-qx-comment-count]"));
    if (cKind === "entry") countNodes = countNodes.concat(Array.prototype.slice.call(d.querySelectorAll("[data-qx-comment-count]")));
    countNodes.forEach((node) => {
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
    if (isEssay && !guestName) guestName = "访客";
    if (nameInput) nameInput.classList.remove("is-invalid");
    if (statusEl) statusEl.textContent = "";
    if (submitBtn) submitBtn.disabled = true;
    var payload = {};
    payload[idKey] = cEntryId;
    payload.content = content;
    if (replying) { var pid = Number(replying.id); if (pid > 0) payload.parentId = pid; }
    if (guestName) payload.guestName = guestName;
    if (emailInput && emailInput.value.trim()) payload.guestEmail = emailInput.value.trim();
    try { if (guestName) localStorage.setItem("qx-guest", JSON.stringify({ name: guestName })); } catch {}
    fetch(endpoint, {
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
        if ((out.data && out.data.pending) || (c.status && c.status !== "approved")) {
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

  var renderLoaded = (items) => {
    if (!list) return;
    var arr = Array.isArray(items) ? items : [];
    var ids = {};
    arr.forEach((c) => { ids[String(c.id)] = true; });
    var roots = arr.filter((c) => c.parentId == null || !ids[String(c.parentId)]);
    list.textContent = "";
    roots.forEach((root) => {
      var node = makeComment(root);
      var replies = arr.filter((r) => r.parentId != null && String(r.parentId) === String(root.id));
      if (replies.length && node._replyList) {
        node._replyList.hidden = false;
        replies.forEach((r) => node._replyList.appendChild(makeReply(r, root.id)));
      }
      list.appendChild(node);
    });
    refreshCount();
  };
  if (isMoment || isEssay) {
    fetch(endpoint + "?" + idKey + "=" + encodeURIComponent(String(cEntryId)), { headers: { Accept: "application/json" } })
      .then((r) => r.ok ? r.json() : null)
      .then((j) => { if (j && Array.isArray(j.items)) renderLoaded(j.items); })
      .catch(() => {});
  }
  };
  w.__qxInitComments = initComments;
  Array.prototype.slice.call(d.querySelectorAll("[data-qx-comments]")).forEach(initComments);

  // ---------- Reading essays: waterfall drawer, likes, filter, album modal ----------
  var essayRoot = d.querySelector("[data-qx-essays-root]");
  var essayDrawer = d.querySelector("[data-qx-essay-drawer]");
  var drawerBody = essayDrawer ? essayDrawer.querySelector("[data-qx-essay-drawer-body]") : null;
  var commentTpl = d.querySelector("[data-qx-essay-comment-tpl]");
  var essayPrefix = essayRoot ? (essayRoot.getAttribute("data-qx-essay-prefix") || "") : "";
  var essayCache = {};
  var drawerOriginUrl = "";
  var essayLabels = {
    detail: "随笔详情",
    category: "分类",
    time: "时间",
    like: "点赞",
    comment: "评论",
    loginRequired: "请先登录",
    copied: "已复制链接",
    noMore: "没有更多了",
    loadMore: "加载更多",
    loading: "加载中…",
  };
  var esc = (s) => String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  var essayDate = (iso) => {
    var dt = new Date(iso);
    if (isNaN(dt.getTime())) return "";
    var p = (n) => (n < 10 ? "0" : "") + n;
    return dt.getFullYear() + "年" + (dt.getMonth() + 1) + "月" + dt.getDate() + "日";
  };
  var essayClock = (iso) => {
    var dt = new Date(iso);
    if (isNaN(dt.getTime())) return "";
    var p = (n) => (n < 10 ? "0" : "") + n;
    return dt.getFullYear() + "-" + p(dt.getMonth() + 1) + "-" + p(dt.getDate());
  };
  var openEssayDrawer = (id) => {
    if (!essayDrawer || !drawerBody) return;
    if (essayDrawer.hidden) drawerOriginUrl = w.location.pathname + w.location.search;
    essayDrawer.hidden = false;
    d.documentElement.classList.add("qx-modal-open");
    drawerBody.innerHTML = '<div class="qx-essay-drawer-loading">' + essayLabels.loading + "</div>";
    var renderEssay = (essay) => {
      var src = [essay.author, essay.worksName ? "《" + essay.worksName + "》" : ""].filter(Boolean).join(" ");
      var badges = [];
      if (essay.groupName) badges.push('<a class="qx-essay-meta-badge" href="' + essayPrefix + '/essays?groupId=' + essay.groupId + '">' + esc(essay.groupName) + "</a>");
      if (essay.albumName) badges.push('<a class="qx-essay-meta-badge" href="' + essayPrefix + '/essays/album/' + essay.albumId + '">' + esc(essay.albumName) + "</a>");
      (essay.labels || []).slice(0, 8).forEach((lb) => {
        badges.push('<a class="qx-essay-label-tag" href="' + essayPrefix + '/essays?label=' + encodeURIComponent(lb) + '">' + esc(lb) + "</a>");
      });
      drawerBody.innerHTML =
        '<div class="qx-essay-detail-heading">' +
          '<div class="qx-essay-detail-content">' + esc(essay.content) + "</div>" +
          (src ? '<div class="qx-essay-detail-source"><span>——</span><span>' + esc(essay.author) + "</span>" + (essay.worksName ? "<span>《" + esc(essay.worksName) + "》</span>" : "") + "</div>" : "") +
          '<div class="qx-essay-detail-divider"></div>' +
          '<div class="qx-essay-detail-meta">' +
            '<div class="qx-essay-detail-meta-row"><span class="qx-essay-meta-label">' + essayLabels.category + '</span><span>' + esc(essay.groupName || "—") + "</span></div>" +
            '<div class="qx-essay-detail-meta-row"><span class="qx-essay-meta-label">' + essayLabels.time + '</span><span>' + essayDate(essay.createdAt) + "</span></div>" +
          "</div>" +
        "</div>" +
        '<div class="qx-essay-meta-row">' + badges.join("") + "</div>" +
        '<div class="qx-essay-detail-stats">' +
          '<button type="button" class="qx-essay-stat qx-essay-like' + (essay.liked ? " is-liked" : "") + '" data-qx-essay-like="' + essay.id + '" aria-label="' + essayLabels.like + '">' +
            '<svg class="qx-essay-stat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 0.5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>' +
            '<span data-qx-essay-like-count="">' + essay.likeTimes + "</span>" +
          "</button>" +
        "</div>" +
        '<div data-qx-essay-comment-slot=""></div>';
      var slot = drawerBody.querySelector("[data-qx-essay-comment-slot]");
      if (slot && commentTpl) {
        var clone = commentTpl.content.cloneNode(true);
        var sec = clone.querySelector("[data-qx-comments]");
        if (sec) {
          sec.setAttribute("data-essay-id", String(essay.id));
          sec.id = "qx-comments-" + essay.id;
        }
        slot.appendChild(clone);
        if (sec && w.__qxInitComments) w.__qxInitComments(sec);
      }
      if (w.history && w.history.replaceState) {
        try { w.history.replaceState(null, "", essayPrefix + "/essays/" + essay.id); } catch {}
      }
    };
    if (essayCache[id]) { renderEssay(essayCache[id]); return; }
    fetch("/api/v1/essays?id=" + encodeURIComponent(String(id)), { headers: { Accept: "application/json" } })
      .then((r) => r.ok ? r.json() : null)
      .then((j) => {
        var essay = j && j.essay;
        if (!essay) { drawerBody.innerHTML = '<div class="qx-essay-empty">' + essayLabels.noMore + "</div>"; return; }
        essayCache[id] = essay;
        renderEssay(essay);
      })
      .catch(() => { drawerBody.innerHTML = '<div class="qx-essay-empty">' + essayLabels.noMore + "</div>"; });
  };
  var closeEssayDrawer = () => {
    if (!essayDrawer || essayDrawer.hidden) return;
    essayDrawer.hidden = true;
    d.documentElement.classList.remove("qx-modal-open");
    if (drawerOriginUrl && w.history && w.history.replaceState) {
      try { w.history.replaceState(null, "", drawerOriginUrl); } catch {}
      drawerOriginUrl = "";
    }
  };
  if (essayDrawer) {
    on(essayDrawer, "click", (e) => {
      if (!(e.target instanceof Element)) return;
      if (e.target.closest("[data-qx-essay-drawer-close]")) { e.preventDefault(); closeEssayDrawer(); return; }
      if (e.target.closest("[data-qx-essay-copy]")) {
        e.preventDefault();
        var url = w.location.href;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).catch(() => {});
        }
        var btn = e.target.closest("[data-qx-essay-copy]");
        if (btn) { var old = btn.title; btn.title = essayLabels.copied; w.setTimeout(() => { btn.title = old; }, 1800); }
        return;
      }
    });
  }
  var albumModal = d.querySelector("[data-qx-essay-album-modal]");
  if (albumModal) {
    on(albumModal, "click", (e) => {
      if (!(e.target instanceof Element)) return;
      if (e.target.closest("[data-qx-essay-album-close]")) { e.preventDefault(); albumModal.hidden = true; d.documentElement.classList.remove("qx-modal-open"); }
    });
  }
  // Apply /essays query filters on static mirrored pages (SSR ignores search params there).
  var essayRelative = (iso) => {
    var t = new Date(iso).getTime();
    if (!isFinite(t)) return "";
    var min = Math.max(0, Math.floor((Date.now() - t) / 60000));
    if (min < 1) return "刚刚";
    if (min < 60) return min + "分钟前";
    var hr = Math.floor(min / 60);
    if (hr < 24) return hr + "小时前";
    var day = Math.floor(hr / 24);
    if (day < 30) return day + "天前";
    var mon = Math.floor(day / 30);
    if (mon < 12) return mon + "个月前";
    return Math.floor(day / 365) + "年前";
  };
  var folderIcon = '<svg class="qx-essay-meta-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l3 3h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2"/></svg>';
  var bookIcon = '<svg class="qx-essay-meta-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>';
  var heartIcon = '<svg class="qx-essay-stat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 0.5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>';
  var essayCardHtml = (item) => {
    var meta = [];
    if (item.groupName) meta.push('<a class="qx-essay-meta-badge" href="' + essayPrefix + '/essays?groupId=' + item.groupId + '">' + folderIcon + "<span>" + esc(item.groupName) + "</span></a>");
    if (item.albumName) meta.push('<a class="qx-essay-meta-badge" href="' + essayPrefix + '/essays?albumId=' + item.albumId + '">' + bookIcon + "<span>" + esc(item.albumName) + "</span></a>");
    (item.labels || []).slice(0, 4).forEach((lb) => {
      meta.push('<a class="qx-essay-meta-badge" href="' + essayPrefix + '/essays?label=' + encodeURIComponent(lb) + '"><span># ' + esc(lb) + "</span></a>");
    });
    var src = item.author || item.worksName
      ? '<div class="qx-essay-card-source"><span class="qx-essay-source-sep">——</span>' +
        (item.author ? '<span class="qx-essay-author-name">' + esc(item.author) + "</span>" : "") +
        (item.worksName ? '<span class="qx-essay-work-name">《' + esc(item.worksName) + "》</span>" : "") + "</div>"
      : "";
    return '<article class="qx-essay-card" data-qx-essay-id="' + item.id + '" style="--delay:' + (Number(item.id) % 8) + '">' +
      '<div class="qx-essay-card-content" data-qx-essay-open="' + item.id + '" role="button" tabindex="0">' + esc(item.content) + "</div>" +
      src +
      '<div class="qx-essay-card-meta">' + meta.join("") + "</div>" +
      '<div class="qx-essay-card-footer"><div class="qx-essay-footer-left"><span class="qx-essay-time">' + essayRelative(item.createdAt) + "</span></div>" +
      '<button type="button" class="qx-essay-stat qx-essay-like' + (item.liked ? " is-liked" : "") + '" data-qx-essay-like="' + item.id + '" aria-label="点赞" aria-pressed="' + (item.liked ? "true" : "false") + '">' +
      heartIcon +
      '<span data-qx-essay-like-count="">' + item.likeTimes + "</span></button></div></article>";
  };
  var renderEssayList = (rows, total, filterText) => {
    if (!essayRoot) return;
    essayRoot.setAttribute("data-qx-loaded", String(rows.length));
    var sp0 = new URLSearchParams(w.location.search);
    var gid = sp0.get("groupId") || "";
    Array.prototype.slice.call(essayRoot.querySelectorAll(".qx-essay-nav-item")).forEach((a) => {
      var href = a.getAttribute("href") || "";
      var on = !gid ? href === essayPrefix + "/essays" : href.indexOf("groupId=" + gid) !== -1;
      a.classList.toggle("active", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    var status = essayRoot.querySelector(".qx-essay-filter-status");
    if (filterText) {
      if (!status) {
        status = d.createElement("div");
        status.className = "qx-essay-filter-status";
        var navEl = essayRoot.querySelector(".qx-essay-nav");
        if (navEl && navEl.nextSibling) essayRoot.insertBefore(status, navEl.nextSibling);
        else essayRoot.appendChild(status);
      }
      status.innerHTML = '<span class="qx-essay-filter-label">筛选</span><span class="qx-essay-filter-tag">' + esc(filterText) + '</span><button type="button" class="qx-essay-clear-btn" data-qx-essay-clear="">清除</button>';
    } else if (status) status.remove();
    var waterfall = essayRoot.querySelector(".qx-essay-waterfall");
    var mobile = essayRoot.querySelector(".qx-essay-mobile-list");
    var area = essayRoot.querySelector("[data-qx-essay-load-area]");
    if (!rows.length) {
      if (waterfall) waterfall.remove();
      if (mobile) mobile.remove();
      if (area) area.remove();
      var empty = essayRoot.querySelector(".qx-essay-empty");
      if (!empty) {
        empty = d.createElement("div");
        empty.className = "qx-essay-empty";
        empty.textContent = "暂无随笔";
        essayRoot.appendChild(empty);
      }
      return;
    }
    var oldEmpty = essayRoot.querySelector(".qx-essay-empty");
    if (oldEmpty) oldEmpty.remove();
    if (!waterfall) {
      waterfall = d.createElement("div");
      waterfall.className = "qx-essay-waterfall";
      for (var ci = 0; ci < 3; ci++) {
        var col = d.createElement("div");
        col.className = "qx-essay-col";
        col.setAttribute("data-qx-essay-col", String(ci));
        waterfall.appendChild(col);
      }
      if (area) essayRoot.insertBefore(waterfall, area); else essayRoot.appendChild(waterfall);
    }
    if (!mobile) {
      mobile = d.createElement("div");
      mobile.className = "qx-essay-mobile-list";
      mobile.setAttribute("data-qx-essay-mobile-list", "");
      if (area) essayRoot.insertBefore(mobile, area); else essayRoot.appendChild(mobile);
    }
    var cols = Array.prototype.slice.call(waterfall.querySelectorAll("[data-qx-essay-col]"));
    cols.forEach((c) => { c.innerHTML = ""; });
    mobile.innerHTML = "";
    var heights = cols.map(() => 0);
    rows.forEach((item) => {
      var html = essayCardHtml(item);
      var min = 0;
      for (var i = 1; i < heights.length; i++) if (heights[i] < heights[min]) min = i;
      cols[min].insertAdjacentHTML("beforeend", html);
      heights[min] += Math.max(90, String(item.content || "").length * 0.28 + 75);
      mobile.insertAdjacentHTML("beforeend", html);
    });
    if (area) {
      area.innerHTML = rows.length >= total
        ? '<div class="qx-essay-no-more">' + essayLabels.noMore + "</div>"
        : '<button type="button" class="qx-essay-more-btn" data-qx-essay-load-more="">' + essayLabels.loadMore + "</button>";
    }
  };
  var applyEssayQuery = () => {
    if (!essayRoot) return;
    var q = new URLSearchParams(w.location.search);
    var gid = q.get("groupId");
    var aid = q.get("albumId");
    var lb = q.get("label");
    var au = q.get("author");
    if (!gid && !aid && !lb && !au) { d.documentElement.classList.remove("qx-essay-filter-pending"); return; }
    var reveal = () => { d.documentElement.classList.remove("qx-essay-filter-pending"); };
    var api = new URLSearchParams();
    if (gid) api.set("groupId", gid);
    if (aid) api.set("albumId", aid);
    if (lb) api.set("label", lb);
    if (au) api.set("author", au);
    api.set("pageNum", "1");
    api.set("pageSize", "20");
    fetch("/api/v1/essays?" + api.toString(), { headers: { Accept: "application/json" } })
      .then((r) => r.ok ? r.json() : null)
      .then((j) => {
        if (!j || !Array.isArray(j.rows)) return;
        var text = lb || au || "";
        if (!text && aid) {
          var ab = essayRoot.querySelector('a[href*="albumId=' + aid + '"]');
          text = ab ? ab.textContent.trim() : "专辑";
        }
        if (!text && gid) {
          var na = essayRoot.querySelector('.qx-essay-nav a[href*="groupId=' + gid + '"]');
          text = na ? na.textContent.trim() : "分类";
        }
        renderEssayList(j.rows, j.total || 0, text);
      })
      .catch(reveal)
      .then(reveal);
  };
  applyEssayQuery();

  on(d, "keydown", (e) => {
    if (e.key !== "Escape") return;
    if (albumModal && !albumModal.hidden) { albumModal.hidden = true; d.documentElement.classList.remove("qx-modal-open"); }
    closeEssayDrawer();
  });
  on(d, "click", (e) => {
    if (!(e.target instanceof Element)) return;
    var collapse = e.target.closest("[data-qx-essay-collapse]");
    if (collapse) {
      var cloud = collapse.parentElement ? collapse.parentElement.querySelector(".qx-essay-tag-cloud") : null;
      var chev = collapse.querySelector(".qx-essay-chevron");
      if (cloud) cloud.hidden = !cloud.hidden;
      if (chev) chev.classList.toggle("expanded", Boolean(cloud && !cloud.hidden));
      return;
    }
    if (e.target.closest("[data-qx-essay-view-albums]")) {
      if (albumModal) { albumModal.hidden = false; d.documentElement.classList.add("qx-modal-open"); }
      return;
    }
    var clear = e.target.closest("[data-qx-essay-clear]");
    if (clear) { w.location.href = essayPrefix + "/essays"; return; }
    var opener = e.target.closest("[data-qx-essay-open]");
    if (opener) { e.preventDefault(); openEssayDrawer(opener.getAttribute("data-qx-essay-open") || "0"); return; }
    var likeBtn = e.target.closest("[data-qx-essay-like]");
    if (likeBtn) {
      e.preventDefault();
      var eid = likeBtn.getAttribute("data-qx-essay-like");
      var cnt = likeBtn.querySelector("[data-qx-essay-like-count]");
      fetch("/api/v1/essays/like", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ essayId: Number(eid) })
      }).then((res) => {
        if (res.status === 401) { if (w.__qxOpenLogin) w.__qxOpenLogin(); return null; }
        return res.ok ? res.json() : null;
      }).then((j) => {
        if (!j) return;
        likeBtn.classList.toggle("is-liked", Boolean(j.liked));
        likeBtn.setAttribute("aria-pressed", String(Boolean(j.liked)));
        if (cnt) cnt.textContent = String(j.likeTimes);
        var cached = essayCache[eid];
        if (cached) { cached.liked = Boolean(j.liked); cached.likeTimes = j.likeTimes; }
        Array.prototype.slice.call(d.querySelectorAll('[data-qx-essay-like="' + eid + '"]')).forEach((b) => {
          if (b === likeBtn) return;
          b.classList.toggle("is-liked", Boolean(j.liked));
          var c = b.querySelector("[data-qx-essay-like-count]");
          if (c) c.textContent = String(j.likeTimes);
        });
      }).catch(() => {});
      return;
    }
    var more = e.target.closest("[data-qx-essay-load-more]");
    if (more) {
      e.preventDefault();
      var root = d.querySelector("[data-qx-essays-root]");
      if (!root) return;
      var q = new URLSearchParams(w.location.search);
      var curPage = Number(q.get("page") || "1") || 1;
      var nextPage = curPage + 1;
      q.set("page", String(nextPage));
      more.disabled = true;
      more.textContent = essayLabels.loading;
      fetch("/api/v1/essays?" + q.toString(), { headers: { Accept: "application/json" } })
        .then((r) => r.ok ? r.json() : null)
        .then((j) => {
          if (!j || !Array.isArray(j.rows) || j.rows.length === 0) {
            more.remove();
            var area = root.querySelector("[data-qx-essay-load-area]");
            if (area) area.innerHTML = '<div class="qx-essay-no-more">' + essayLabels.noMore + "</div>";
            return;
          }
          var cols = Array.prototype.slice.call(root.querySelectorAll("[data-qx-essay-col]"));
          var mob = root.querySelector("[data-qx-essay-mobile-list]");
          var heights = cols.map((c) => c.querySelectorAll(".qx-essay-card").length);
          j.rows.forEach((item) => {
            var html = essayCardHtml(item);
            var min = 0;
            for (var ci = 1; ci < heights.length; ci++) if (heights[ci] < heights[min]) min = ci;
            if (cols.length) {
              cols[min].insertAdjacentHTML("beforeend", html);
              heights[min] += Math.max(90, String(item.content || "").length * 0.28 + 75);
            }
            if (mob) mob.insertAdjacentHTML("beforeend", html);
          });
          var loaded = Number(root.getAttribute("data-qx-loaded") || "0") + j.rows.length;
          root.setAttribute("data-qx-loaded", String(loaded));
          more.disabled = false;
          more.textContent = essayLabels.loadMore;
          if (j.total != null && loaded >= j.total) {
            more.remove();
            var area = root.querySelector("[data-qx-essay-load-area]");
            if (area) area.innerHTML = '<div class="qx-essay-no-more">' + essayLabels.noMore + "</div>";
          }
        })
        .catch(() => { more.disabled = false; more.textContent = essayLabels.loadMore; });
      return;
    }
  });
})();`);
