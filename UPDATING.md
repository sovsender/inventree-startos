# Updating the upstream version

## InvenTree

Current pin: `inventree` image in `startos/manifest/index.ts`.

```bash
gh release view -R inventree/InvenTree --json tagName -q .tagName
```

Set `dockerTag` to `inventree/inventree:<tag>`. Compare upstream's `contrib/container/docker-compose.yml`, `Caddyfile` and `init.sh` with this package (`assets/Caddyfile`, `startos/utils.ts`).

## Scan plugin patch

`patchPython` in `startos/utils.ts` edits `continouous-stock-adjustment` on each start. After an InvenTree or plugin update, check the service log for `WARNING:` lines from `patch-plugins`, and that the plugin's `settings/` endpoint reports `scan_id_support: true`.

## Postgres, Redis, Caddy

Pins are in the same file. Stay on the major versions upstream's compose file uses; a Postgres major bump needs a migration.

## Releasing

1. Set `version` in `startos/versions/current.ts` and update `releaseNotes` in all five locales. A new InvenTree release is `<version>:0`; a packaging change that should reach users raises the revision after the colon. If `current.ts` carries a migration that does work, first move that version to its own file, as the packaging guide's `versions.md` describes.
2. Install the build on a test server and scan a test item.
3. Commit and push `master`.

The **Tag and Release** workflow skips versions already on the registry. Otherwise it tags, builds both architectures, creates the GitHub release and registers it. A pushed bump is offered to users right away. Keep `version` a quoted string literal; the workflow reads it from the file's text. To build without publishing, run the **Build** workflow on another branch.
