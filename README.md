# komplete.chaos

A static photography portfolio inspired by cyanotype: Prussian blue, botanical impressions, filmstrips, and a GSAP chemical-wash transition.

## Development

Use Node 24 (`nvm use`) and Yarn Classic:

```sh
yarn install --frozen-lockfile
yarn dev
```

Open the `/gallery/` URL printed by Astro. The base path is intentional, including in development.

```sh
yarn run check
yarn build
yarn test
yarn playwright install chromium
yarn test:e2e
yarn preview
```

`yarn test` checks the generated `dist/` output, so run the build first. `yarn test:e2e` starts its own production preview and checks keyboard/focus behavior, image errors, reduced motion, mobile overflow, client navigation, and no-JavaScript access in Chromium. GitHub Actions performs these checks on pull requests into `cyanotype`. Pushes to `cyanotype` build and deploy to GitHub Pages; no assets are regenerated or overwritten.

Use `yarn run check`, not `yarn check`: Yarn Classic reserves the latter for its own dependency-integrity command.

## Visual editing with Pages CMS

The site needs no running CMS server, API key, or browser-side GitHub token. [Pages CMS](https://app.pagescms.org) provides a hosted editor and commits content and uploads to GitHub. Its repository access and any applicable service plan are managed separately in Pages CMS; configuration in this repository does not connect or authorize the service.

1. After this branch is pushed, sign in to Pages CMS with GitHub and authorize access to `kevintan250/gallery`.
2. Select this feature branch to edit the rebuild before it is merged. Select `cyanotype` for publishing after merge. Each branch reads its own `.pages.yml`.
3. Use **Photographic studies** to create collections, upload images, edit captions and image descriptions, and reorder photographs.
4. Give each collection a unique lowercase, hyphenated filename, such as `coastal.json`. A positive display order controls its position.
5. New collections default to **Draft**. Disable Draft when ready. Changes on `cyanotype` trigger the Pages deployment; changes on another branch do not publish the live site.
6. Use **Portfolio settings** to edit the title, hero, introduction, optional About copy, and optional public contact email.

The media field deliberately stores `/src/assets/photos/...` repository asset references, not final public URLs. Astro resolves these through its imported asset map and emits optimized, base-aware URLs. Do not paste these repository references directly into HTML. Uploads stay in the repository; there is no external media storage to configure.

Coastal and Forest still contain explicitly labeled sample images and sample editorial copy. Replace the images, alt descriptions, captions, and collection copy together, then disable **Show placeholder / sample notice**. About and contact are hidden until supplied.

## Architecture

- **Astro + strict TypeScript** prerender the homepage, collection pages, a 404, and a sitemap. React, Next.js, and PixiJS are not required.
- **Astro content collections** validate JSON data at build time. Missing images, empty collections, invalid filenames, and incomplete required copy fail the build rather than silently publishing broken pages.
- **Astro Picture / Sharp** create responsive AVIF and WebP variants at build time. Original uploads live in `src/assets/photos/`. The lightbox uses a WebP capped at 2400 pixels, without upscaling.
- **GSAP / ScrollTrigger** handle entrances, filmstrip developing, desktop botanical parallax, and the navigation wash. Astro's ClientRouter supplies navigation lifecycle events, route announcements, and history/scroll handling. Internal pages are prefetched as their links enter the viewport, so the wash reveals the next page as soon as it finishes covering rather than waiting on the network.
- **Accessible HTML first:** collections and full-size image links work without JavaScript. JavaScript enhances image links with a native modal dialog, focus restoration, Escape, and previous/next buttons and arrow keys. Motion responds to `prefers-reduced-motion`, including changes made during a visit. No scroll smoothing or scroll hijacking.
- **Pages CMS** describes editable JSON and upload paths in `.pages.yml`.
- **Self-hosted Syne and DM Mono** avoid third-party font requests.

Animation setup lives in `src/scripts/portfolio.ts`; the lightbox is in `src/scripts/lightbox.ts`. Revert GSAP matchMedia contexts and remove event listeners before route swaps. Asynchronous wash transitions settle cancelled animations so rapid navigation cannot leave an awaiting animation promise behind.

## Deployment

The production URL is `https://kevintan250.github.io/gallery/`. `astro.config.mjs` defines the origin and `/gallery` base; use `withBase()` / `collectionPath()` for site-owned links and public assets. Astro-generated image URLs already include the base.

GitHub Pages must use **GitHub Actions** as its source. `.github/workflows/deploy.yml` deploys only from `cyanotype`. Feature branches are not deployed to production, even when the workflow is manually dispatched. Configure `site` and `base` together if moving to a custom domain later.

## Remaining content decisions

- Replace the two placeholder studies with real photographs and intentional image ordering.
- Write the personal introduction and About text; add a contact email only if it should be public.
- Optionally replace the typographic social-card PNG with a real photograph; collection pages already use their first optimized image.
- Review the design with actual portrait and landscape photographs. Placeholder rectangles cannot establish final cropping or visual rhythm.

## References

- [Astro content-first architecture](https://docs.astro.build/en/concepts/why-astro/)
- [Astro images](https://docs.astro.build/en/guides/images/) and [navigation lifecycle](https://docs.astro.build/en/guides/view-transitions/)
- [GSAP responsive and reduced-motion contexts](https://gsap.com/docs/v3/GSAP/gsap.matchMedia()/)
- [Pages CMS configuration](https://pagescms.org/docs/configuration/)
