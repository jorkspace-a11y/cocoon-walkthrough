# Cocoon opening

The 5182 landing site now opens at index.html. The Elegant Cocoon tour lives at elegant.html and its logo returns to the opening. The 312 frames are under aerial. Root-level photos, views, films and local fonts are served with the compiled opening files.

Rebuild from landing using npm ci and npm run build. Copy dist/index.html to the repository root and dist/opening/* to opening/. Serve the repository root over HTTP. The build leaves the relative font stylesheet in place because it lives at the site root.

## Cloudflare Pages

A push to `main` runs [Publish Cocoon](https://github.com/jorkspace-a11y/cocoon-walkthrough/actions/workflows/cloudflare.yml). The workflow tests and builds `landing/`, stages public assets with `python landing/stage-pages.py --dist <new-directory>`, and compresses the Kokoon video for Pages. It then publishes to [Cocoon](https://k-club-cocoon.pages.dev/) and checks that `revision.txt` matches the pushed commit. The production environment is restricted to `main`. Rerun the workflow on the latest main commit after a transient failure.

Edit the home page in `landing/src`. The root index and opening bundles are for the separate GitHub Pages copy. The standalone model lives at `model/index.html`. Check `src/quote.ts` if K-Club changes the price schedule or its listing markup.

## Investment enquiries

The Cocoon form posts JSON to `/api/investment-details`. GitHub Pages uses the production Cloudflare URL for this request. The Pages worker validates the form and sends it to [K-Club Ubud](https://cocoon.kclububud.com/#form) at the same path, with only the listed campaign parameters. It never logs contact details. The footer opens a separate, empty WhatsApp chat with Kibarer Property at +62 877-0015-1000.

Run `npm test` from landing for phone parsing, campaign links and mocked worker tests. A static local server has no submission handler. Intercept POSTs during browser tests to keep test data out of K-Club’s inbox. Deployment checks the GitHub Pages browser preflight without sending a lead. Include `[refresh-check]` in the main commit message to refresh the existing check preview from the same build.
