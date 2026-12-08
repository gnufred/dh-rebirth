# DH Rebirth

## Stack and code

- Use Node 24, npm, JavaScript ES modules, Svelte 5 runes, SvelteKit 3 with the static adapter, Vite 8, and plain CSS. Search uses MiniSearch. Character and encounter files use YAML.
- Write lean, clean, human-readable code. Reuse existing modules and components and reduce complexity as features grow.
- Organize code around how people use the app. Keep routes in src/routes/, feature logic and components in src/lib/, and content processing in scripts/. Keep English and French behavior in sync.

## Content and publishing

- Use content/srd.json for linked, individually cited Daggerheart SRD 2.0 records. Keep guide text and working translations in content/. See [Content and artwork licenses](CONTENT-LICENSE.md).
- Build with npm run build. Source data, search indexes, site notices, and the static HTML are generated from the checked-in public inputs. User YAML and portraits are opened locally by the browser.
- Keep publisher book text, official campaign adaptations, playtest material, private source vaults, and user files outside the public checkout. GitHub Pages deploys only the public branch. Use npm run verify:public to check the built artifact.

## Checks and tests

| Command | Coverage |
| --- | --- |
| npm run lint | ESLint for JavaScript and Svelte and Stylelint for CSS. |
| npm run check | Svelte compiler and project diagnostics after a build. |
| npm test | Small, fast Node tests for YAML, character progression, encounter rules, and bilingual search. |
| npm run test:full | Integration checks for the generated public catalogue and tools after a build. |
| npm run test:browser | Playwright sessions across desktop, laptop, and phone layouts after a build. Install Chromium with npx playwright install chromium if needed. |
| npm run lint:html | Validates the prerendered pages in build/. |

Keep the core suite small. Extend an existing case when it covers the same behavior. Test observable input and output contracts, with a browser only for features such as keyboard navigation, layout, or file pickers.

## Artwork

- Install cwebp and run npm run art:convert -- /path/to/image.png catalogue-id. Keep the master image outside static/ and review both outputs.
- Store WebP illustrations under static/art/ using the catalogue ID. Full images are 620 pixels wide and thumbnails end in -thumb.webp at 132 pixels wide. Mixed ancestry portraits use static/art/mixed/ with ancestry IDs in sorted order. Shared placeholders live in static/art/placeholders/.
- Rebuild after adding artwork and check the gallery and thumbnail in the browser.
