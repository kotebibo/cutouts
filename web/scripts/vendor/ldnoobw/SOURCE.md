# Vendored: LDNOOBW English word list

"List of Dirty, Naughty, Obscene, and Otherwise Bad Words", English list (`en`), used by `scripts/mask-names.mjs`
as a second, whole-word check after obscenity (see ../obscenity/SOURCE.md). It runs only in the data step.

- Source: https://github.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words (file `en`)
- Raw file: https://raw.githubusercontent.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words/master/en
- Last commit touching `en`: 4638b970cb8d9d82789564fcba1f4a1eb508ff1a (2020-07-13)
- SHA-256 of en.txt as vendored: af851ecef1d5f212caba17339b12ac39cc2fef7d78c74876f67237644fcee8bd
- Licence: Creative Commons Attribution 4.0 International (LICENSE in this folder). Attribution: Shutterstock, Inc. and
  the LDNOOBW contributors.
- Fetched: 2026-12-04. Unchanged (403 lines).

How it is used: a name is masked when one of its words, or a run of its words, equals a list entry. It is never
matched inside a longer word, so it cannot hide harmless names that merely contain a short entry.
Run-together and leetspeak forms are left to obscenity.

Entries skipped in `scripts/mask-names.mjs` (they matched harmless or non-explicit meme names in the 2 Dec data):
scat, poof, big black, twinkie, escort, butt, viagra.
