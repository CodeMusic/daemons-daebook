# daemons-daebook: working agreement

DAEBOOK, the daemons' own social app: one app, one switch, two sides. **OFF THE CLOCK** is their lives (friends they
made); **ON THE CLOCK** is their work (colleagues they were given). Part of DAEMONS; sessions are rooted in
`~/Projects/DAEMONS`. The design is DAEMONS `docs/superpowers/specs/2026-12-14-daebook-design.md` and its plan
`docs/superpowers/plans/2026-12-14-daebook.md`: read the stage your task names.

- **Public.** Nothing personal, no key, no secret, no network or machine name. The site's address is given at build
  time (`EXPO_PUBLIC_DAEBOOK_SITE`) or typed on ME, never committed.
- **The app talks only to the site's `/api/daebook`**, and to `/api/apps/signin` and `/signout` for a member's sign-in
  (DAEBOOK's own app token, kept in the keychain; never the password). Every answer has already passed the site's filter (`visible()`
  in daemons-eudaimonia `src/daebook.ts`). The app never decides what a visitor may see, and never asks for more.
- **The two sides never mix**, and friends never come from work. No list is ranked by anyone's work.
- **A model only fills words**, on the site and the hub. Nothing in this app calls a model.
- `app/data/` and `app/vendor/` are copied from daemons-companion by `tools/copy_daemons.py`; never edit the copies.
- **[LAYOUT.md](LAYOUT.md) is the map.** Keep it true in the same commit as any folder change.
- Tickets are the companion's `C-` ids in Redmine (until the user gives DAEBOOK a project of its own). `TODO.md` is
  their mirror: never edit a ticket row by hand.
- DAEMONS is said DAY-mons: anything spoken goes through `sayable()` (`app/vendor/companion/say.ts`). Never write the
  word it is mistaken for. Every word a person reads is DRAFT until the user approves it.

Checks, from `app/`: `npm test` and `npm run check`, both clean before a commit. From the root:
`python3 tools/copy_daemons.py --check` where the companion is checked out.
