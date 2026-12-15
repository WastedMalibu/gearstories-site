# GearStories India website: go-live guide

These files are the complete GearStories India site, ready to put on your own domain.
Recommended route: **GitHub Pages**. It is free, gives free HTTPS on your domain, and the same
repository runs the daily news refresh.

## What's in the folder

| File | What it does |
|---|---|
| `index.html`, `style.css`, `app.js` | The page, its GearStories branding and its tools |
| `img/` | Your logo, the studio photo (wide for computers, tall for phones) and the tab icons, all compressed for the web |
| `og-image.jpg` | The preview image when the link is shared |
| `news.json` | Today's news. The daily job rewrites it |
| `prices.json` | Variant prices for the finder. You update it by hand (see below) |
| `showroom.js`, `showroom.css` | The Showroom: model grid, per-model sheet (trims, specs, features, colours, warranty, price) and compare up to 4 trims |
| `data/brands.json`, `data/<brand>/index.json`, `data/<brand>/<model>.json` | Brochure-verified data, one file per model, loaded only when a car is opened. See `SPECS.md` |
| `scripts/check_data.py` | Checks every data file against the schema before you publish (run `python3 scripts/check_data.py`) |
| `scripts/update_news.py` | Reads Autocar India, Rushlane and CarTOQ feeds and writes `news.json` |
| `.github/workflows/site.yml` | Publishes the site, and runs the news refresh every day at 7:30 AM IST |

## Steps

1. **Unzip** `gearstories-site.zip` on your computer.
2. **Make a GitHub account** at github.com if you don't have one.
3. **Create a repository**: top right **+** > **New repository**. Name it `gearstories-site`, set it to **Public**
   (free GitHub Pages needs a public repo), and click **Create repository**.
4. **Upload the files**: on the new repo page click **uploading an existing file**. Drag in everything from the
   unzipped folder (the files plus the `scripts` folder) and click **Commit changes**.
5. **Add the workflow file by hand** (most computers hide the `.github` folder, so it usually doesn't upload):
   click **Add file** > **Create new file**, type the name `.github/workflows/site.yml`, open the same file from the
   unzipped folder in Notepad or TextEdit, copy all of it into the box, and click **Commit changes**.
   On Mac, press Cmd+Shift+. in Finder to see hidden folders.
6. **Turn on Pages**: repo **Settings** > **Pages** > under **Build and deployment**, set **Source** to **GitHub Actions**.
7. **Run it once**: open the **Actions** tab > **Publish site and refresh news** > **Run workflow**. When it turns
   green (1 to 2 minutes), your site is live at `https://YOUR-USERNAME.github.io/gearstories-site/`. Open it to check.
8. **Verify your domain (recommended, stops others from misusing it)**: click your profile photo > **Settings** >
   **Pages** > **Add a domain**, enter your domain, and GitHub shows a TXT record. Add that TXT record at your
   registrar (step 10), then click **Verify**.
9. **Connect the domain in the repo** (do this before changing DNS): repo **Settings** > **Pages** > **Custom domain**,
   enter `www.yourdomain.com` (your real domain, with `www.`), click **Save**.
10. **Point DNS at GitHub** in your domain registrar's DNS settings:
    - Delete any existing **A** record for `@`, any "parked" or "forwarding" record, and any old **CNAME** for `www`.
    - Add four **A** records, host `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
    - Optional, for IPv6, four **AAAA** records, host `@`: `2606:50c0:8000::153`, `2606:50c0:8001::153`,
      `2606:50c0:8002::153`, `2606:50c0:8003::153`
    - Add one **CNAME** record, host `www`, value `YOUR-USERNAME.github.io` (no repo name).
    - Don't add a wildcard (`*`) record.
    With both set, people who type the domain without `www` are sent to the `www` address automatically.
11. **Turn on HTTPS**: once the DNS check on the Pages settings page passes (often under an hour, up to 24 hours),
    tick **Enforce HTTPS**.
12. **Test on your phone**: open `https://www.yourdomain.com` in Chrome or Safari on mobile data, then send the link to
    yourself on Instagram and open it there too (Instagram uses its own browser). Check the news cards, both tools and
    the Follow button.
13. **Add it to your bio**: Instagram > **Edit profile** > **Links** > **Add external link**, paste `https://www.yourdomain.com`.

### Registrar notes (menu names change from time to time)

- **GoDaddy**: My Products > your domain > **DNS**. Delete the "Parked" A record and turn off any Forwarding.
- **Hostinger**: Domains > your domain > **DNS / Nameservers**. Remove the default A and CNAME records that point to Hostinger.
- **BigRock / ResellerClub**: Domain list > your domain > **Manage DNS**. A records and CNAME records are on separate tabs.
- **Namecheap**: Domain List > **Manage** > **Advanced DNS**. Delete the URL Redirect and parking CNAME.
- **Cloudflare DNS**: set each record to **DNS only** (grey cloud) until GitHub's HTTPS certificate is issued.

## Keeping it fresh on your domain

- **News, automatic**: the workflow runs every day at 7:30 AM IST, takes up to 12 car stories from the last 48 hours
  across Autocar India, Rushlane and CarTOQ, and republishes the site. If fewer than 6 stories come back, it keeps
  yesterday's news rather than showing an empty page. Topic labels are picked by keywords, so an odd one may be off.
  You can run it any time from **Actions** > **Run workflow**.
- **Prices, by hand**: there's no free, reliable price feed, and copying prices off sites like CarDekho automatically
  breaks easily and can go against their terms. Brands change prices only a few times a year. When a price changes,
  open `prices.json` in the repo, click the pencil icon, edit the `price_lakh` value and the `updated` date, and commit.
  The site republishes in about a minute.
- **Heads-up**: GitHub pauses scheduled jobs in a repo with no activity for 60 days. The daily news commit counts
  as activity, but glance at the Actions tab now and then.
- **Sharing preview**: for WhatsApp and other link previews, edit `index.html` and change
  `content="og-image.jpg"` to `content="https://www.yourdomain.com/og-image.jpg"`.

## Other free hosts

Cloudflare Pages and Netlify work too: connect them to this GitHub repo and add your domain in their dashboard.
GitHub Pages is simplest here because the news refresh lives in the same place. GitHub Pages suits a content site
like this; if you later sell products directly from the site, move to Cloudflare Pages or Netlify.
