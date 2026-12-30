/* FLC & Associates LLP: Law GAT Preparation Resources.
   Runs the quiz page and the "continue" panel on the front page.
   Progress is kept in the reader's own browser only; nothing is sent anywhere. */
(function () {
  "use strict";
  var d = document, KEY = "flcgat1";

  /* ---------- progress kept on this device ---------- */
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* private browsing */ } }
  var mem = load(); mem.miss = mem.miss || {}; mem.best = mem.best || {};

  function el(tag, cls, text) { var n = d.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function btn(text, cls, fn) { var b = el("button", cls || "btn", text); b.type = "button"; b.addEventListener("click", fn); return b; }

  /* ---------- front page ---------- */
  var resume = d.getElementById("gat-resume");
  if (resume) {
    if (mem.last && mem.last.ids && mem.last.ids.length) {
      var done = Object.keys(mem.last.ans || {}).length;
      resume.querySelector("[data-text]").textContent = "Unfinished: " + mem.last.title + ", " + done + " of " + mem.last.ids.length + " answered";
      resume.hidden = false;
    }
    var nm = Object.keys(mem.miss).length, ml = d.getElementById("gat-mistakes");
    if (ml && nm) { ml.hidden = false; ml.querySelector("small").textContent = nm + (nm === 1 ? " question" : " questions"); }
    var marks = d.querySelectorAll("[data-set]");
    for (var i = 0; i < marks.length; i++) {
      var b = mem.best[marks[i].getAttribute("data-set")];
      if (b) { var s = marks[i].querySelector("small"); s.innerHTML = "<b>Best " + Math.round(b * 100) + "%</b> · " + s.textContent.replace(" questions", ""); }
    }
    var form = d.getElementById("gat-form");
    if (form) form.addEventListener("submit", function (e) {
      if (!form.querySelector('input[name="sub"]:checked')) {
        e.preventDefault(); d.getElementById("gat-form-status").textContent = "Choose at least one subject.";
      }
    });
    return;
  }

  /* ---------- quiz page ---------- */
  var root = d.getElementById("gq"); if (!root) return;
  var NAME = { cases: "Leading Constitutional Cases", "const": "Constitution of Pakistan", intl: "International Law", engjur: "English Jurisprudence", islamic: "Islamic Jurisprudence", cpc: "Civil Procedure Code", ppc: "Pakistan Penal Code", crpc: "Criminal Procedure Code", qso: "Qanun-e-Shahadat Order", ethics: "Professional Ethics" };
  var WEIGHT = { cases: 5, "const": 10, intl: 5, engjur: 5, islamic: 5, cpc: 20, ppc: 10, crpc: 10, qso: 20, ethics: 10 };
  var PAPER = { "2025-08": "3 August 2025", "2025-05": "25 May 2025", "2025-02": "23 February 2025", "2024-12": "15 December 2024", "2024-06": "30 June 2024", "2024-03": "31 March 2024", "2024-01": "7 January 2024", "2023-06": "25 June 2023", "2023-02": "19 February 2023", "2022-10": "23 October 2022" };
  var LATER = { "2025-10": "19 October 2025", "2025-12": "21 December 2025", "2026-04": "5 April 2026", "2026-08": "9 August 2026", "2026-10": "18 October 2026" };
  var L = ["A", "B", "C", "D", "E"], B, S, tick;
  var P = new URLSearchParams(location.search);

  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function clock(s) { s = Math.max(0, s); var h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60; return (h ? h + ":" + (m < 10 ? "0" : "") : "") + m + ":" + (x < 10 ? "0" : "") + x; }

  function describe() {
    var set = P.get("set") || "", k, ids, r = { key: set };
    if (NAME[set]) { r.title = NAME[set]; r.ids = B.sub[set]; r.sub = "Subject questions, past-paper questions and new questions on this subject."; }
    else if (set.indexOf("paper-") === 0 && PAPER[k = set.slice(6)]) { r.title = "Past paper, " + PAPER[k]; r.ids = B.papers[k]; r.whole = true; r.sub = "The questions recovered from this sitting. Answers have been checked, and corrected where they were wrong or the law has changed."; }
    else if (set.indexOf("later-") === 0 && LATER[k = set.slice(6)]) { r.title = "Practice set, " + LATER[k]; r.ids = B.later[k]; r.whole = true; r.sub = "Practice questions on the provisions reported as tested in this sitting. This is not the official paper."; }
    else if (set === "amend") { r.title = "The Constitution after the 26th and 27th Amendments"; r.ids = B.amend; r.sub = "Questions on Articles changed in 2024 and 2025, with a few on neighbouring provisions."; }
    else if (set === "mock") {
      ids = []; for (k in WEIGHT) ids = ids.concat(shuffle(B.sub[k]).slice(0, WEIGHT[k]));
      r.title = "Mock test"; r.ids = ids; r.whole = true; r.fixed = true; r.mode = "test"; r.sub = "100 questions drawn afresh in the proportions of the syllabus. 50 marks are needed to pass.";
    }
    else if (set === "mistakes") { r.title = "Your mistakes"; r.ids = Object.keys(mem.miss).filter(function (i) { return B.q[i]; }); r.sub = "Questions you have answered wrongly on this device. A question leaves the list when you answer it correctly."; }
    else if (set === "custom") {
      var subs = P.getAll("sub").filter(function (x) { return NAME[x]; }), from = P.get("from") || "all", past = {};
      if (from === "past") for (k in B.papers) B.papers[k].forEach(function (i) { past[i] = 1; });
      ids = []; subs.forEach(function (x) { ids = ids.concat(B.sub[x]); });
      if (from === "past") ids = ids.filter(function (i) { return past[i]; });
      if (from === "new") ids = ids.filter(function (i) { return B.q[i].w; });
      r.title = "Your quiz"; r.ids = ids; r.go = true; r.n = +P.get("n") || 0; r.shuffle = true; r.sub = subs.map(function (x) { return NAME[x]; }).join(", ") + ".";
    }
    else return null;
    if (P.get("mode")) r.mode = P.get("mode");
    return r;
  }

  function top(title, sub) {
    root.textContent = "";
    var c = el("p", "gq-crumb"), a = el("a", "", "All Law GAT resources"); a.href = "law-gat"; c.appendChild(a); root.appendChild(c);
    var h = el("div", "gq-head"); h.appendChild(el("h1", "", title)); root.appendChild(h);
    if (sub) root.appendChild(el("p", "gq-sub", sub));
    d.title = title + " | Law GAT | FLC & Associates LLP";
    return h;
  }
  function picks(legend, name, opts, cur) {
    var f = el("fieldset"), w = el("div", "gat-picks"); f.appendChild(el("legend", "", legend));
    opts.forEach(function (o) {
      var l = el("label"), i = el("input"); i.type = "radio"; i.name = name; i.value = o[0]; i.checked = String(o[0]) === String(cur);
      l.appendChild(i); l.appendChild(el("span", "", o[1])); w.appendChild(l);
    });
    f.appendChild(w); return f;
  }

  /* ---------- start screen ---------- */
  function start(t) {
    clearInterval(tick);
    var n = t.ids.length; top(t.title, t.sub);
    if (!n) {
      root.appendChild(el("p", "gq-sub", t.key === "mistakes" ? "There are no mistakes to review yet." : "No question matches that choice. Try another source or add a subject."));
      return;
    }
    var f = el("form", "gat-form gq-start"), sizes = [];
    [10, 25, 50, 100].forEach(function (x) { if (x < n) sizes.push([x, String(x)]); }); sizes.push([0, "All " + n]);
    if (!t.whole && sizes.length > 1) f.appendChild(picks("Number of questions", "n", sizes, t.n && t.n < n ? t.n : n > 25 ? 25 : 0));
    f.appendChild(picks("How would you like to work?", "mode", [["practice", "Practice: see each answer at once"], ["test", "Test: answers at the end"], ["read", "Read: questions with answers"]], t.mode || "practice"));
    if (!t.fixed) f.appendChild(picks("Order", "order", [["0", "As listed"], ["1", "Shuffled"]], t.whole ? "0" : "1"));
    f.appendChild(picks("Time limit in a test", "limit", [["0", "None"], ["60", "1 minute a question"], ["90", "1½ minutes a question"]], t.key === "mock" ? "60" : "0"));
    var b = el("button", "btn btn-solid", "Begin"); b.type = "submit"; f.appendChild(b); root.appendChild(f);
    f.addEventListener("submit", function (e) {
      e.preventDefault(); var g = function (k) { var x = f.querySelector('input[name="' + k + '"]:checked'); return x ? x.value : "0"; };
      begin(t, +g("n"), g("mode"), g("order") === "1", +g("limit"));
    });
  }
  function begin(t, n, mode, mix, limit) {
    var ids = mix ? shuffle(t.ids) : t.ids.slice(); if (n) ids = ids.slice(0, n);
    S = { key: t.key, title: t.title, ids: ids, mode: mode, i: 0, ans: {}, flag: {}, used: 0, limit: mode === "test" ? limit * ids.length : 0, url: location.search, full: ids.length === t.ids.length };
    if (mode === "read") return read(t);
    run();
  }

  /* ---------- the quiz ---------- */
  function store() { mem.last = S; save(mem); }
  function timeText() { return S.limit ? clock(S.limit - S.used) + " left" : clock(S.used); }
  function run() {
    clearInterval(tick); store(); draw(false);
    tick = setInterval(function () {
      if (d.hidden && !S.limit) return;
      S.used++; var m = d.getElementById("gq-time"); if (m) m.textContent = timeText();
      if (S.used % 10 === 0) store();
      if (S.limit && S.used >= S.limit) finish();
    }, 1000);
  }
  function why(q, box) {
    var p = el("p"); p.appendChild(el("span", "ref", q.r || "")); if (q.n) p.appendChild(d.createTextNode((q.r ? ". " : "") + q.n)); box.appendChild(p);
    if (q.x) { var x = el("p"); x.appendChild(el("q", "", q.x)); box.appendChild(x); }
  }
  function reportLink(id) {
    var a = el("a", "", "Report an error"); a.href = "mailto:info@flcassociates.com?subject=" + encodeURIComponent("Law GAT question " + id) + "&body=" + encodeURIComponent("Question: " + B.q[id].q + "\n\nWhat is wrong: ");
    return a;
  }
  function draw(focus) {
    var id = S.ids[S.i], q = B.q[id], given = S.ans[id], done = given !== undefined, prac = S.mode === "practice", n = S.ids.length;
    var h = top(S.title), m = el("p", "gq-meta"), t = el("span", "", timeText()); t.id = "gq-time"; t.setAttribute("aria-label", "Time");
    m.appendChild(d.createTextNode((prac ? "Practice" : "Test") + " · ")); m.appendChild(t); h.appendChild(m);
    var bar = el("div", "gq-bar"), fill = el("i"); fill.style.width = Object.keys(S.ans).length / n * 100 + "%"; bar.appendChild(fill); root.appendChild(bar);

    var g = el("div", "gq-grid"), main = el("div"), side = el("div", "gq-side"); g.appendChild(main); g.appendChild(side); root.appendChild(g);
    main.appendChild(el("p", "gq-num", "Question " + (S.i + 1) + " of " + n + ", " + NAME[q.s]));
    var qh = el("h2", "gq-q", q.q); qh.style.fontWeight = "400"; qh.style.fontFamily = "var(--text)"; qh.tabIndex = -1; main.appendChild(qh);
    var box = el("div", "gq-opts"); box.setAttribute("role", "group"); box.setAttribute("aria-label", "Answers");
    q.o.forEach(function (o, k) {
      var b = btn("", "gq-opt", function () { choose(k); }), tag = "";
      if (done && prac) { b.setAttribute("aria-disabled", "true"); if (k === q.a) { b.className += " ok"; tag = "Correct"; } else if (k === given) { b.className += " no"; tag = "Your answer"; } }
      else if (done && k === given) { b.className += " sel"; tag = "Chosen"; }
      b.setAttribute("aria-pressed", given === k ? "true" : "false");
      b.appendChild(el("b", "", L[k])); b.appendChild(el("span", "", o)); if (tag) b.appendChild(el("em", "", tag)); box.appendChild(b);
    });
    main.appendChild(box);
    var live = el("div"); live.setAttribute("aria-live", "polite"); main.appendChild(live);
    if (done && prac) { var w = el("div", "gq-why"); why(q, w); live.appendChild(w); }
    var act = el("div", "gq-act");
    if (S.i) act.appendChild(btn("Previous", "btn", function () { go(S.i - 1); }));
    act.appendChild(S.i < n - 1 ? btn("Next question", "btn btn-solid", function () { go(S.i + 1); }) : btn(prac ? "See the result" : "Submit", "btn btn-solid", ask));
    main.appendChild(act);
    var small = el("p", "gq-keys gq-links"); small.appendChild(btn(S.flag[id] ? "Remove flag" : "Flag for later", "gq-btn-text", function () { if (S.flag[id]) delete S.flag[id]; else S.flag[id] = 1; store(); draw(false); }));
    small.appendChild(reportLink(id)); main.appendChild(small);

    var s1 = el("section"); s1.appendChild(el("h2", "", "Jump to a question")); var nums = el("div", "gq-nums"), cur;
    S.ids.forEach(function (x, k) {
      var a = S.ans[x], c = a === undefined ? "" : prac ? (a === B.q[x].a ? "ok" : "no") : "done", b = btn(k + 1, c + (S.flag[x] ? " flag" : ""), function () { go(k); });
      b.setAttribute("aria-label", "Question " + (k + 1) + (c === "ok" ? ", right" : c === "no" ? ", wrong" : c ? ", answered" : "") + (S.flag[x] ? ", flagged" : ""));
      if (k === S.i) { b.setAttribute("aria-current", "true"); cur = b; } nums.appendChild(b);
    });
    s1.appendChild(nums); s1.appendChild(el("p", "gq-keys", "On a keyboard, press A to D to answer and the arrow keys to move.")); side.appendChild(s1);
    var s2 = el("section"); s2.appendChild(el("h2", "", "This quiz"));
    var p2 = el("p", "gq-keys gq-links"); if (S.i < n - 1) { p2.appendChild(btn("Finish now", "gq-btn-text", ask)); }
    p2.appendChild(btn("Start again", "gq-btn-text", function () { delete mem.last; save(mem); var t = describe(); if (t) start(t); else location.href = "law-gat"; })); s2.appendChild(p2); side.appendChild(s2);
    if (cur) nums.scrollTop = cur.offsetTop - nums.offsetTop - 90;
    if (focus) { qh.focus({ preventScroll: true }); if (root.getBoundingClientRect().top < 0) root.scrollIntoView(); }
  }
  function go(k) { if (k < 0 || k >= S.ids.length) return; S.i = k; store(); draw(true); }
  function note(id, right) { if (right) delete mem.miss[id]; else mem.miss[id] = 1; }
  function choose(k) {
    var id = S.ids[S.i], q = B.q[id]; if (k >= q.o.length) return;
    if (S.mode === "practice") { if (S.ans[id] !== undefined) return; note(id, k === q.a); }
    S.ans[id] = k; store(); draw(false);
    var o = root.querySelectorAll(".gq-opt")[k]; if (o) o.focus({ preventScroll: true });
  }
  function ask() {
    var left = S.ids.length - Object.keys(S.ans).length, act = root.querySelector(".gq-act");
    if (!left || d.getElementById("gq-ask")) return finish();
    var p = el("div", "gq-why"); p.id = "gq-ask"; p.setAttribute("role", "alert");
    p.appendChild(el("p", "", left + (left === 1 ? " question is" : " questions are") + " unanswered. Finish anyway?"));
    var a = el("div", "gq-act"); a.appendChild(btn("Finish", "btn btn-solid", finish)); a.appendChild(btn("Keep going", "btn", function () { p.remove(); })); p.appendChild(a);
    act.parentNode.insertBefore(p, act.nextSibling); p.scrollIntoView({ block: "nearest" });
  }

  /* ---------- result ---------- */
  function entry(id, k, given, showState) {
    var q = B.q[id], li = el("li");
    if (showState) { var ok = given === q.a; li.appendChild(el("p", "st " + (ok ? "ok" : "no"), given === undefined ? "Not answered" : ok ? "Right" : "Wrong")); }
    li.appendChild(el("p", "", k + ". " + q.q));
    if (showState && given !== undefined && given !== q.a) { var y = el("p", "ans"); y.appendChild(el("b", "", "Your answer: ")); y.appendChild(d.createTextNode(q.o[given])); li.appendChild(y); }
    if (!showState) { var ol = el("p", "src", q.o.map(function (o, j) { return L[j] + ". " + o; }).join("\u2003")); li.appendChild(ol); }
    var a = el("p", "ans"); a.appendChild(el("b", "", "Answer: ")); a.appendChild(d.createTextNode(L[q.a] + ". " + q.o[q.a])); li.appendChild(a);
    var s = el("div", "src"); why(q, s); li.appendChild(s); return li;
  }
  function finish() {
    clearInterval(tick);
    var right = 0, by = {}, wrong = [], n = S.ids.length;
    S.ids.forEach(function (id) {
      var q = B.q[id], ok = S.ans[id] === q.a, x = by[q.s] = by[q.s] || [0, 0]; x[1]++;
      if (ok) { right++; x[0]++; } else wrong.push(id);
      if (S.mode === "test" && S.ans[id] !== undefined) note(id, ok);
    });
    if ((S.full || S.key === "mock") && S.key !== "custom" && S.key !== "mistakes") mem.best[S.key] = Math.max(mem.best[S.key] || 0, right / n);
    delete mem.last; save(mem);
    top(S.title);
    var r = el("div", "gq-res"), sc = el("p", "gq-score", right + " of " + n); sc.tabIndex = -1; sc.style.outline = "0"; r.appendChild(sc);
    var pc = Math.round(right / n * 100);
    r.appendChild(el("p", "gq-sub", pc + "% in " + clock(S.used) + ". " + (S.key === "mock" ? (right >= 50 ? "The pass mark is 50, so this is a pass." : "The pass mark is 50.") : pc === 100 ? "Every answer was right." : "The questions to review are below.")));
    var act = el("div", "gq-act"), now = S;
    if (wrong.length) act.appendChild(btn("Try the " + wrong.length + " missed again", "btn btn-solid", function () { S = { key: "retry", title: now.title, ids: wrong, mode: "practice", i: 0, ans: {}, flag: {}, used: 0, limit: 0, url: now.url }; run(); window.scrollTo(0, 0); }));
    act.appendChild(btn("New attempt", "btn", function () { var t = describe(); if (t) start(t); window.scrollTo(0, 0); }));
    var home = el("a", "btn", "All resources"); home.href = "law-gat"; act.appendChild(home); r.appendChild(act);
    var ks = Object.keys(NAME).filter(function (k) { return by[k]; });
    if (ks.length > 1) {
      var tb = el("table", "gq-table"), th = tb.createTHead().insertRow(), bd = tb.createTBody();
      ["Subject", "Right"].forEach(function (x) { var c = el("th", "", x); c.scope = "col"; th.appendChild(c); });
      ks.forEach(function (k) { var row = bd.insertRow(); row.insertCell().textContent = NAME[k]; row.insertCell().textContent = by[k][0] + " of " + by[k][1]; }); r.appendChild(tb);
    }
    if (wrong.length) { var ol = el("ol", "gq-rev"); S.ids.forEach(function (id, k) { if (S.ans[id] !== B.q[id].a) ol.appendChild(entry(id, k + 1, S.ans[id], true)); }); r.appendChild(ol); }
    root.appendChild(r); window.scrollTo(0, 0); sc.focus({ preventScroll: true });
  }
  function read(t) {
    var h = top(t.title, S.ids.length + " questions with their answers. Use your browser's print command to keep a copy.");
    h.appendChild(btn("Change", "btn", function () { start(t); }));
    var ol = el("ol", "gq-rev"); S.ids.forEach(function (id, k) { ol.appendChild(entry(id, k + 1, undefined, false)); }); root.appendChild(ol); window.scrollTo(0, 0);
  }

  d.addEventListener("keydown", function (e) {
    if (!S || !root.querySelector(".gq-opts") || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    var k = "abcde".indexOf(e.key.toLowerCase()); if (e.key.length === 1 && k >= 0) { e.preventDefault(); choose(k); }
    else if (e.key === "ArrowRight") go(S.i + 1); else if (e.key === "ArrowLeft") go(S.i - 1);
  });

  fetch(root.getAttribute("data-bank")).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
    B = j;
    if (P.get("resume") && mem.last && mem.last.ids.every(function (i) { return B.q[i]; })) { S = mem.last; P = new URLSearchParams(S.url || ""); return run(); }
    var t = describe();
    if (!t) { location.replace("law-gat"); return; }
    if (t.go && t.ids.length) begin(t, t.n, t.mode || "practice", true, 0); else start(t);
  }).catch(function () {
    top("The questions did not load", "Check your connection and reload the page.");
    root.appendChild(btn("Reload", "btn btn-solid", function () { location.reload(); }));
  });
})();
