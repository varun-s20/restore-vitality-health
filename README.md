# Restore Vitality Health website

The patient-facing website for restorevitality.health, in English and Spanish (Spanish under `/es/`).
It is a static site: a small Python build turns templates and content files into plain HTML pages.
Patient intake, payment, consultations and the patient portal are OpenLoop's and stay on
`rx.restorevitality.health`; every "Start" button on this site links into that intake.

## What's where

```
site/
  src/          page templates (Jinja): pages/ (English), pages/es/ (Spanish), partials/, templates/
  data/         products and prices, FAQ, patient reviews, settings, site text, photo list
  content/      articles (content/articles/en and /es) and the legal text (legal.md, verbatim)
  assets/       CSS, JavaScript, fonts, images, icons; uploads from the content editor go to images/uploads/
  admin/        the content editor (Decap CMS): index.html and config.yml
  tools/        build.py (builds the site), check.py (checks it), qa.py (browser checks), photos.py
api/            sign-in for the content editor (two small serverless functions on Vercel)
vercel.json     build settings for Vercel
public/         the built website (created by the build, not kept in git)
```

## Run it locally

Needs Python 3.10 or newer.

```
pip install -r requirements.txt
python site/tools/build.py                      # builds every page into public/
python site/tools/check.py                      # links, images, headings, titles: expects 0 errors
python -m http.server 8740 --directory public   # preview at http://127.0.0.1:8740/
```

Optional browser checks (needs Playwright: `pip install playwright` then `playwright install chromium`), with the
preview running: `python site/tools/qa.py index.html es/index.html`.

## Editing content

Open **https://restorevitality.health/admin/** and sign in with GitHub. Each save updates the live site within a
couple of minutes. The editor covers:

- **Articles (Resources)**: write and update articles, in English and Spanish; tick "Draft" to keep one off the
  site. The Resources page lists them newest first; until the first one is published it shows a sign-up panel.
- **Patient reviews**: shown on the home page, only when "The patient gave written permission" is ticked. Until
  there is one, the home page shows a short "Patient stories" note. Publish real reviews only, as written.
- **Treatments and prices**: names, prices, descriptions, ingredients and OpenLoop intake links. The "from" prices
  on the home, pricing, section and quiz pages are worked out from this list. A new treatment needs its OpenLoop
  intake link and, ideally, a 4:5 product photo.
- **FAQ**: the FAQ page and the short FAQs on the Men's, Women's and Shared pages.
- **Settings**: phone number, the HIPAA wording, and the form endpoint. An empty phone number is hidden.

Page wording outside these (headlines and paragraphs on the main pages) lives in `site/src/pages/` and
`site/src/pages/es/`, and the legal pages in `site/content/legal.md`; change those in the code and rebuild.

## Deploying (Vercel)

1. Import the GitHub repository in Vercel. `vercel.json` sets the build: it installs `requirements.txt`, runs
   `python3 site/tools/build.py` and publishes `public/`. No framework preset.
2. Add the domains `restorevitality.health` and `www.restorevitality.health` in Vercel (Project, Settings,
   Domains) and copy the DNS records Vercel shows into Squarespace (Domains, restorevitality.health, DNS):
   - first remove the domain forwarding rule for `restorevitality.health` (Website, Domain forwarding);
   - add the `A` record for `@` and the `CNAME` record for `www` exactly as Vercel gives them;
   - leave every record with `rx` in its name, and the `_acme-challenge` record, as they are: they run OpenLoop's
     site, its certificate and its patient emails.
3. Vercel's free Hobby plan is for non-commercial sites; a business site needs Vercel Pro.

### Content editor sign-in (once)

1. In GitHub: Settings, Developer settings, OAuth Apps, New OAuth App.
   Homepage URL `https://restorevitality.health`, callback URL `https://restorevitality.health/api/callback`.
2. In Vercel (Project, Settings, Environment Variables) add `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` from
   that OAuth app, then redeploy.
3. In `site/admin/config.yml`, set `repo:` to the repository's `owner/name`.
4. Give each editor a GitHub account with write access to the repository.

For local editing, run `npx decap-server` in the repository and open `/admin/` on the local preview.

### Forms

The callback and newsletter forms post to the URL in Settings (Form endpoint), for example a Formspree form set to
email the support inbox. Until one is set, the forms show a message pointing to the support email instead.

## Before launch

- Phone number and HIPAA wording: set them in the content editor (Settings).
- Form endpoint: set it in Settings once the support inbox is chosen.
- The display font is the trial version of Carbona (`site/assets/fonts/`): buy the web licence and replace the
  file (one `@font-face` rule at the top of `site/assets/global.css`).
- The design system reference is at `/design-system.html` (not linked and not indexed).
