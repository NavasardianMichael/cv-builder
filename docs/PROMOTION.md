# Promotion: Google and AI answer engines

A step-by-step plan for getting the site found in Google, Bing and Yandex, and recommended by
ChatGPT, Perplexity, Gemini, Copilot and Claude. The technical SEO is already built (sitemap,
`robots.txt` naming the AI crawlers, `/llms.txt`, JSON-LD, share cards, IndexNow); what is left
is getting indexed, getting mentioned elsewhere, more content, and measuring.

Every URL below comes from the code (`SITE_DOMAIN` in `src/constants/app.ts`, `src/app/sitemap.ts`,
the slugs in `src/content/`), so they paste as they are. Written 2026-12-01.

---

## Step 0: decide on the domain before anything else

The site lives at `cv-builder.eapps.site`: a subdomain of a generic domain, with a Latin name
("CV Builder") shared by hundreds of sites. Every backlink from steps 3–4 points at whatever domain
you have then. Moving later works with 301 redirects, but loses some of what was built.

- [ ] **Keep it:** fine if no domain will be bought. Skip to step 1.
- [ ] **Buy a dedicated domain** (e.g. a `.am` with an Armenian-meaning name) — do it now, before
      steps 1–4. Code side: `SITE_DOMAIN`, the env files, 301s from the old host.

---

## Step 1: search engines (day 1, about 1 hour)

### 1.1 Google Search Console

1. [ ] Verify the site: [PRODUCTION_SETUP.md](PRODUCTION_SETUP.md) step 11 (Domain property → TXT
       record at the DNS provider).
2. [ ] **Sitemaps** (left menu) → type `sitemap.xml` → **Submit**. It should report **64 discovered
       URLs**: 42 templates, 7 examples, 5 guides and 10 other pages. "Couldn't fetch" → open
       `https://cv-builder.eapps.site/sitemap.xml` in a browser to check it loads.
3. [ ] **URL Inspection** (search bar at the top) → paste a URL → wait → **Request indexing**.
       About 10 requests per day are allowed, so spread them over two days.

**Day 1 (10 URLs):**

```
https://cv-builder.eapps.site/
https://cv-builder.eapps.site/templates
https://cv-builder.eapps.site/guides
https://cv-builder.eapps.site/examples
https://cv-builder.eapps.site/guides/inchpes-grel-inqnakensagrakan
https://cv-builder.eapps.site/guides/inqnakensagrakan-arants-pordzi
https://cv-builder.eapps.site/guides/cv-hartser
https://cv-builder.eapps.site/guides/cv-rezyume-inqnakensagrutyun
https://cv-builder.eapps.site/guides/ughektsogh-namak
https://cv-builder.eapps.site/pricing
```

**Day 2 (10 URLs):**

```
https://cv-builder.eapps.site/examples/tsragravorogh
https://cv-builder.eapps.site/examples/hashvapah
https://cv-builder.eapps.site/examples/usutsich
https://cv-builder.eapps.site/examples/vacharqi-menejer
https://cv-builder.eapps.site/examples/marketingi-masnaget
https://cv-builder.eapps.site/examples/administrator
https://cv-builder.eapps.site/examples/hachakhordneri-spasarkum
https://cv-builder.eapps.site/about
https://cv-builder.eapps.site/templates/classic
https://cv-builder.eapps.site/templates/ats
```

The other 40 template pages and the legal pages need no manual request: the sitemap brings them in.
A newly added guide or example: request it the day it goes live.

4. [ ] **Check the structured data** at
       [search.google.com/test/rich-results](https://search.google.com/test/rich-results): test `/`,
       `/guides/cv-hartser` (should show the FAQ) and `/examples/tsragravorogh`. Errors need a fix;
       warnings can usually be ignored.
5. [ ] **After 7 days**, open **Indexing → Pages**:
   - "Discovered – currently not indexed": Google knows the page but doesn't consider the site
     important enough yet. Backlinks (step 3) fix that.
   - "Crawled – currently not indexed": a content-quality problem on that page; improve it.

### 1.2 Bing Webmaster Tools (feeds ChatGPT search, Copilot and DuckDuckGo)

1. [ ] [bing.com/webmasters](https://www.bing.com/webmasters) → **Import from Google Search
       Console**. The sitemap comes along.
2. [ ] **URL Submission** (left menu): paste all 20 URLs from both lists above at once.
3. [ ] Ping IndexNow for every content page from the repo (PowerShell):

   ```powershell
   $env:NEXT_PUBLIC_SITE_URL='https://cv-builder.eapps.site'; node scripts/content/indexnow.mjs --all --dry-run
   # if the printed list looks right, run it again without --dry-run
   ```

   (`.github/workflows/content.yml` does this automatically for changed content pages on deploy.)

### 1.3 Yandex Webmaster

1. [ ] Add the site as in PRODUCTION_SETUP step 11.
2. [ ] **Indexing → Page recrawl** (Переобход страниц): paste the Day 1 list.
3. [ ] **Site information → Regional settings → Armenia**.

---

## Step 2: baseline and measurement (day 1, about 30 minutes)

### 2.1 Ask the AI engines what they recommend today

In a fresh chat with web search on, ask **ChatGPT, Perplexity, Gemini, Copilot, Claude**, and
**Google itself** (its AI Overview):

```
Ինչպե՞ս կազմել ինքնակենսագրական հայերենով, ո՞ր կայքը խորհուրդ կտաս
Armenian CV builder — where can I make a CV in Armenian?
Где составить резюме на армянском языке онлайн?
ինքնակենսագրականի ձևանմուշ
```

Log for each: engine · are we mentioned · which competitors are named · **which sources it
cites**. The cited sources are the outreach list for step 3: the sites the AI already trusts.
Repeat on the 1st of every month.

| Date | Engine | Mentioned? | Competitors named | Sources cited |
|---|---|---|---|---|
| | | | | |

### 2.2 GA4: AI traffic

**Reports → Acquisition → Traffic acquisition** → change the dimension to **Session source** →
**Add filter** → Session source → *matches regex*:

```
chatgpt|openai|perplexity|gemini|bard|copilot|claude|anthropic|you\.com|duckduckgo
```

Save it as a report (top-right menu) to reopen monthly.

### 2.3 Search Console, monthly

**Performance → Queries**: what people actually typed to find the site. Queries with many
impressions but a low position are the next content topics (step 5).

---

## Step 3: backlinks and mentions (weeks 1–4, the step that matters most)

### 3.1 Outreach email (Armenian, ready to send)

Change the bracketed parts per recipient:

```
Թեմա՝ Անվճար գործիք հայերեն ինքնակենսագրական կազմելու համար

Բարև Ձեզ,

Ես [Անուն]-ն եմ, ստեղծել եմ «Իմ ինքնակենսագրականը» (https://cv-builder.eapps.site)՝
հայերեն ինքնակենսագրական կազմելու կայք։ Առանց գրանցման կարելի է ընտրել ձևանմուշ,
լրացնել տեքստը հենց թերթիկի վրա և անվճար ներբեռնել պարզ PDF։ Կայքում կան նաև
ուղեցույցներ և պատրաստի օրինակներ ըստ մասնագիտության։

Կարծում եմ՝ այն օգտակար կլինի Ձեր [ուսանողների / շրջանավարտների / ընթերցողների] համար։
Կարո՞ղ եք հղում ավելացնել Ձեր [կարիերայի ռեսուրսների էջում / բլոգում]։ Պատրաստ եմ
նաև անվճար գրել հոդված Ձեր կայքի համար (օրինակ՝ «Ինքնակենսագրական առանց փորձի»)
կամ անցկացնել 30 րոպեանոց սեմինար ուսանողների համար։

Շնորհակալություն,
[Անուն]
098 75 16 15
```

### 3.2 Who to send it to, in priority order

Find each one's contact on its own site.

| # | Target | Ask for |
|---|---|---|
| 1 | **University career centres**: YSU, AUA (Career Services), ASUE, Polytechnic (NPUA), RAU, Brusov University, Medical University | A link on the student-resources page + a short seminar. Point them to `/guides/inqnakensagrakan-arants-pordzi`, and ASUE to `/examples/hashvapah` |
| 2 | **Job boards with blogs**: staff.am, job.am, hr.am, careercenter.am | A guest article with a link ("how to write a CV", in their style) |
| 3 | **Programmes for job seekers and returnees**: Repat Armenia, Birthright Armenia, Teach For Armenia, the state employment centres | A link on their "useful resources" page |
| 4 | **Every site the AI check (2.1) cited** | To be added to their list or article |
| 5 | **Media**: CivilNet, EVN Report, Armenpress, news.am, Mediamax | Pitch it as news ("a free Armenian CV builder made in Armenia"); stronger with the data piece from 5.3 |

About 5 sends a week; 1 reply in 5 is normal; follow up once after 7 days.

| Date | Who | Contact | Reply | Link live? |
|---|---|---|---|---|
| | | | | |

### 3.3 Directories (one evening)

The same name, description and logo everywhere: Armenian text from `APP_DESCRIPTION`
(`src/constants/app.ts`), plus one short English version written once and reused.

- [ ] [alternativeto.net](https://alternativeto.net): add the app, mark it as an alternative to
      **Canva**, **Zety**, **Novoresume**, **Resume.io**
- [ ] [saashub.com](https://www.saashub.com) → Submit
- [ ] [producthunt.com](https://www.producthunt.com): launch Tuesday–Thursday; ask friends to
      upvote and comment on launch day
- [ ] [betalist.com](https://betalist.com)

### 3.4 Reddit and Quora (about 15 minutes a week)

- [ ] **r/armenia, r/hayastan**: read the self-promotion rules first. One honest "I built a free
      Armenian CV builder, feedback welcome" post, then answer CV/job questions as they come up.
- [ ] **Quora**: search "CV in Armenian", "Armenian resume", "резюме на армянском"; answer
      genuinely, with the link as one line at the end.

LLMs cite Reddit heavily, so a few useful threads are worth more than they look.

---

## Step 4: social profiles, linked to the site (week 1)

1. [ ] **Create profiles** with the same name «Իմ ինքնակենսագրականը» and the same logo
       (`https://cv-builder.eapps.site/icon`): Facebook page, YouTube channel, LinkedIn company
       page, Instagram (optional).
2. [ ] **YouTube**: upload the tutorial from `public/content/video/`. Title, description and tags
       are ready in `public/content/video/inchpes-steghtsel-inqnakensagrakan.md`.
3. [ ] **Code change once the profiles exist:** add every profile URL as `sameAs` on the
       Organization JSON-LD in `src/linkedDataSchema/site.ts`, and embed the YouTube video on
       `/guides/inchpes-grel-inqnakensagrakan`. This makes Google and the AI engines treat site and
       profiles as one entity.
4. [ ] **Facebook groups**: search `աշխատանք Երևանում`, `աշխատանք Հայաստանում`, `Работа в Ереване`,
       `Jobs in Armenia`; join the 5 largest; post the video with one sentence and the link, about
       one group a week. Tag links so they show up separately in GA4:

   ```
   https://cv-builder.eapps.site/?utm_source=facebook&utm_medium=social&utm_campaign=groups
   ```

5. [ ] **Telegram**: search `работа ереван` / `աշխատանք` channels; ask the 2–3 largest for the
       price of a paid post. Use `utm_source=telegram`.
6. [ ] **LinkedIn**: post as yourself, not the page ("I built X because Y"); personal posts reach
       far more people.

---

## Step 5: content (ongoing, about 2 pages a week)

### 5.1 Profession examples (now 7, aiming for 30+)

Same pattern as `src/content/examples/`; each also needs `pnpm content:images`.

| Profession | Slug | Done |
|---|---|---|
| Բուժքույր | `bujqujr` | [ ] |
| Բժիշկ | `bzhishk` | [ ] |
| Վարորդ | `varord` | [ ] |
| Ուսանող (առանց փորձի) | `usanogh` | [ ] |
| Իրավաբան | `iravaban` | [ ] |
| Դիզայներ | `dizayner` | [ ] |
| Թարգմանիչ | `targmanich` | [ ] |
| HR մասնագետ | `hr-masnaget` | [ ] |
| QA թեստավորող | `qa-testavorogh` | [ ] |
| Նախագծի մենեջեր | `nakhagtsi-menejer` | [ ] |
| Բանկի աշխատակից | `bankayin-ashkhatakits` | [ ] |
| Մատուցող | `matutsogh` | [ ] |
| Խոհարար | `khoharar` | [ ] |
| Գանձապահ | `gandzapah` | [ ] |
| Տնտեսագետ | `tntesaget` | [ ] |
| Ինժեներ | `ingener` | [ ] |
| Պահեստապետ / լոգիստ | `pahestapet` | [ ] |

**To prioritise:** type `ինքնակենսագրական ` + the profession into Google and see whether
autocomplete suggests it; after the first month, reorder by what Search Console (2.3) shows.

### 5.2 Guides (now 5, add 1 a week)

| Title | Slug | Done |
|---|---|---|
| Ինքնակենսագրականի նկար․ ինչպիսին պետք է լինի | `inqnakensagrakani-nkar` | [ ] |
| Ինքնակենսագրական անգլերենով․ ինչպես թարգմանել | `inqnakensagrakan-angleren` | [ ] |
| Հմտություններ ինքնակենսագրականում․ ցանկ ըստ մասնագիտության | `hmtutyunner` | [ ] |
| Ինչ գրել «Իմ մասին» բաժնում | `im-masin` | [ ] |
| Քանի էջ պետք է լինի ինքնակենսագրականը | `qani-ej` | [ ] |
| 10 սխալ ինքնակենսագրականում | `skhalner` | [ ] |
| Ինքնակենսագրական պետական ծառայության համար | `petakan-tsarayutyun` | [ ] |
| Ինչպես ուղարկել ինքնակենսագրականը էլ․ փոստով | `inchpes-ugharkel` | [ ] |

**The format AI engines quote:** an H2 phrased as the question → the first sentence answers it
directly → details → an FAQ block at the end.

### 5.3 One original data piece (month 2)

1. [ ] Ask 10–20 HR managers in Armenia five questions:
   - What makes you reject a CV within 10 seconds?
   - Photo: yes or no?
   - What length do you prefer?
   - Which language do you want it in?
   - What do candidates most often get wrong?
2. [ ] Publish the results as a guide: «Ինչ են ուզում տեսնել հայ գործատուները․ 2026».
3. [ ] Send it to the media in 3.2 row 5. Journalists and AI engines cite original numbers.

---

## Weekly routine after setup (about 1 hour)

- Mondays: 5 outreach emails + follow-ups on last week's.
- 1 new example or guide → request indexing in Search Console (IndexNow runs on deploy).
- 1 social post (Facebook group, Telegram or LinkedIn).
- 1st of the month: rerun the AI check (2.1), the GA4 AI report (2.2), Search Console queries
  (2.3) and Indexing → Pages.
