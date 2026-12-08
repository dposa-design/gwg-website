# Global Wellbeing Group website

Live at **https://globalwellbeinggroup.com**, published by GitHub Pages from the `main` branch.

## Pages
- `index.html`: For Organizations (home)
- `individuals.html`: For Individuals, original version
- `individuals-revised.html`: For Individuals, December revision (hidden from search engines until chosen)
- Shared styles and scripts: `assets/site.css`, `assets/site.js`

## Menu switch (For Individuals)
The menu links to the page set on the first lines of `assets/site.js`:
```
var INDIVIDUALS_PAGE = 'individuals.html';
```
Change it to `'individuals-revised.html'` and commit. If you switch, also remove the `noindex` robots line from `individuals-revised.html`.

## Domain and DNS
- DNS is managed in Cloudflare (nameservers aida.ns.cloudflare.com and beau.ns.cloudflare.com).
- Website: four `A` records for `@` (185.199.108.153 to 185.199.111.153) and `CNAME www` to `dposa-design.github.io`, all DNS only (gray cloud).
- Email: Google Workspace MX, SPF, DKIM and DMARC records. Do not change these.
- The `CNAME` file in this repo tells GitHub Pages to serve the custom domain.

## Forms (not yet active)
Until the form handler is set up, forms show a note pointing visitors to Book a Call. To turn them on:
1. **Turnstile:** Cloudflare > Turnstile > Add widget, hostnames `globalwellbeinggroup.com` and `www.globalwellbeinggroup.com`. Put the site key in the three HTML pages, replacing `REPLACE_WITH_TURNSTILE_SITE_KEY`.
2. **Form handler:** create a Google Apps Script project, paste `form-handler/Code.gs`, and add Script Properties `TURNSTILE_SECRET`, `TO_EMAIL` (Danielle: receives every form) and `NICOLE_EMAIL` (also receives coaching requests; Book a Call and other forms go to Danielle only). Deploy as a Web app (Execute as: Me; Who has access: Anyone).
3. Put the web app URL in `assets/site.js`, replacing `REPLACE_WITH_APPS_SCRIPT_URL`, and test each form.

No email addresses or secret keys are stored in this repo.

## Making changes
Edit the files, commit, and GitHub Pages republishes in a minute or two.
