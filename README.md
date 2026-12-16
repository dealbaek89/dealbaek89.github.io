# Dealbaek Lab

Small tools for big curiosity — free, client-side calculators and readers. No accounts, nothing stored.

## Live

- **Hub** — https://dealbaek89.github.io/
- **Korean Saju Oracle** — https://dealbaek89.github.io/korean-saju-oracle/
  Four pillars, day master, five-element balance, 2027 Fire Goat forecast.
- **Korea Tax Refund Calculator** — https://dealbaek89.github.io/korea-tax-refund/
  2026·2027 year-end tax settlement & freelancer 3.3% refund / net pay calculator (Korean UI).
- **Daily Cosmic Prophecy Oracle** — https://dealbaek89.github.io/daily-prophecy-oracle/
  Daily pop prophecy card with lucky number, colour, power hour, action and K-fortune whisper.

## In the workshop

I Ching Coin

## Layout

| Path | What it is |
| --- | --- |
| `/index.html` | Hub / directory page |
| `/korean-saju-oracle/` | Saju calculator (`index.html`, `saju.js` engine, `readings.js` copy) |
| `/korea-tax-refund/` | Korean tax & 3.3% refund calculator (single-file HTML + inline JS) |
| `/daily-prophecy-oracle/` | Daily prophecy generator (single-file HTML + inline JS) |
| `/assets/` | Favicon and social preview images (`og-hub.png`, `og-saju.png`, `og-tax.png`, `og-prophecy.png`) |
| `/ads.txt` | AdSense authorisation (`pub-6324500821646919`) |
| `/robots.txt`, `/sitemap.xml` | Crawler files |

Static HTML, no build step. Served by GitHub Pages from `main` / root.
