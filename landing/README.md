# Cocoon opening

The 5182 landing site now opens at index.html. The Elegant Cocoon tour lives at elegant.html and its logo returns to the opening. The 312 frames are under aerial. Root-level photos, views, films and local fonts are served with the compiled opening files.

Rebuild from landing using npm ci and npm run build. Copy dist/index.html to the repository root and dist/opening/* to opening/. Serve the repository root over HTTP. The build leaves the relative font stylesheet in place because it lives at the site root.

## Cloudflare Pages

A push to `main` runs [Publish Cocoon](https://github.com/jorkspace-a11y/cocoon-walkthrough/actions/workflows/cloudflare.yml). The workflow tests and builds `landing/`, stages public assets with `python landing/stage-pages.py --dist <new-directory>`, and compresses the Kokoon video for Pages. It then publishes to [Cocoon](https://k-club-cocoon.pages.dev/) and checks that `revision.txt` matches the pushed commit. The production environment is restricted to `main`. Rerun the workflow on the latest main commit after a transient failure.

Edit the home page in `landing/src`. The root index and opening bundles are for the separate GitHub Pages copy. The standalone model lives at `model/index.html`. The enquiries go to Meta Pacific. Check `src/quote.ts` if K-Club changes the price schedule or its listing markup.
