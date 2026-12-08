# DH Rebirth

An independent, non-commercial Daggerheart-compatible reference and toolkit built with Svelte. Read the SRD 2.0 reference in English or French, plan a character, prepare and run an encounter, and explore mixed ancestries.

## Use DH Rebirth

[Open DH Rebirth](https://gnufred.github.io/dh-rebirth/)

Open **Learn & Play** for examples and quick rules explanations. Use **Library** to read SRD topics in order. **Ctrl+K** searches both languages. The interface follows your device’s light or dark theme.

- **Character Builder** plans levels 1 to 10. Open several YAML files or a folder to work in tabs. Open the folder containing a plan and its portrait to match them automatically, or attach a portrait with **Choose image**.
- **Encounter Manager** prepares adversaries, environments, and countdowns. Open **Try Raging River** for a worked scene. Download an encounter as YAML or save it through your browser’s file picker.
- **Mix Ancestries** compares two ancestries, combines their features, and previews the resulting portrait.

Files you open are read in the browser. Drafts and attached portraits are stored by the browser. Export YAML to keep a copy you can move to another device.

## Develop and build

Use Node 24 from .nvmrc and run npm ci. npm run dev starts the development preview. npm run build produces a complete static site in build/ using the checked-in SRD data. npm start previews that directory locally.

Install Git LFS before cloning to download the artwork. If a checkout contains artwork pointers, run git lfs pull. The Pages workflow downloads the artwork before building the static site.

Deploy build/ at the root of any static host. For a subpath, build with DH_BASE_PATH=/your-repository. In GitHub Pages settings, select **GitHub Actions** as the source. The workflow deploys the public branch using the site’s configured base path.

Canonical links always point to the corresponding GitHub Pages URL, including in builds for a mirror. Keep mirror pages crawlable so search engines can read those links. Use the sitemap from the primary site. [DH Rebirth sitemap](https://gnufred.dev/dh-rebirth/sitemap.xml)

See [AGENTS.md](AGENTS.md) for the development checks, publishing check, and artwork workflow.

## Licenses

Original code is available under the [MIT License](LICENSE). See [Content and artwork licenses](CONTENT-LICENSE.md) for Daggerheart attribution and the terms for artwork, fonts, and dependencies.
