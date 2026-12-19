# Dealbaek Lab

Small tools for big curiosity — free, client-side calculators and readers. No accounts, nothing stored.

## Live

- **Hub** — https://dealbaek89.github.io/
- **Korean Saju Oracle** — https://dealbaek89.github.io/korean-saju-oracle/
  Four pillars, day master, five-element balance, 2027 Fire Goat forecast.
- **Korean Name Studio** — https://dealbaek89.github.io/korean-name-generator/
  Korean name generator: 90 family names, 58 hanja syllables, 134 real given names and 23 pure Korean names — three drafts per run with meanings, pronunciation and a share link.
- **1099 Tax Calculator** — https://dealbaek89.github.io/1099-tax-calculator/
  US freelancer/1099 self-employment tax, QBI, brackets, take-home and quarterly estimates for 2026 & 2027.
- **Korea Tax Refund Calculator** — https://dealbaek89.github.io/korea-tax-refund/
  2026·2027 year-end tax settlement & freelancer 3.3% refund / net pay calculator (Korean UI).
- **Daily Cosmic Prophecy Oracle** — https://dealbaek89.github.io/daily-prophecy-oracle/
  Daily pop prophecy card with lucky number, colour, power hour, action and K-fortune whisper.
- **K-POP Destiny & Era Oracle** — https://dealbaek89.github.io/kpop-destiny-oracle/
  Korean saju destiny card for K-pop fans: zodiac animal, day master, idol position, stage name, lucky track and 2027 comeback forecast.
- **Korean Zodiac (Tti) Fortune Calculator** — https://dealbaek89.github.io/korean-zodiac-fortune/
  2027 Fire Goat / 2026 Fire Horse fortune scores by Korean zodiac sign with the exact 입춘 cutoff and 삼합·육합·상충 compatibility.
- **Compound Interest & FIRE Calculator** — https://dealbaek89.github.io/compound-interest-fire-calculator/
  4% rule FIRE number (25× spending), time to financial independence, Coast FIRE age and a compound growth chart.
- **YouTube RPM & AdSense Revenue Calculator** — https://dealbaek89.github.io/youtube-rpm-calculator/
  YouTube RPM estimate for 2026–2027: long-form vs Shorts, niche, Tier-1 audience share, 8-minute mid-roll line and a views-to-income-goal reverse calculator.

## In the workshop

I Ching Coin

## Layout

| Path | What it is |
| --- | --- |
| `/index.html` | Hub / directory page |
| `/korean-saju-oracle/` | Saju calculator (`index.html`, `saju.js` engine, `readings.js` copy) |
| `/korean-name-generator/` | Korean name generator (single-file HTML + inline JS: syllable pools, hanja, deterministic seed) |
| `/1099-tax-calculator/` | US 1099 / self-employment tax calculator (single-file HTML + inline JS) |
| `/korea-tax-refund/` | Korean tax & 3.3% refund calculator (single-file HTML + inline JS) |
| `/daily-prophecy-oracle/` | Daily prophecy generator (single-file HTML + inline JS) |
| `/kpop-destiny-oracle/` | K-POP destiny oracle (`index.html`, `app.js`, `style.css`, `favicon.svg`, `og.png`) |
| `/korean-zodiac-fortune/` | Korean zodiac (tti) fortune calculator (single-file HTML + inline JS) |
| `/compound-interest-fire-calculator/` | Compound interest & FIRE calculator (`index.html`, `app.js`, `style.css`, `favicon.svg`, `og.png`) |
| `/youtube-rpm-calculator/` | YouTube RPM & AdSense revenue calculator (single-file HTML + inline JS/CSS) |
| `/assets/` | Favicon and social preview images (`og-hub.png`, `og-saju.png`, `og-tax.png`, `og-prophecy.png`, `og-1099.png`, `og-name.png`) |
| `/ads.txt` | AdSense authorisation (`pub-6324500821646919`) |
| `/robots.txt`, `/sitemap.xml` | Crawler files |

Static HTML, no build step. Served by GitHub Pages from `main` / root.
