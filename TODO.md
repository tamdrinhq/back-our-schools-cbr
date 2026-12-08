# TODO

## Bring back the full "What you can do" section

The maintainer asked (7 Dec 2026) to remove the "What you can do" section for now and add it back later.
In v0.4 the section keeps only two cards: **Write to your local MLAs** and **Raise it at your P&C**.
The "Take action" button in the header still links to it (`#act`).

To restore it:

1. Replace the trimmed `<section class="act" id="act">` in `site/index.html` with the parked HTML below.
2. In `site/app.js`, the share button (`#shareTop`) and the letter (`#letter`, `#copyLetter`) are already wired up but guarded, so they start working again as soon as those elements exist.
3. Re-check every citation (S11, S19, S28 and the others) against the live pages before publishing.
4. Before restoring, review the wording with the maintainer: which actions, in which order, and whether the letter to the Minister should be per school.

Parked HTML (v0.3, cited, validated on 7 Dec 2026):

```html
<!-- 6. WHAT YOU CAN DO -->
<section class="act" id="act" aria-labelledby="act-h">
  <div class="wrap">
    <div class="section-head">
      <h2 id="act-h">What you can do</h2>
      <p class="lead">Ten things, from two minutes to one evening. Please keep it respectful: principals and teachers don't set these budgets.<sup class="src"><a href="#S13">S13</a></sup></p>
    </div>
    <div class="act-groups">
      <div class="act-group">
        <h3><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>In 5 minutes</h3>
        <div class="action"><h4>Share your school's numbers</h4><p>Every school has its own link. Share it in your class or P&amp;C group.</p><button class="btn light" type="button" id="shareTop">Share this page</button></div>
        <div class="action"><h4>Sign an Assembly petition</h4><p>ACT residents can sign paper or online petitions. The minister must reply in writing within three months, and petitions with 500 or more signatures go to an Assembly committee, which can hold an inquiry.<sup class="src"><a href="#S28">S28</a></sup></p><a class="btn light" href="https://epetitions.parliament.act.gov.au" rel="noopener">See e-petitions</a></div>
        <div class="action"><h4>Make sure every child is counted</h4><p>Final budgets are based on the February census of enrolled students.<sup class="src"><a href="#S1">S1</a></sup> If your child starts at a public school in 2027, enrol early and confirm it with the school.</p></div>
      </div>
      <div class="act-group">
        <h3><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>This week</h3>
        <div class="action"><h4>Write to the Education Minister</h4><p>Rachel Stephen-Smith is the ACT Education Minister and a Kurrajong MLA.<sup class="src"><a href="#S11">S11</a></sup><sup class="src"><a href="#S25">S25</a></sup> Start from this letter and add a sentence of your own.</p>
          <button class="btn light" id="copyLetter" type="button">Copy the letter</button>
          <div class="letter" id="letter" tabindex="0" aria-label="Draft letter to the Minister"></div></div>
        <div class="action"><h4>Write to your local MLAs</h4><p>The inner north is in the Kurrajong electorate. Its five MLAs are:<sup class="src"><a href="#S25">S25</a></sup><sup class="src"><a href="#S26">S26</a></sup></p>
          <div class="mlas"><span>Andrew Barr (Labor)</span><span>Rachel Stephen-Smith (Labor)</span><span>Elizabeth Lee (Liberal)</span><span>Rebecca Vassarotti (Greens)</span><span>Thomas Emerson (Independent)</span></div>
          <p>Gungahlin families can look up their own MLAs.<sup class="src"><a href="#S30">S30</a></sup></p>
          <a class="btn light" href="https://www.parliament.act.gov.au/members/find" rel="noopener">Find your MLAs</a></div>
        <div class="action"><h4>Ask your principal what it means</h4><ul>
          <li>Will class sizes or combined classes change in 2027?</li>
          <li>Will learning support assistant hours change?</li>
          <li>Which programs or activities are affected?</li>
          <li>Has the school asked for exceptions funding, or for extra support if needs change?<sup class="src"><a href="#S1">S1</a></sup></li></ul></div>
      </div>
      <div class="act-group">
        <h3><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><path d="M4 21V4M4 4h12l-2 4 2 4H4"/></svg>Before February</h3>
        <div class="action"><h4>Raise it at your P&amp;C</h4><p>Propose a motion asking the government to publish what the 2027 budget means for your school. ACT Parents, the peak body for P&amp;Cs, has asked for clear school-specific information.<sup class="src"><a href="#S13">S13</a></sup></p></div>
        <div class="action"><h4>Read the modelling in January</h4><p>The Assembly has ordered the government to release the modelling behind the 2027 budgets by 15 January 2027.<sup class="src"><a href="#S19">S19</a></sup> We'll summarise it here.</p></div>
        <div class="action"><h4>Write a letter to the editor</h4><p>Local media have covered this closely.<sup class="src"><a href="#S12">S12</a></sup><sup class="src"><a href="#S13">S13</a></sup><sup class="src"><a href="#S15">S15</a></sup> A short letter about one real change at your school is powerful. Stick to facts you can check.</p></div>
        <div class="action"><h4>Stay informed and keep it fair</h4><p>Figures can change, and we update this site when they do.<sup class="src"><a href="#S1">S1</a></sup> Share facts, not rumours.</p></div>
      </div>
    </div>
  </div>
</section>

```

## Other open items

- Done (8 Dec 2026): the site is live on GitHub Pages at https://tamdrinhq.github.io/back-our-schools-cbr/ and `data/site-config.json` points there; cards and share pages are rebuilt.
- Check the exact February 2027 census date and, if it is published, count down to it instead of 1 February.
- Done in v0.9: the funding review report (S3) is linked using the Legislative Assembly copy.
- "What these cuts mean for students": add LSA or staffing figures for other inner north schools only when a P&C, the school or the government publishes them. Check the 15 Jan 2027 document release for staffing profiles.
- Majura P&C figures left out because they couldn't be checked: "two assistants for 29 classes, almost 650 students" in 2028. The published enrolment is 748 (S1), and the P&C's count may exclude preschool. Ask the P&C before using it.
- Not used: the Minister quotes "over-resourced" and budgets "aren't set in stone", which appear in the Majura P&C guide. Use them only if they're found in Hansard or a news report.
- Read the Canberra Times article on Majura LSAs (https://www.canberratimes.com.au/story/9398660/majura-primary-school-budget-cuts-hit-learning-support-staff/). It's paywalled, so it wasn't checked.
- When the petition action comes back, re-add source S28 (ACT Legislative Assembly, Petitions: https://www.parliament.act.gov.au/visit-and-learn/learn/resources/tx/petitions). It was removed from the source list in v0.7 because nothing cites it now.
- Real-terms change: adjust for Canberra CPI and the teacher pay rise (see data/METHODOLOGY.md).
- Re-check all figures after the 15 Jan 2027 modelling release and when schools receive their final 2027 budgets in Term 1 2027 (S1, S38).
- School crests are hotlinked from school websites; ask schools or the Education Directorate whether they are happy for them to be shown.

## Voices from our schools (removed in v0.6, 7 Dec 2026)
The maintainer asked to remove this section for now. When it comes back: quote cards with a short quote, the school, the date and a link to the public Facebook post. Only use posts the P&C is happy to have quoted, never private posts, and no photos of children. The section goes between "Every school" and "What you can do".

## Letter to the Minister: parked code (removed from site/app.js in v0.6)
When the letter card comes back, restore this function in app.js. Call it from `select()` and add a `#letter` element and a `#copyLetter` button.

```js
  // ---------- Letter ----------
  function renderLetter(s) {
    const line = d$(s) < 0
      ? `Under the projected 2027 budgets, ${s.name} will have ${mill(d$(s))} (${Math.abs(chg(s)).toFixed(1)}%) less than it is expected to spend in 2026.`
      : `I am concerned about nearby schools facing cuts, including Majura Primary, which faces the largest percentage cut in the ACT.`;
    document.getElementById('letter').textContent =
`Dear Minister,

I am a parent at ${s.name}. ${line}

I support funding that follows student need. But our school will have the same students next year, and families have not been told what will change in their classrooms.

I ask you to:
1. Tell each school community, in plain English, what the 2027 budget means for class sizes, learning support and programs.
2. Protect learning support for students who need it while the new model settles in.
3. Review the outcome for the schools facing the largest cuts before final budgets are set after the February census.

(Add one sentence about what this means for your child or school.)

Yours sincerely,
(Your name, your suburb)`;
  }
  if ($('copyLetter')) $('copyLetter').onclick = () => {
    copyText($('letter').textContent).then(() => toast('Letter copied'), () => toast('Select the letter text to copy it'));
  };

```

## Added 8 Dec 2026 (v1.2)
- School-reported changes: only Majura has public details so far. Ask P&Cs at the other cut schools (Ainslie, Turner, Campbell High, Palmerston, Throsby, Harrison, Neville Bonner, Margaret Hendry, Ngunnawal, Shirley Smith) whether they will publish what the cut means, then add it to `site/impacts.js` (see research/school-impacts.md).
- The one-tap email goes to the Kurrajong MLAs. Gungahlin (Yerrabi) families are pointed to "find your MLAs". A second email for Yerrabi MLAs could be added for the feeder schools.
