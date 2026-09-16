# Raw assets — not deployed

Source images land here before optimization (SRS §20.3):

    assets/raw/[slug]/      → work covers and in-body images
    assets/raw/photography/ → gallery source images

Run `pnpm images` to produce optimized output in `public/` and regenerate
`content/photography/gallery.json` dimensions + placeholders.

This directory is git-ignored. Only the optimized output is committed.
