# Vendored: obscenity 0.4.6

Used by `scripts/mask-names.mjs` (called from `scripts/build_data.py`) to hide token names and symbols that contain
slurs or explicit terms before any name is written to `public/data/`. It runs only in the data step and is
never shipped to the browser.

- Package: obscenity 0.4.6, "Robust, extensible profanity filter."
- Source: https://github.com/jo3-l/obscenity (npm: https://www.npmjs.com/package/obscenity)
- Tarball: https://registry.npmjs.org/obscenity/-/obscenity-0.4.6.tgz
- npm shasum (verified against the download): 827bcbe47255594e7cfa96aeba1b960439390949
- npm integrity: sha512-pHk7kNN7j3L3zGhhGnwxjvXIGsPpLrcZl2r58fqWh/V/rH6b/dafscj2sMmAY+A/9/wPsocLmimgGk2DKeKsFQ==
- Licence: MIT, copyright Joseph Liu (see LICENSE.md in this folder)
- Fetched: 2026-12-04
- Kept: `dist/*.js`, `dist/index.mjs`, `package.json`, `LICENSE.md`. Removed: type declarations and source maps. Nothing edited.

Why this and not a plain word list: token names are often written as one run-together word in capitals.
Matching a plain list (for example LDNOOBW) word by word misses those, and matching it inside words hides harmless
names ("class", "grape", "Scunthorpe"). obscenity's English preset has patterns with word boundaries where needed,
a whitelist for those false positives, and handles leetspeak and repeated letters.

To update: download the new tarball, check its shasum against `npm view obscenity@<version> dist.shasum`, replace
`dist/`, `package.json` and `LICENSE.md`, and update this note.

Local adjustments live in `scripts/mask-names.mjs`, not in the vendored code. "$" and "@" and standalone numbers are
removed before matching, the phrase "scat" is dropped (it matched $CAT-style tickers), and "anusha" and "okyanus" are
whitelisted for "anus". They came from checking which terms matched in the 2 Dec data.
