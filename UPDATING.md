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
