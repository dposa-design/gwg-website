# Global Wellbeing Group website

Two pages (`index.html` for organizations, `individuals.html` for individuals and universities), shared styles and scripts in `assets/`, and a small Cloudflare Worker in `worker/` that emails form submissions.

## Status: PREVIEW

The live domain still points to Kajabi. This repo publishes a preview only:

- Preview address: `https://dposa-design.github.io/gwg-website/`
- Both pages carry a `noindex` tag, so search engines ignore the preview.
- Forms show "Preview only" and send nothing until launch.

### Turn on the preview (one time)
Repo > Settings > Pages > Source: "Deploy from a branch", branch `main`, folder `/ (root)`. The preview address appears there after a minute or two.

## Launch day (after approval)

1. **Domain:** add a file named `CNAME` containing `globalwellbeinggroup.com`. Then Settings > Pages > Custom domain: `globalwellbeinggroup.com`.
2. **Cloudflare DNS:** add the domain to Cloudflare, copy any existing records you still need (for example email MX records), and switch nameservers at your registrar. Then point the site to GitHub:
   - `A` records for `@`: 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153
   - `CNAME` for `www` pointing to `dposa-design.github.io`
   - SSL/TLS mode: Full. Turn on Enforce HTTPS in GitHub Pages once offered.
3. **Spam protection:** Cloudflare > Turnstile > Add widget for `globalwellbeinggroup.com`. Paste the site key into both HTML files, replacing `REPLACE_WITH_TURNSTILE_SITE_KEY` (4 places).
4. **Email delivery:** Cloudflare > Email Routing: enable and verify your inbox as a destination address. Make sure the domain is set up for sending under Email Service.
5. **Deploy the form handler** from the `worker` folder:
   ```
   npx wrangler login
   npx wrangler secret put TO_EMAIL
   npx wrangler secret put TURNSTILE_SECRET
   npx wrangler deploy
   ```
6. **Go public:** delete the `<meta name="robots" content="noindex, nofollow">` line from both HTML files.
7. Test each form on the live site, then disconnect the domain from Kajabi.

Your email address is stored only as a Cloudflare secret and never appears in this repo or on the site.

## Two For Individuals pages (menu switch)

- `individuals.html`: original version
- `individuals-revised.html`: December revision (Nicole's brief)

Both pages are always reachable by their own address. The menu (header link on the Organizations page and the footer link) points to whichever page is set on the first lines of `assets/site.js`:

```
var INDIVIDUALS_PAGE = 'individuals.html';
```

Change it to `'individuals-revised.html'`, commit, and the menu switches within a minute or two.

## Making changes
Edit the HTML files or `assets/site.css`, commit, and GitHub Pages republishes in a minute or two.
