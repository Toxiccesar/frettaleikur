/* TimeGuessr – Fréttaleikur (World Edition)
 * Guess the year of historical newspaper front pages across many countries.
 * Data: window.PAGES = { "Country": { flag, pages: [{y, img, url, t, lic}] } }
 */
(() => {
  "use strict";

  const ROUNDS = 5;
  const MAX_YEAR = 2026;
  const MAX_PTS = 1000;
  // Exact TimeGuessr Fréttaleikur scoring constants:
  const LENIENT_WINDOW = 5;
  const LENIENT_PENALTY = 40;
  const STEEP_PENALTY = 80;
  const CUTOFF_YEARS = 15;

  const LS = {
    sel: "flw.sel",
    opts: "flw.opts",
    hist: "flw.hist",
    daily: "flw.daily",
    lang: "flw.lang",
  };
  const DATA = window.PAGES || {};
  const COUNTRIES = Object.keys(DATA).sort((a, b) => a.localeCompare(b));

  const REGIONS = {
    nordics: ["Iceland", "Denmark", "Norway", "Sweden", "Finland"],
    europe: [
      "Iceland", "Denmark", "Norway", "Sweden", "Finland", "United Kingdom", "Ireland",
      "Germany", "Austria", "Switzerland", "Netherlands", "Belgium", "Luxembourg",
      "France", "Spain", "Portugal", "Italy", "Greece", "Poland", "Czechia", "Hungary",
      "Romania", "Bulgaria", "Serbia", "Croatia", "Slovenia", "Estonia", "Latvia",
      "Lithuania", "Ukraine", "Russia", "Turkey",
    ],
    americas: [
      "United States", "Canada", "Mexico", "Cuba", "Colombia", "Venezuela",
      "Peru", "Brazil", "Chile", "Argentina", "Uruguay",
    ],
    asia: [
      "Australia", "New Zealand", "China", "Taiwan", "Hong Kong", "Japan",
      "South Korea", "Philippines", "Indonesia", "Singapore", "Vietnam",
      "India", "Sri Lanka", "Iran", "Israel", "Egypt", "Morocco", "Algeria", "South Africa",
    ],
  };

  // ---------- i18n ----------
  const T = {
    en: {
      navHome: "Fréttaleikur",
      archive: "Archive",
      archiveBtn: "📚 Past daily games",
      archiveTitle: "Past daily games",
      archiveSub: (flags, count) => `Last 14 daily challenges for ${flags} (${count} countries selected)`,
      stats: "Stats",
      tagline: "Guess the year of the front page",
      worldEdition: "🌍 World Edition",
      pickCountries: "Choose your countries",
      all: "🌍 All",
      nordics: "❄️ Nordics",
      europe: "🏰 Europe",
      americas: "🌎 Americas",
      asia: "🏮 Asia & Oceania",
      clear: "Clear",
      surprise: "🎲 Surprise 3",
      search: "Search countries…",
      daily: "Daily challenge",
      dailySub: "Same 5 front pages today for everyone playing the same country mix",
      free: "Free play",
      freeSub: "Fresh 5 random front pages every round — play endlessly",
      coverMasthead: "Blur printed years (auto-detects & blurs dates until you guess)",
      mysteryCountry: "Mystery country mode (hide country flag until after guessing)",
      play: "Play Fréttaleikur",
      back: "← Back",
      points: "Points",
      loading: "Loading front page…",
      toggleStrip: "👁 Blur",
      ocrScanning: "Blurring years…",
      ocrFound: n => (n === 1 ? "1 year blurred" : `${n} years blurred`),
      ocrFallback: "Top dateline blurred",
      zoomHint: "Scroll / pinch to zoom · drag to pan · double-click to magnify",
      whatYear: "What year was this?",
      guess: "Guess",
      pts: "pts",
      yourGuess: "Your guess",
      correct: "Actual year",
      next: "Next round →",
      finish: "See final results →",
      howTo: "How scoring works",
      how1: "Inspect headlines, typography, photos, prices, and borders",
      how2: "Dial in the year with the slider, +/- buttons, or keyboard arrows",
      how3: "Exact year = 1000 pts · within 5 yrs = −40/yr · 6–15 yrs = −80/yr · >15 yrs = 0 pts",
      gameOver: "Game complete!",
      totalScore: "Total score",
      share: "Shareable result",
      shareSub: "Send your score to friends and family.",
      copy: "📋 Copy result",
      copied: "Copied to clipboard!",
      playAgain: "Play again (new pages)",
      changeCountries: "🌍 Change countries",
      pool: (n, c) => `${n.toLocaleString()} front pages across ${c} ${c === 1 ? "country" : "countries"}`,
      pickOne: "Select at least one country to play",
      mysteryLabel: "Mystery country",
      exact: "Bullseye! Exact year!",
      off: (d, dir) => `${d} ${d === 1 ? "year" : "years"} too ${dir}`,
      early: "early",
      late: "late",
      verdictPerfect: "Spot on!",
      verdictGreat: "Great guess!",
      verdictGood: "Pretty close",
      verdictMeh: "A bit off",
      verdictMiss: "Way off",
      alreadyDaily: "You already completed this daily challenge — replaying for fun (stats unchanged).",
      games: "Games played",
      avg: "Average score",
      best: "Best score",
      perfect: "Exact years",
      noStats: "No games completed yet — jump into a round!",
      recent: "Recent games",
      source: "View original scan",
      playedBadge: s => `✓ ${s} / 5000`,
      unplayedBadge: "Play →",
      todayLabel: "Today",
      credits:
        'Inspired by Fréttaleikur on <a href="https://www.morgunstund.net/" target="_blank" rel="noopener">morgunstund.net</a>. Built as TimeGuessr. Historical front pages from <a href="https://commons.wikimedia.org/" target="_blank" rel="noopener">Wikimedia Commons</a> &amp; <a href="https://archive.org/" target="_blank" rel="noopener">Internet Archive</a>. <br>Made by GþS',
      noData: "Dataset not loaded yet. Run python tools/build_data.py.",
    },
    is: {
      navHome: "Fréttaleikur",
      archive: "Eldri leikir",
      archiveBtn: "📚 Eldri leikir",
      archiveTitle: "Eldri leikir",
      archiveSub: (flags, count) => `Síðustu 14 dagar fyrir ${flags} (${count} ${count === 1 ? "land valið" : "lönd valin"})`,
      stats: "Tölfræði",
      tagline: "Giskaðu á ártalið",
      worldEdition: "🌍 Heimsútgáfa",
      pickCountries: "Veldu lönd",
      all: "🌍 Öll",
      nordics: "❄️ Norðurlönd",
      europe: "🏰 Evrópa",
      americas: "🌎 Ameríka",
      asia: "🏮 Asía og Eyjaálfa",
      clear: "Hreinsa",
      surprise: "🎲 3 af handahófi",
      search: "Leita að landi…",
      daily: "Leikur dagsins",
      dailySub: "Sömu 5 forsíðurnar í dag fyrir alla sem velja sömu lönd",
      free: "Frjáls leikur",
      freeSub: "5 nýjar forsíður af handahófi í hvert skipti",
      coverMasthead: "Þoka prentuð ártöl (finnur og þokar ártöl þar til þú giskar)",
      mysteryCountry: "Dularfullt land (fela fána lands þar til eftir gisk)",
      play: "Spila Fréttaleik",
      back: "← Til baka",
      points: "Stig",
      loading: "Hleð forsíðu…",
      toggleStrip: "👁 Þoka",
      ocrScanning: "Þoka ártöl…",
      ocrFound: n => (n === 1 ? "1 ártal þokað" : `${n} ártöl þokuð`),
      ocrFallback: "Efsta dagsetningarlína þokuð",
      zoomHint: "Skrunaðu til að þysja · dragðu til að færa · tvísmelltu til að stækka",
      whatYear: "Hvaða ár var þetta?",
      guess: "Giska",
      pts: "stig",
      yourGuess: "Þitt gisk",
      correct: "Rétt ár",
      next: "Næsta umferð →",
      finish: "Sjá niðurstöður →",
      howTo: "Leiðbeiningar",
      how1: "Skoðaðu fyrirsagnir, letur, myndir og verðlag á síðunni",
      how2: "Veldu ártalið með sleðanum, +/- hnöppum eða örvalyklum",
      how3: "Rétt ár = 1000 stig · innan 5 ára = −40/ár · 6–15 ár = −80/ár · >15 ár = 0 stig",
      gameOver: "Leik lokið!",
      totalScore: "Heildarstig",
      share: "Deilanleg niðurstaða",
      shareSub: "Sendu niðurstöðurnar þínar á vini og vandamenn.",
      copy: "📋 Afrita",
      copied: "Afritað á klippiborð!",
      playAgain: "Spila aftur (nýjar síður)",
      changeCountries: "🌍 Breyta löndum",
      pool: (n, c) => `${n.toLocaleString()} forsíður frá ${c} ${c === 1 ? "landi" : "löndum"}`,
      pickOne: "Veldu a.m.k. eitt land til að spila",
      mysteryLabel: "Óþekkt land",
      exact: "Hárrétt ártal!",
      off: (d, dir) => `${d} ${d === 1 ? "ári" : "árum"} of ${dir}`,
      early: "snemma",
      late: "seint",
      verdictPerfect: "Ágætt! Hárrétt!",
      verdictGreat: "Gott!",
      verdictGood: "Sæmilegt",
      verdictMeh: "Ábótavant",
      verdictMiss: "Fjarri lagi",
      alreadyDaily: "Þú hefur þegar klárað þennan leik dagsins — spilað aftur til gamans.",
      games: "Spilaðir leikir",
      avg: "Meðalstig",
      best: "Hæstu stig",
      perfect: "Hárrétt ár",
      noStats: "Engir leikir kláraðir enn — prófaðu leik!",
      recent: "Nýlegir leikir",
      source: "Skoða upprunalega síðu",
      playedBadge: s => `✓ ${s} / 5000`,
      unplayedBadge: "Spila →",
      todayLabel: "Í dag",
      credits:
        'Byggt á Fréttaleiknum á <a href="https://www.morgunstund.net/" target="_blank" rel="noopener">morgunstund.net</a>. Þróuð sem Tímagisk. Forsíður frá <a href="https://commons.wikimedia.org/" target="_blank" rel="noopener">Wikimedia Commons</a> og <a href="https://archive.org/" target="_blank" rel="noopener">Internet Archive</a>. <br>Gerð af GþS',
      noData: "Engin gögn fundust. Keyrðu python tools/build_data.py.",
    },
  };

  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  let lang = localStorage.getItem(LS.lang) || "en";
  const t = (k, ...a) => {
    const v = (T[lang] && T[lang][k]) ?? T.en[k];
    return typeof v === "function" ? v(...a) : v;
  };

  function dateKeyOffset(daysAgo = 0) {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }
  const todayKey = () => dateKeyOffset(0);

  function hashStr(s) {
    let h = 1779033703 ^ s.length;
    for (let i = 0; i < s.length; i++) {
      h = Math.imul(h ^ s.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    return h >>> 0;
  }
  function mulberry32(a) {
    return () => {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t2 = Math.imul(a ^ (a >>> 15), 1 | a);
      t2 = (t2 + Math.imul(t2 ^ (t2 >>> 7), 61 | t2)) ^ t2;
      return ((t2 ^ (t2 >>> 14)) >>> 0) / 4294967296;
    };
  }
  const load = (k, d) => {
    try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; }
  };
  const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));

  function toast(msg, ms = 2400) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove("show"), ms);
  }
  const flagOf = c => (DATA[c] && DATA[c].flag) || "🏳️";
  const flagImg = (c, size = 20) => {
    const f = flagOf(c);
    const cps = [...f].map(ch => ch.codePointAt(0));
    if (cps.length === 2 && cps[0] >= 0x1f1e6 && cps[0] <= 0x1f1ff) {
      const iso = cps.map(cp => String.fromCharCode(cp - 0x1f1e6 + 97)).join("");
      return `<img class="flag-svg" src="https://flagcdn.com/w40/${iso}.png" width="${size}" height="${Math.round(size * 0.75)}" alt="${iso.toUpperCase()}" loading="lazy" />`;
    }
    return `<span>${f}</span>`;
  };

  // ---------- Scoring (exact TimeGuessr Fréttaleikur formula) ----------
  function scoreFor(diff) {
    if (diff === 0) return MAX_PTS;
    if (diff > CUTOFF_YEARS) return 0;
    if (diff <= LENIENT_WINDOW) return Math.max(MAX_PTS - diff * LENIENT_PENALTY, 0);
    return Math.max(MAX_PTS - LENIENT_WINDOW * LENIENT_PENALTY - (diff - LENIENT_WINDOW) * STEEP_PENALTY, 0);
  }
  const squareForPoints = pts =>
    pts === 1000 ? "🟢" : pts >= 800 ? "🟡" : pts >= 500 ? "🟠" : pts >= 200 ? "🔴" : "⚫";
  const endTrophy = total =>
    total >= 4500 ? "🏆" : total >= 4000 ? "🌟" : total >= 3000 ? "👏" : total >= 2000 ? "👍" : "💪";

  function verdictForPoints(pts) {
    if (pts === 1000) return { icon: "🎯", title: t("verdictPerfect"), cls: "perfect" };
    if (pts >= 800) return { icon: "👍", title: t("verdictGreat"), cls: "great" };
    if (pts >= 500) return { icon: "🤨", title: t("verdictGood"), cls: "good" };
    if (pts >= 200) return { icon: "😵", title: t("verdictMeh"), cls: "bad" };
    return { icon: "💀", title: t("verdictMiss"), cls: "bad" };
  }

  // ---------- State ----------
  const savedOpts = load(LS.opts, {});
  const state = {
    selected: new Set(load(LS.sel, []).filter(c => DATA[c])),
    mode: savedOpts.mode || "daily",
    cover: savedOpts.cover ?? true,
    mystery: savedOpts.mystery ?? false,
    game: null,
  };
  if (!state.selected.size) {
    ["Iceland", "United Kingdom", "United States", "France", "Germany", "Japan"].forEach(
      c => DATA[c] && state.selected.add(c)
    );
    if (!state.selected.size) COUNTRIES.slice(0, 6).forEach(c => state.selected.add(c));
  }
  const persist = () => {
    save(LS.sel, [...state.selected]);
    save(LS.opts, { mode: state.mode, cover: state.cover, mystery: state.mystery });
  };

  function show(screen) {
    $$(".screen").forEach(s => s.classList.toggle("active", s.id === "screen-" + screen));
    $(".topnav").classList.toggle("hidden", screen === "game");
    window.scrollTo(0, 0);
    if (screen !== "game" && yearOverlayCanvas) yearOverlayCanvas.style.display = "none";
    if (screen === "stats") renderStats();
    if (screen === "archive") renderArchive();
  }

  function applyI18n() {
    document.documentElement.lang = lang;
    $$("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
    $$("[data-i18n-ph]").forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
    $$("[data-i18n-html]").forEach(el => { el.innerHTML = t(el.dataset.i18nHtml); });
    $("#lang-toggle").textContent = lang === "en" ? "IS" : "EN";
    updatePoolInfo();
    if (state.game) {
      $("#btn-next").textContent = state.game.round >= ROUNDS - 1 ? t("finish") : t("next");
      updateCountryHint();
    }
    if ($("#screen-archive").classList.contains("active")) renderArchive();
    if ($("#screen-stats").classList.contains("active")) renderStats();
  }

  // ---------- Country Picker ----------
  function renderCountries() {
    const q = $("#country-search").value.trim().toLowerCase();
    const grid = $("#country-grid");
    grid.innerHTML = "";
    COUNTRIES.filter(c => !q || c.toLowerCase().includes(q)).forEach(c => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "country" + (state.selected.has(c) ? " selected" : "");
      b.innerHTML = `<span class="flag">${flagImg(c, 22)}</span><span class="name"></span><span class="count">${DATA[c].pages.length}</span>`;
      b.querySelector(".name").textContent = c;
      b.title = `${c} (${DATA[c].pages.length} pages)`;
      b.onclick = () => {
        if (state.selected.has(c)) state.selected.delete(c);
        else state.selected.add(c);
        b.classList.toggle("selected");
        persist();
        updatePoolInfo();
      };
      grid.appendChild(b);
    });
    updatePoolInfo();
  }

  function updatePoolInfo() {
    const sel = [...state.selected];
    const n = sel.reduce((s, c) => s + DATA[c].pages.length, 0);
    const el = $("#pool-info");
    const strip = $("#selected-strip");
    if (!COUNTRIES.length) {
      el.textContent = t("noData");
      $("#btn-play").disabled = true;
      strip.textContent = "";
      return;
    }
    el.textContent = sel.length ? t("pool", n, sel.length) : t("pickOne");
    $("#btn-play").disabled = !sel.length;
    const selSlice = sel.slice(0, 14).map(c => flagImg(c, 20)).join(" ");
    strip.innerHTML = sel.length <= 14 ? selSlice : `${selSlice} <span class="muted small">+${sel.length - 14}</span>`;
  }

  function selectGroup(list) {
    state.selected.clear();
    list.forEach(c => DATA[c] && state.selected.add(c));
    persist();
    renderCountries();
  }

  // ---------- Game Setup ----------
  function pickPages(countries, rng, count) {
    const used = new Set();
    const out = [];
    const totalAvail = countries.reduce((s, c) => s + DATA[c].pages.length, 0);
    let guard = 0;
    while (out.length < Math.min(count, totalAvail) && guard++ < 6000) {
      const c = countries[Math.floor(rng() * countries.length)];
      const pages = DATA[c].pages;
      const i = Math.floor(rng() * pages.length);
      const key = c + "|" + pages[i].url;
      if (used.has(key)) continue;
      used.add(key);
      out.push({ ...pages[i], country: c });
    }
    return out;
  }

  function buildDecadeChips(lo, hi) {
    const wrap = $("#decade-chips");
    wrap.innerHTML = "";
    const startDec = Math.ceil(lo / 20) * 20;
    for (let y = startDec; y <= hi - 6; y += 20) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "decade-btn";
      b.textContent = `${y}s`;
      b.onclick = () => setYear(y + 5);
      wrap.appendChild(b);
    }
  }

  function startGame(forcedDateKey = null, forceMode = null) {
    const countries = [...state.selected].sort();
    if (!countries.length) return toast(t("pickOne"));
    const mode = forceMode || state.mode;
    const daily = mode === "daily";
    const dateStr = forcedDateKey || todayKey();
    const dkey = dateStr + "|" + countries.join(",");
    const seed = daily ? hashStr(dkey) : (Math.random() * 2 ** 32) >>> 0;
    const rng = mulberry32(seed);
    const candidates = pickPages(countries, rng, ROUNDS + 14);

    const minYear = Math.min(...countries.map(c => DATA[c].pages[0].y));
    const lo = Math.max(1800, Math.min(1900, Math.floor(minYear / 10) * 10));
    const alreadyPlayed = daily && load(LS.daily, {})[dkey] !== undefined;

    state.game = {
      countries,
      daily,
      dateStr,
      dkey,
      candidates,
      next: 0,
      rounds: [],
      round: 0,
      score: 0,
      lo,
      hi: MAX_YEAR,
      current: null,
      guessed: false,
      counts: !alreadyPlayed,
    };
    if (alreadyPlayed) toast(t("alreadyDaily"), 3500);

    $("#round-total").textContent = Math.min(ROUNDS, candidates.length);
    $("#score-now").textContent = "0";
    const badge = $("#game-date-badge");
    if (daily) {
      badge.textContent = `📅 ${dateStr}`;
      badge.classList.remove("hidden");
    } else {
      badge.classList.add("hidden");
    }

    const sl = $("#year-slider");
    sl.min = lo;
    sl.max = MAX_YEAR;
    $("#yr-min").textContent = lo;
    $("#yr-mid").textContent = Math.round((lo + MAX_YEAR) / 2);
    $("#yr-max").textContent = MAX_YEAR;
    buildDecadeChips(lo, MAX_YEAR);

    show("game");
    loadRound();
  }

  function takeCandidate() {
    const g = state.game;
    return g.next < g.candidates.length ? g.candidates[g.next++] : null;
  }

  function updateCountryHint() {
    const g = state.game;
    if (!g || !g.current) return;
    if (state.mystery && !g.guessed) {
      $("#hint-flag").textContent = "🌐";
      $("#hint-country").textContent = t("mysteryLabel");
    } else {
      $("#hint-flag").innerHTML = flagImg(g.current.country, 22);
      $("#hint-country").textContent = g.current.country;
    }
  }

  function loadRound() {
    const g = state.game;
    g.current = takeCandidate();
    g.guessed = false;
    if (!g.current) return endGame();

    $("#round-num").textContent = g.round + 1;
    $("#reveal").classList.add("hidden");
    $("#guess-controls").classList.remove("hidden");
    $("#btn-guess").disabled = true;
    updateCountryHint();

    // Reset year blur overlays for new round
    resetYearOverlay();

    const mid = Math.round((g.lo + g.hi) / 2);
    setYear(mid);
    $("#masthead-cover").classList.toggle("off", !state.cover);
    $("#year-blurs").classList.toggle("off", !state.cover);
    showImage(g.current.img);
  }

  // ---------- Image Viewer (Zoom & Pan) ----------
  const view = { s: 1, x: 0, y: 0, base: 1, w: 0, h: 0 };
  const img = $("#page-img");
  const viewer = $("#viewer");
  const inner = $("#viewer-inner");

  function showImage(src, tryCors = true) {
    $("#img-loading").style.display = "flex";
    img.style.visibility = "hidden";
    let settled = false;
    const failTimer = setTimeout(() => {
      if (!settled) swapBrokenImage();
    }, 12000);

    function swapBrokenImage() {
      settled = true;
      clearTimeout(failTimer);
      const c = takeCandidate();
      if (!c) return endGame();
      state.game.current = c;
      updateCountryHint();
      resetYearOverlay();
      $("#masthead-cover").classList.toggle("off", !state.cover);
      showImage(c.img, true);
    }

    img.onload = () => {
      if (settled) return;
      settled = true;
      clearTimeout(failTimer);
      view.w = img.naturalWidth || 900;
      view.h = img.naturalHeight || 1300;
      img.style.width = view.w + "px";
      inner.style.width = view.w + "px";
      inner.style.height = view.h + "px";
      fitImage();
      img.style.visibility = "visible";
      $("#img-loading").style.display = "none";
      $("#btn-guess").disabled = false;
      preloadNext();
      if (state.cover && state.game && !state.game.guessed) {
        runOcrAndBlurYears(tryCors);
      }
    };
    img.onerror = () => {
      if (settled) return;
      if (tryCors) {
        // Retry without CORS in case host omits Access-Control-Allow-Origin
        settled = true;
        clearTimeout(failTimer);
        img.removeAttribute("crossOrigin");
        showImage(src, false);
        return;
      }
      swapBrokenImage();
    };
    if (tryCors) img.crossOrigin = "anonymous";
    else img.removeAttribute("crossOrigin");
    img.src = src;
  }

  function preloadNext() {
    const g = state.game;
    const n = g && g.candidates[g.next];
    if (n) {
      const p = new Image();
      p.crossOrigin = "anonymous";
      p.src = n.img;
    }
  }

  function fitImage() {
    const vw = viewer.clientWidth || 600;
    const vh = viewer.clientHeight || 600;
    view.base = Math.min(vw / view.w, vh / view.h);
    view.s = view.base;
    view.x = (vw - view.w * view.s) / 2;
    view.y = Math.max(0, (vh - view.h * view.s) / 2);
    applyView();
  }

  function applyView() {
    const vw = viewer.clientWidth;
    const vh = viewer.clientHeight;
    const sw = view.w * view.s;
    const sh = view.h * view.s;
    view.x = sw <= vw ? (vw - sw) / 2 : clamp(view.x, vw - sw - 20, 20);
    view.y = sh <= vh ? (vh - sh) / 2 : clamp(view.y, vh - sh - 20, 20);
    inner.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.s})`;
  }

  function zoomAt(factor, cx, cy) {
    const ns = clamp(view.s * factor, view.base * 0.9, view.base * 10);
    const f = ns / view.s;
    view.x = cx - (cx - view.x) * f;
    view.y = cy - (cy - view.y) * f;
    view.s = ns;
    applyView();
  }

  viewer.addEventListener("wheel", e => {
    e.preventDefault();
    const r = viewer.getBoundingClientRect();
    zoomAt(e.deltaY < 0 ? 1.18 : 1 / 1.18, e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });

  const pointers = new Map();
  let pinchDist = 0;
  let lastTap = 0;
  viewer.addEventListener("pointerdown", e => {
    viewer.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    viewer.classList.add("dragging");
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
    }
    const now = Date.now();
    if (pointers.size === 1 && now - lastTap < 280) {
      const r = viewer.getBoundingClientRect();
      if (view.s > view.base * 1.15) fitImage();
      else zoomAt(2.6, e.clientX - r.left, e.clientY - r.top);
    }
    lastTap = now;
  });
  viewer.addEventListener("pointermove", e => {
    if (!pointers.has(e.pointerId)) return;
    const prev = pointers.get(e.pointerId);
    const cur = { x: e.clientX, y: e.clientY };
    pointers.set(e.pointerId, cur);
    if (pointers.size === 1) {
      view.x += cur.x - prev.x;
      view.y += cur.y - prev.y;
      applyView();
    } else if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      const r = viewer.getBoundingClientRect();
      if (pinchDist) zoomAt(d / pinchDist, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
      pinchDist = d;
    }
  });
  const endPointer = e => {
    pointers.delete(e.pointerId);
    if (!pointers.size) viewer.classList.remove("dragging");
    pinchDist = 0;
  };
  viewer.addEventListener("pointerup", endPointer);
  viewer.addEventListener("pointercancel", endPointer);

  const centerZoom = f => zoomAt(f, viewer.clientWidth / 2, viewer.clientHeight / 2);
  $("#zoom-in").onclick = () => centerZoom(1.45);
  $("#zoom-out").onclick = () => centerZoom(1 / 1.45);
  $("#zoom-reset").onclick = fitImage;
  $("#btn-peek-top").onclick = () => {
    const cover = $("#masthead-cover");
    const blurs = $("#year-blurs");
    const anyOn = !cover.classList.contains("off") || (!blurs.classList.contains("off") && blurs.childElementCount > 0);
    if (anyOn) {
      cover.classList.add("off");
      blurs.classList.add("off");
    } else {
      if (blurs.childElementCount > 0) {
        blurs.classList.remove("off");
        if (lastOcrUsedFallback) cover.classList.remove("off");
      } else {
        cover.classList.remove("off");
      }
    }
  };
  window.addEventListener("resize", () => {
    if (view.w && $("#screen-game").classList.contains("active")) fitImage();
  });

  // ---------- Smart Year Blurring (Tesseract.js OCR + frosted fallback) ----------
  let ocrWorkerPromise = null;
  let ocrRunId = 0;
  let lastOcrUsedFallback = true;

  function setOcrStatus(text) {
    const el = $("#ocr-status");
    if (el) el.textContent = text || "";
  }

  function resetYearOverlay() {
    ocrRunId++;
    lastOcrUsedFallback = true;
    const blurs = $("#year-blurs");
    if (blurs) {
      blurs.innerHTML = "";
      blurs.classList.remove("off");
    }
    setOcrStatus("");
  }

  function getOcrWorker() {
    if (ocrWorkerPromise) return ocrWorkerPromise;
    if (typeof Tesseract === "undefined") return Promise.resolve(null);
    ocrWorkerPromise = Tesseract.createWorker("eng", 1).catch(err => {
      console.warn("[OCR] Worker init failed:", err);
      ocrWorkerPromise = null;
      return null;
    });
    return ocrWorkerPromise;
  }

  function looksLikeYearToken(raw, targetYear) {
    if (!raw) return false;
    const clean = raw.replace(/[.,;:()\[\]{}<>"'’`«»—–\-\/\\|]+/g, " ").trim();
    if (!clean) return false;
    // Direct 4-digit year match (1750–2029)
    if (/(?:^|\D)(1[789]\d{2}|20[0-2]\d)(?:\D|$)/.test(clean)) return true;
    // Normalize common OCR digit confusions only if token already has >= 2 real digits
    const digitCount = (clean.match(/\d/g) || []).length;
    if (digitCount >= 2 && clean.length <= 8) {
      const norm = clean
        .replace(/[OoQD]/g, "0")
        .replace(/[Il|!]/g, "1")
        .replace(/[Zz]/g, "2")
        .replace(/[Ss]/g, "5")
        .replace(/[G]/g, "6")
        .replace(/[B]/g, "8");
      if (/(?:^|\D)(1[789]\d{2}|20[0-2]\d)(?:\D|$)/.test(norm)) return true;
      if (targetYear && norm.includes(targetYear)) return true;
    }
    return false;
  }

  function extractWordsFromOcr(data) {
    const words = [];
    if (Array.isArray(data?.words) && data.words.length) {
      return data.words;
    }
    const blocks = data?.blocks || [];
    for (const block of blocks) {
      for (const par of block.paragraphs || []) {
        for (const line of par.lines || []) {
          for (const w of line.words || []) words.push(w);
        }
      }
    }
    return words;
  }

  function collectYearBoxes(data, scale, offsetY, targetYear) {
    const boxes = [];
    const words = extractWordsFromOcr(data);
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      const text = (w.text || "").trim();
      if (!w.bbox) continue;
      if (looksLikeYearToken(text, targetYear)) {
        boxes.push({
          x0: w.bbox.x0 / scale,
          y0: w.bbox.y0 / scale + offsetY,
          x1: w.bbox.x1 / scale,
          y1: w.bbox.y1 / scale + offsetY,
        });
        continue;
      }
      // Catch split years like "19" + "58" on the same baseline
      if (i + 1 < words.length && words[i + 1].bbox) {
        const w2 = words[i + 1];
        const sameLine = Math.abs(w.bbox.y0 - w2.bbox.y0) < Math.max(12, (w.bbox.y1 - w.bbox.y0) * 0.8);
        const closeX = w2.bbox.x0 - w.bbox.x1 < Math.max(24, (w.bbox.y1 - w.bbox.y0) * 1.5) && w2.bbox.x0 >= w.bbox.x0;
        if (sameLine && closeX && looksLikeYearToken(text + (w2.text || "").trim(), targetYear)) {
          boxes.push({
            x0: Math.min(w.bbox.x0, w2.bbox.x0) / scale,
            y0: Math.min(w.bbox.y0, w2.bbox.y0) / scale + offsetY,
            x1: Math.max(w.bbox.x1, w2.bbox.x1) / scale,
            y1: Math.max(w.bbox.y1, w2.bbox.y1) / scale + offsetY,
          });
        }
      }
    }
    return boxes;
  }

  function mergeBoxes(boxes) {
    const out = [];
    for (const b of boxes) {
      const bw = b.x1 - b.x0;
      const bh = b.y1 - b.y0;
      // Ignore absurdly huge false boxes (>40% of page width or >12% of page height)
      if (bw <= 0 || bh <= 0 || bw > view.w * 0.4 || bh > view.h * 0.12) continue;
      const padX = Math.max(bw * 0.22, view.w * 0.012);
      const padY = Math.max(bh * 0.28, view.h * 0.007);
      const nb = {
        x0: Math.max(0, b.x0 - padX),
        y0: Math.max(0, b.y0 - padY),
        x1: Math.min(view.w, b.x1 + padX),
        y1: Math.min(view.h, b.y1 + padY),
      };
      let merged = false;
      for (const e of out) {
        if (nb.x0 <= e.x1 && nb.x1 >= e.x0 && nb.y0 <= e.y1 && nb.y1 >= e.y0) {
          e.x0 = Math.min(e.x0, nb.x0);
          e.y0 = Math.min(e.y0, nb.y0);
          e.x1 = Math.max(e.x1, nb.x1);
          e.y1 = Math.max(e.y1, nb.y1);
          merged = true;
          break;
        }
      }
      if (!merged) out.push(nb);
    }
    return out;
  }

  function renderYearBlurBoxes(boxes) {
    const container = $("#year-blurs");
    if (!container || !view.w || !view.h) return;
    container.innerHTML = "";
    for (const b of boxes) {
      const el = document.createElement("div");
      el.className = "year-blur-box";
      el.style.left = `${(b.x0 / view.w) * 100}%`;
      el.style.top = `${(b.y0 / view.h) * 100}%`;
      el.style.width = `${((b.x1 - b.x0) / view.w) * 100}%`;
      el.style.height = `${((b.y1 - b.y0) / view.h) * 100}%`;
      container.appendChild(el);
    }
  }

  function makeOcrCanvas(sx, sy, sw, sh, maxW) {
    const scale = Math.min(1.5, maxW / sw);
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(sw * scale));
    c.height = Math.max(1, Math.round(sh * scale));
    const ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.filter = "grayscale(1) contrast(1.35)";
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
    // Quick CORS readability check
    ctx.getImageData(0, 0, 1, 1);
    return { canvas: c, scale };
  }

  async function runOcrAndBlurYears(corsEnabled) {
    const myRun = ++ocrRunId;
    const g = state.game;
    if (!g || !g.current || !view.w || !view.h) return;

    if (!corsEnabled) {
      lastOcrUsedFallback = true;
      setOcrStatus(t("ocrFallback"));
      return;
    }

    setOcrStatus(t("ocrScanning"));
    const worker = await getOcrWorker();
    if (!worker || myRun !== ocrRunId || !state.game || state.game.guessed) {
      if (myRun === ocrRunId) setOcrStatus(t("ocrFallback"));
      return;
    }

    const targetYear = String(g.current.y);
    const allBoxes = [];

    try {
      // Pass 1: High-res scan of top 32% (masthead & dateline where most years appear)
      const topH = Math.round(view.h * 0.32);
      const topCrop = makeOcrCanvas(0, 0, view.w, topH, 1500);
      const res1 = await worker.recognize(topCrop.canvas);
      if (myRun !== ocrRunId || !state.game || state.game.guessed) return;
      allBoxes.push(...collectYearBoxes(res1.data, topCrop.scale, 0, targetYear));

      // Apply top-band hits right away so masthead can unblur fast if we caught the date
      const earlyMerged = mergeBoxes(allBoxes);
      const hasTopHit = earlyMerged.some(b => b.y0 < view.h * 0.28);
      if (earlyMerged.length > 0) {
        renderYearBlurBoxes(earlyMerged);
        if (hasTopHit) {
          lastOcrUsedFallback = false;
          $("#masthead-cover").classList.add("off");
        }
      }

      // Pass 2: Full-page scan to catch years in headlines, captions, or footers
      const fullCrop = makeOcrCanvas(0, 0, view.w, view.h, 1100);
      const res2 = await worker.recognize(fullCrop.canvas);
      if (myRun !== ocrRunId || !state.game || state.game.guessed) return;
      allBoxes.push(...collectYearBoxes(res2.data, fullCrop.scale, 0, targetYear));

      const finalBoxes = mergeBoxes(allBoxes);
      renderYearBlurBoxes(finalBoxes);
      const foundTop = finalBoxes.some(b => b.y0 < view.h * 0.28);

      if (foundTop) {
        lastOcrUsedFallback = false;
        $("#masthead-cover").classList.add("off");
        setOcrStatus(t("ocrFound", finalBoxes.length));
      } else {
        // Keep frosted top dateline blur as safety net (e.g. non-Latin script / ornate font)
        lastOcrUsedFallback = true;
        $("#masthead-cover").classList.remove("off");
        setOcrStatus(finalBoxes.length ? t("ocrFound", finalBoxes.length) : t("ocrFallback"));
      }
    } catch (err) {
      console.warn("[OCR] Fallback to top dateline blur:", err);
      if (myRun === ocrRunId) {
        lastOcrUsedFallback = true;
        $("#masthead-cover").classList.remove("off");
        setOcrStatus(t("ocrFallback"));
      }
    }
  }

  // ---------- Guessing ----------
  function setYear(y) {
    const g = state.game;
    if (!g) return;
    y = clamp(Math.round(+y || 0), g.lo, g.hi);
    $("#year-slider").value = y;
    $("#year-input").value = y;
  }
  $("#year-slider").addEventListener("input", e => setYear(e.target.value));
  $("#year-input").addEventListener("change", e => setYear(e.target.value));
  $("#year-input").addEventListener("keydown", e => {
    if (e.key === "Enter") {
      setYear(e.target.value);
      doGuess();
    }
  });
  $("#yr-minus").onclick = () => setYear(+$("#year-input").value - 1);
  $("#yr-plus").onclick = () => setYear(+$("#year-input").value + 1);

  function doGuess() {
    const g = state.game;
    if (!g || g.guessed || $("#btn-guess").disabled) return;
    g.guessed = true;
    const guess = clamp(Math.round(+$("#year-input").value || g.lo), g.lo, g.hi);
    const actual = g.current.y;
    const diff = Math.abs(guess - actual);
    const signedDiff = guess - actual;
    const pts = scoreFor(diff);
    g.score += pts;
    g.rounds.push({
      guess,
      actual,
      diff,
      signedDiff,
      pts,
      country: g.current.country,
      t: g.current.t,
      url: g.current.url,
      lic: g.current.lic,
    });

    $("#score-now").textContent = g.score;
    updateCountryHint();
    $("#guess-controls").classList.add("hidden");
    $("#reveal").classList.remove("hidden");

    const v = verdictForPoints(pts);
    const banner = $("#reveal-banner");
    banner.className = `reveal-banner ${v.cls}`;
    $("#reveal-emoji").textContent = v.icon;
    $("#reveal-verdict").textContent = v.title;
    $("#reveal-points").textContent = pts;
    $("#reveal-guess").textContent = guess;
    $("#reveal-year").textContent = actual;
    $("#reveal-off").textContent =
      diff === 0 ? t("exact") : t("off", diff, signedDiff < 0 ? t("early") : t("late"));

    $("#reveal-paper").textContent = `${flagOf(g.current.country)} ${g.current.t}`;
    const src = $("#reveal-source");
    src.href = g.current.url;
    src.textContent = `${t("source")}${g.current.lic ? " · " + g.current.lic : ""} ↗`;

    ocrRunId++;
    $("#masthead-cover").classList.add("off");
    $("#year-blurs").classList.add("off");
    setOcrStatus("");
    $("#btn-next").textContent = g.round >= ROUNDS - 1 ? t("finish") : t("next");
    $("#btn-next").focus();
  }

  $("#btn-guess").onclick = doGuess;
  $("#btn-next").onclick = () => {
    const g = state.game;
    g.round++;
    if (g.round >= ROUNDS) endGame();
    else loadRound();
  };

  document.addEventListener("keydown", e => {
    if (!$("#screen-game").classList.contains("active")) return;
    if (e.target.tagName === "INPUT" && e.target.type === "number") return;
    const g = state.game;
    if (!g) return;
    if (!g.guessed) {
      if (e.key === "ArrowLeft") setYear(+$("#year-input").value - 1);
      else if (e.key === "ArrowRight") setYear(+$("#year-input").value + 1);
      else if (e.key === "Enter") doGuess();
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      $("#btn-next").click();
    }
  });

  // ---------- End Screen ----------
  function endGame() {
    const g = state.game;
    const max = g.rounds.length * MAX_PTS;
    $("#end-emoji").textContent = endTrophy(g.score);
    $("#end-total").textContent = g.score;
    $("#end-total").nextElementSibling.textContent = " / " + max;

    const bd = $("#end-breakdown");
    bd.innerHTML = "";
    g.rounds.forEach(r => {
      const row = document.createElement("a");
      row.className = "bd-row";
      row.href = r.url;
      row.target = "_blank";
      row.rel = "noopener";
      const diffTxt = r.diff === 0 ? "✓" : `${r.signedDiff > 0 ? "+" : ""}${r.signedDiff}`;
      row.innerHTML = `
        <span class="flag">${flagImg(r.country, 20)}</span>
        <span class="bd-title"></span>
        <span>${squareForPoints(r.pts)} ${r.guess} → <b>${r.actual}</b> <small class="muted">(${diffTxt})</small></span>
        <span class="bd-pts ${r.pts === 0 ? "zero" : ""}">${r.pts}</span>`;
      row.querySelector(".bd-title").textContent = `${r.country} · ${r.t}`;
      bd.appendChild(row);
    });

    const flags = [...new Set(g.countries.map(flagOf))];
    const flagStr = flags.length > 8 ? flags.slice(0, 8).join("") + `+${flags.length - 8}` : flags.join("");
    const squares = g.rounds.map(r => squareForPoints(r.pts)).join("");
    const shareLines = [
      `${endTrophy(g.score)} ${lang === "is" ? "Tímagisk" : "TimeGuessr"} - Fréttaleikur ${flagStr}`,
      g.daily ? `📅 ${g.dateStr}` : "♾️ Free play",
      "",
      squares,
      `📊 ${g.score}/${max} ${lang === "is" ? "stig" : "pts"}`,
    ];
    if (location.protocol.startsWith("http")) shareLines.push(location.origin + location.pathname);
    $("#share-text").textContent = shareLines.join("\n");

    if (g.counts && g.rounds.length) {
      const hist = load(LS.hist, []);
      hist.push({
        d: g.dateStr,
        s: g.score,
        m: max,
        c: g.countries,
        mode: g.daily ? "daily" : "free",
        b: g.rounds.filter(r => r.diff === 0).length,
      });
      save(LS.hist, hist.slice(-250));
      if (g.daily) {
        const dl = load(LS.daily, {});
        dl[g.dkey] = g.score;
        save(LS.daily, dl);
      }
    }
    show("end");
  }

  $("#btn-copy").onclick = async () => {
    const text = $("#share-text").textContent;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    toast(t("copied"));
  };
  $("#btn-again").onclick = () => startGame(null, "free");
  $("#btn-home").onclick = () => show("home");
  $("#btn-quit").onclick = () => show("home");

  // ---------- Archive (Past 14 daily games) ----------
  function renderArchive() {
    const countries = [...state.selected].sort();
    const list = $("#archive-list");
    list.innerHTML = "";
    if (!countries.length) {
      $("#archive-sub").textContent = t("pickOne");
      return;
    }
    const flags = countries.slice(0, 8).map(flagOf).join(" ") + (countries.length > 8 ? ` +${countries.length - 8}` : "");
    $("#archive-sub").textContent = t("archiveSub", flags, countries.length);
    const dl = load(LS.daily, {});
    for (let i = 0; i < 14; i++) {
      const dStr = dateKeyOffset(i);
      const dkey = dStr + "|" + countries.join(",");
      const doneScore = dl[dkey];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "arch-item" + (doneScore !== undefined ? " done" : "");
      btn.innerHTML = `
        <span class="arch-date">📅 ${dStr}${i === 0 ? ` · ${t("todayLabel")}` : ""}</span>
        <span class="arch-meta">${doneScore !== undefined ? t("playedBadge", doneScore) : t("unplayedBadge")}</span>`;
      btn.onclick = () => startGame(dStr, "daily");
      list.appendChild(btn);
    }
  }

  // ---------- Stats ----------
  function renderStats() {
    const hist = load(LS.hist, []);
    const body = $("#stats-body");
    if (!hist.length) {
      body.innerHTML = `<p class="muted">${t("noStats")}</p>`;
      return;
    }
    const norm = h => Math.round((h.s / h.m) * 5000);
    const avg = Math.round(hist.reduce((s, h) => s + norm(h), 0) / hist.length);
    const best = Math.max(...hist.map(norm));
    const bulls = hist.reduce((s, h) => s + (h.b || 0), 0);
    const buckets = [0, 0, 0, 0, 0];
    hist.forEach(h => buckets[Math.min(4, Math.floor(norm(h) / 1000))]++);
    const maxB = Math.max(...buckets, 1);
    body.innerHTML = `
      <div class="stat-grid">
        <div class="stat"><b>${hist.length}</b>${t("games")}</div>
        <div class="stat"><b>${avg}</b>${t("avg")}</div>
        <div class="stat"><b>${best}</b>${t("best")}</div>
        <div class="stat"><b>${bulls}</b>${t("perfect")} 🎯</div>
      </div>
      <div class="hist">
        ${buckets
          .map(
            (n, i) => `
          <div class="hist-row">
            <span>${i * 1000}–${i === 4 ? 5000 : i * 1000 + 999}</span>
            <div class="hist-bar" style="width:${(n / maxB) * 100}%"></div>
            <span>${n}</span>
          </div>`
          )
          .join("")}
      </div>
      <h3 style="font-family:var(--font-title);color:var(--blue)">${t("recent")}</h3>
      <div class="breakdown">
        ${hist
          .slice(-8)
          .reverse()
          .map(
            h => `
          <div class="bd-row">
            <span>${h.mode === "daily" ? "📅" : "♾️"}</span>
            <span class="bd-title">${h.c.slice(0, 10).map(flagOf).join(" ")}${h.c.length > 10 ? ` +${h.c.length - 10}` : ""}</span>
            <span class="muted small">${h.d}</span>
            <span class="bd-pts">${h.s}/${h.m}</span>
          </div>`
          )
          .join("")}
      </div>`;
  }

  // ---------- Wire Home Controls ----------
  $("#country-search").addEventListener("input", renderCountries);
  $("#btn-all").onclick = () => selectGroup(COUNTRIES);
  $("#btn-nordic").onclick = () => selectGroup(REGIONS.nordics);
  $("#btn-europe").onclick = () => selectGroup(REGIONS.europe);
  $("#btn-americas").onclick = () => selectGroup(REGIONS.americas);
  $("#btn-asia").onclick = () => selectGroup(REGIONS.asia);
  $("#btn-none").onclick = () => selectGroup([]);
  $("#btn-random3").onclick = () => {
    const pool = COUNTRIES.filter(c => DATA[c].pages.length >= 10);
    const chosen = new Set();
    while (chosen.size < Math.min(3, pool.length)) {
      chosen.add(pool[Math.floor(Math.random() * pool.length)]);
    }
    selectGroup([...chosen]);
  };

  $$(".mode").forEach(b => {
    b.classList.toggle("active", b.dataset.mode === state.mode);
    b.onclick = () => {
      state.mode = b.dataset.mode;
      $$(".mode").forEach(x => x.classList.toggle("active", x === b));
      persist();
    };
  });
  $("#opt-cover").checked = state.cover;
  $("#opt-cover").onchange = e => { state.cover = e.target.checked; persist(); };
  $("#opt-mystery").checked = state.mystery;
  $("#opt-mystery").onchange = e => { state.mystery = e.target.checked; persist(); };

  $("#btn-play").onclick = () => startGame();
  $$("[data-go]").forEach(b => (b.onclick = () => show(b.dataset.go)));
  $("#lang-toggle").onclick = () => {
    lang = lang === "en" ? "is" : "en";
    localStorage.setItem(LS.lang, lang);
    applyI18n();
  };

  renderCountries();
  applyI18n();
})();
