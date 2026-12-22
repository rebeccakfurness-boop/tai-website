# TAI website

A static site built with [Eleventy](https://www.11ty.dev/), plus one small function that emails the contact form.

```bash
npm ci
npm start          # preview at http://localhost:8080
npm run build      # build into _site/ and list anything still missing
npm test           # contact form tests
```

## Where to edit

| To change | Edit |
| --- | --- |
| Home page text | top section of `src/index.njk` |
| Inner page text | `src/liability.md`, `src/claims.md`, etc. |
| Page title and meta description | `title` and `description` at the top of each page |
| Email, addresses, menu | `src/_data/site.json` |
| Forms & Downloads list | `src/_data/forms.json` |
| Colours | top of `src/assets/style.css` |

## Adding photos and PDFs

Placeholders disappear by themselves once the file exists. `npm run missing` lists what is outstanding.

- **Photos:** save in `src/images/` using the name in `src/_data/photos.json`, e.g. `hero.jpg`. Use images at least 1920px wide. Resizing and compression are automatic. Alt text is in the same JSON file: check that it still describes your photo.
- **PDFs:** save in `src/files/` using the filename in `src/_data/forms.json`. The Download button then switches on.

## Contact form

`api/contact.js` runs on Vercel and sends through [Resend](https://resend.com). It needs these environment variables:

- `RESEND_API_KEY`
- `CONTACT_FROM`: a sender on a domain verified in Resend, e.g. `TAI website <website@tai.co.nz>`
- `CONTACT_TO`: optional, defaults to `jonathong@tai.co.nz`

`npm start` does not run the function. Use `vercel dev` to try the form locally.

## Page addresses

Pages keep the addresses used by the previous WordPress site (solution pages are under `/services/`). Old document links redirect to the PDFs in `src/files/`: see `redirects` in `vercel.json`.
