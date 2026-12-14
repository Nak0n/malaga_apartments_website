# Apartament El Faro / Mijas Costa - Website

Bilingual static website for the El Faro holiday apartment in Mijas Costa on the Costa del Sol, hosted on GitHub Pages (`www.costagolfstay.com`). Built with vanilla HTML, CSS, and JavaScript, with no build step or external dependencies.

## Features

- **Bilingual (PL / EN):** Polish version at the root (`index.html`) and English version under `en/index.html`, with a language switcher and clean URL handling for both web servers and local `file://` browsing.
- **Top Banner Slideshow:** Configurable full-width photo carousel (`data-photos` and `data-interval`) with autoplay, pause-on-hover, arrow controls, dot indicators, and touch swipe support.
- **Filterable Gallery & Album Lightbox:** Category filters and multi-photo albums that open in a modal lightbox supporting keyboard navigation (`Escape`, `ArrowLeft`, `ArrowRight`) and horizontal touch swipe.
- **Local Area Guide:** Sections covering the apartment (120 m2, 3 bedrooms, 2 bathrooms), nearby towns and amenities, beaches, golf courses, padel clubs, day trips, and contact information.
- **Responsive Layout:** Mobile-friendly navigation with a hamburger menu.

## Project Structure

- `index.html` - Polish landing page
- `en/index.html` - English landing page
- `styles.css` - Shared styles for both language versions
- `app.js` - Interactive behavior (mobile menu, banner slideshow, gallery filters, album lightbox, clean URLs)
- `images/` - Photo assets organized by category (`banner/`, `living-room/`, `terrace/`, `bedrooms/`, `area/`, `thumbs/`) and touch/favicon PNGs
- `favicon.svg` - SVG favicon
- `CNAME` - GitHub Pages custom domain configuration (`www.costagolfstay.com`)
- `GEMINI.md` - Project typography and punctuation guidelines

## Running Locally

Because the site uses static files with no build pipeline, you can open `index.html` (or `en/index.html`) directly in a browser, or serve the repository root with any static HTTP server, for example:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000/` for Polish or `http://localhost:8000/en/` for English.
