"""Law GAT Preparation Resources: the front page and the quiz page.

The questions live in gat/bank.json. Each has a subject (s), text (q), options (o), the index of the
right answer (a), an authority (r) and, where there is one, a note (n) and the words of the statute (x).
w = written for this site, f = corrected from the source. To correct a question, edit bank.json and rebuild.
"""
import hashlib
import json

AREAS = [
    ("Constitution", 20, [("cases", "Leading constitutional cases"), ("const", "Constitution of Pakistan"), ("intl", "International law")]),
    ("Jurisprudence", 10, [("engjur", "English jurisprudence"), ("islamic", "Islamic jurisprudence")]),
    ("Civil Procedure", 20, [("cpc", "Code of Civil Procedure 1908")]),
    ("Criminal Law", 20, [("ppc", "Pakistan Penal Code 1860"), ("crpc", "Code of Criminal Procedure 1898")]),
    ("Evidence", 20, [("qso", "Qanun-e-Shahadat Order 1984")]),
    ("Professional Ethics", 10, [("ethics", "Canons of professional conduct")]),
]
YEARS = [
    ("2025", [("2025-08", "3 August"), ("2025-05", "25 May"), ("2025-02", "23 February")]),
    ("2024", [("2024-12", "15 December"), ("2024-06", "30 June"), ("2024-03", "31 March"), ("2024-01", "7 January")]),
    ("2023", [("2023-06", "25 June"), ("2023-02", "19 February")]),
    ("2022", [("2022-10", "23 October")]),
]
LATER = [("2026-10", "18 October 2026"), ("2026-08", "9 August 2026"), ("2026-04", "5 April 2026"),
         ("2025-12", "21 December 2025"), ("2025-10", "19 October 2025")]
HEC = "https://www.hec.gov.pk/english/HECAnnouncements/Pages/"
KEYS = [("18 October 2026", HEC + "Answer-keys-LGAT.aspx"), ("9 August 2026", HEC + "Akeys-LGAT.aspx"),
        ("21 December 2025", HEC + "Answer-keys-LAWGAT.aspx")]


def version(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()[:10]


def build(out, page):
    bank = json.loads((out / "gat" / "bank.json").read_text(encoding="utf-8"))
    total = len(bank["q"])
    shown = f"{total // 50 * 50:,}"
    slug = lambda s: s.lower().replace(" ", "-")
    row = lambda key, name, n: f'<a href="law-gat-quiz.html?set={key}" data-set="{key}"><span>{name}</span><small>{n} questions</small></a>'
    bar = "".join(f'<a href="#{slug(a)}" style="--m:{m}">{m} marks<span>{a.replace("Professional ", "")}</span></a>' for a, m, _ in AREAS)
    areas = "\n".join(
        f'        <section class="gat-area" id="{slug(a)}" aria-labelledby="{slug(a)}-h"><header><h3 id="{slug(a)}-h">{a}</h3><span>{m} marks</span></header>\n'
        f'          <div class="gat-list">{"".join(row(k, n, len(bank["sub"][k])) for k, n in subs)}</div></section>'
        for a, m, subs in AREAS)
    years = "\n".join(
        f'        <section><h3>{y}</h3><div class="gat-list" style="border-top:1px solid var(--ink);margin-top:0">{"".join(row("paper-" + k, n, len(bank["papers"][k])) for k, n in ps)}</div></section>'
        for y, ps in YEARS)
    later = "".join(row("later-" + k, n, len(bank["later"][k])) for k, n in LATER)
    subs = "".join(f'<label><input type="checkbox" name="sub" value="{k}"><span>{n}</span></label>' for _, _, s in AREAS for k, n in s)
    radio = lambda name, opts: "".join(
        f'<label><input type="radio" name="{name}" value="{v}"{" checked" if i == 0 else ""}><span>{t}</span></label>' for i, (v, t) in enumerate(opts))
    keys = ", ".join(f'<a href="{u}" target="_blank" rel="noopener">{n}</a>' for n, u in KEYS)
    css = f'<link rel="stylesheet" href="gat.css?v={version(out / "gat.css")}">\n'
    js = f'<script src="gat.js?v={version(out / "gat.js")}" defer></script>\n'

    front = f"""<section class="page-head" aria-labelledby="ph">
  <div class="wrap">
    <div>
      <p class="eyebrow">For law graduates and students</p>
      <h1 id="ph">Law GAT Preparation Resources</h1>
      <p class="sub">More than {shown} questions for the Law Graduate Assessment Test, by subject and by past paper, with the authority shown beneath the answers. Free to use, with no sign-in.</p>
    </div>
  </div>
</section>

<section class="section first gat-by" id="prepared-by" aria-labelledby="by-h">
  <div class="wrap">
    <h2 id="by-h">Prepared by</h2>
    <div>
      <ul class="gat-makers">
        <li><picture><source srcset="img/team/saif-ur-rehman.webp" type="image/webp"><img src="img/team/saif-ur-rehman.png" width="600" height="626" alt="Portrait of Saif Ur Rehman"></picture><div><strong>Mr. Saif Ur Rehman</strong><span>Advocate, District and Sessions Court, Islamabad</span><span>Associate at AMICUS Advocates &amp; <b class="nb">Attorneys-at-Law</b></span></div></li>
        <li><picture><source srcset="img/team/ghalib-naseer.webp" type="image/webp"><img src="img/team/ghalib-naseer.png" width="600" height="626" alt="Portrait of Ghalib Naseer"></picture><div><strong>Ghalib Naseer</strong><span>Associate, FLC &amp; Associates LLP</span></div></li>
      </ul>
      <div class="prose">
        <p>This resource is provided by FLC &amp; Associates LLP, free of charge, for law students and law graduates preparing for the Law GAT. We understand how much effort this test demands and how much depends on it. We hope these pages make your preparation easier, and we wish every candidate success in the test and in the profession.</p>
      </div>
    </div>
  </div>
</section>

<section class="gat-start" aria-labelledby="mock-h">
  <div class="wrap">
    <div class="gat-card">
      <div>
        <h2 id="mock-h">Sit a mock test</h2>
        <p>100 questions, drawn afresh each time in the proportions of the syllabus, with a timer.</p>
      </div>
      <a class="btn" href="law-gat-quiz.html?set=mock">Start the mock test</a>
    </div>
    <div class="gat-resume" id="gat-resume" hidden><span data-text></span><a class="arrow" href="law-gat-quiz.html?resume=1">Continue</a></div>
  </div>
</section>

<section class="section first" id="subjects" aria-labelledby="sub-h">
  <div class="wrap">
    <h2 id="sub-h">Subjects</h2>
    <div>
      <p class="intro">The test carries 100 marks and 50 are needed to pass. The bar shows how the marks are divided.</p>
      <nav class="gat-bar" aria-label="Marks by subject area">{bar}</nav>
      <div class="gat-areas">
{areas}
      </div>
    </div>
  </div>
</section>

<section class="section gat-build" id="build" aria-labelledby="b-h">
  <div class="wrap">
    <h2 id="b-h">Build your own quiz</h2>
    <form class="gat-form" id="gat-form" action="law-gat-quiz" method="get">
      <input type="hidden" name="set" value="custom">
      <fieldset><legend>Subjects</legend><div class="gat-picks">{subs}</div></fieldset>
      <fieldset><legend>Questions from</legend><div class="gat-picks">{radio("from", [("all", "Everything"), ("past", "Past papers only"), ("new", "New questions only")])}</div></fieldset>
      <fieldset><legend>Number</legend><div class="gat-picks">{radio("n", [("10", "10"), ("25", "25"), ("50", "50"), ("100", "100")])}</div></fieldset>
      <fieldset><legend>Answers</legend><div class="gat-picks">{radio("mode", [("practice", "After each question"), ("test", "At the end")])}</div></fieldset>
      <button class="btn btn-solid" type="submit">Start this quiz</button>
      <p class="form-status" id="gat-form-status" role="status"></p>
    </form>
  </div>
</section>

<section class="section" id="papers" aria-labelledby="pp-h">
  <div class="wrap">
    <h2 id="pp-h">Past papers</h2>
    <div>
      <div class="gat-years">
{years}
      </div>
      <p class="note-small">These papers were put together from the questions recovered after each sitting, so most have fewer than 100. The papers of January 2024 and February 2023 reached us with the same questions.</p>
    </div>
  </div>
</section>

<section class="section" id="recent" aria-labelledby="r-h">
  <div class="wrap">
    <h2 id="r-h">Recent sittings</h2>
    <div>
      <p class="intro">Practice sets on the provisions that candidates reported from the five sittings between October 2025 and October 2026. They are not the official papers. The questions come from our own bank and from new questions written for this page.</p>
      <div class="gat-list" style="border-top:1px solid var(--ink)">{later}</div>
      <p class="note-small">The HEC publishes the official answer keys, which give letters for each colour of question book: {keys}.</p>
      <h3>Special sets</h3>
      <div class="gat-list">
        {row("amend", "The Constitution after the 26th and 27th Amendments", len(bank["amend"]))}
        <a href="law-gat-quiz.html?set=mistakes" id="gat-mistakes" hidden><span>Your mistakes</span><small></small></a>
      </div>
    </div>
  </div>
</section>

<section class="section" id="about" aria-labelledby="a-h">
  <div class="wrap">
    <h2 id="a-h">About the questions</h2>
    <div>
      <div class="prose">
        <p>The marked answers on the Constitution, the Penal Code, the Code of Criminal Procedure and the Qanun-e-Shahadat Order were compared with the text of those laws. Where a marked answer was wrong, or the law has since changed, the question was corrected. The other subjects were reviewed by reading. The law is stated as at 30 December 2026.</p>
        <p>If you find a mistake, use the link beneath any question, or write to <a href="mailto:info@flcassociates.com?subject=Law%20GAT%20resources">info@flcassociates.com</a>.</p>
      </div>
      <p class="note-small">These pages are for study only and are not legal advice. They are not connected with or approved by the Higher Education Commission. Please check the syllabus and test dates on the HEC website. Your progress is kept in your own browser and is not sent to the firm.</p>
    </div>
  </div>
</section>
"""
    page("law-gat.html", "Law GAT Preparation Resources",
         f"Free Law GAT practice from FLC &amp; Associates LLP: more than {shown} questions by subject and past paper, a mock test and authority notes.",
         front, extra_head=css, scripts=js, with_contact=False)
    quiz = f"""<div class="wrap gq" id="gq" data-bank="gat/bank.json?v={version(out / 'gat' / 'bank.json')}">
  <p class="gq-crumb"><a href="law-gat.html">All Law GAT resources</a></p>
  <h1>Law GAT quiz</h1>
  <p class="gq-sub">Loading the questions.</p>
  <noscript><p class="gq-sub">The quizzes need JavaScript. Please turn it on in your browser and reload the page.</p></noscript>
</div>"""
    page("law-gat-quiz.html", "Law GAT quiz", "Law GAT practice quiz from FLC &amp; Associates LLP.",
         quiz, extra_head='<meta name="robots" content="noindex">\n' + css, scripts=js, with_contact=False)
