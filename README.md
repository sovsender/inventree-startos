<p align="center">
  <img src="icon.svg" alt="InvenTree Logo" width="21%">
</p>

# InvenTree on StartOS

> Everything not listed in this document should behave the same as upstream InvenTree.
> If a feature, setting, or behavior is not mentioned here, the upstream
> documentation is accurate and fully applicable — see the Documentation section of
> `instructions.md` for links.

## Table of Contents

- [Image and Container Runtime](#image-and-container-runtime)
- [Volume and Data Layout](#volume-and-data-layout)
- [File Models](#file-models)
- [Dependencies](#dependencies)
- [Network Access and Interfaces](#network-access-and-interfaces)
- [Installation and First-Run Flow](#installation-and-first-run-flow)
- [Actions](#actions)
- [Tasks](#tasks)
- [Health Checks](#health-checks)
- [Backups and Restore](#backups-and-restore)
- [Limitations and Differences](#limitations-and-differences)

## Image and Container Runtime

Upstream images, unmodified, for x86_64 and aarch64: `inventree/inventree`, `postgres`, `redis`, `caddy`. Subcontainers: `postgres-sub`, `redis-sub` (no persistence), `server-sub` (gunicorn), `worker-sub` (django-q `qcluster`), `proxy-sub` (Caddy). Before the server starts, oneshots run in order: `prepare` (directories, config, plugin virtualenv), `import` (only when a backup was uploaded), `plugins` (installs `plugins.txt`), `migrate` (database migrations and static files), `patch-plugins` (patches the `continouous-stock-adjustment` 0.3 scan plugin, see Limitations and Differences), `admin` (applies a new admin password).

## Volume and Data Layout

| Volume | Contents |
|---|---|
| `main` | `/home/inventree/data`: media, static files, `config.yaml`, `secret_key.txt`, `plugins.txt`, backups made inside InvenTree |
| `db` | Postgres cluster |
| `venv` | Python environment holding installed plugins; rebuilt when needed |
| `startos` | `store.json` |

## File Models

- `store.json` (`startos` volume): database password, admin password, primary URL, SMTP choice, pending flags. Written by the package.
- `config.yaml` (`main`): copied from upstream's template once; hand edits survive. Environment variables set by the package take precedence.

## Dependencies

None.

## Network Access and Interfaces

One interface, `ui` (web app and REST API), served by Caddy on port 80; StartOS provides TLS. Postgres, Redis and gunicorn listen on loopback only. InvenTree accepts requests for the addresses enabled on the interface; the list updates when they change. IPv6 literal addresses are not supported.

## Installation and First-Run Flow

Run **Set Admin Password** (a critical task), start the service, and sign in as `admin`. To move an existing InvenTree here, see **Import InvenTree Backup**.

## Actions

- **Print Labels** (service running): makes a PDF from a part label sheet (a merged report template for parts) for the chosen parts or `IPN` ranges. "Labels already used" replaces the template's `skip=N` for that printout only.
- **Set Admin Password**: generates a password for `admin`, creating the account if needed. Safe to repeat; each run replaces the password and restarts a running service.
- **Set Primary URL**: the address used in links InvenTree creates.
- **Configure SMTP**: disabled, the StartOS system SMTP, or a custom server.
- **Import InvenTree Backup** (service stopped): takes the database (`.psql.bin.gz`) and media (`.tar.gz`) files from `invoke backup`, optionally `plugins.txt` and `secret_key.txt`. Destructive: replaces all data on the next start, including accounts and API tokens. If it fails, it is retried on each start. The action refuses damaged files. Before replacing anything, the current database is saved as `pre-import-<time>.dump` on the `main` volume (the newest three are kept, and backed up).

## Tasks

**Set Admin Password**, critical, raised while no password has been generated.

## Health Checks

- **Server**: gunicorn is listening.
- **Background Worker**: InvenTree's `invoke worker-health` heartbeat.
- **Web Interface**: Caddy is listening.

## Backups and Restore

StartOS backups hold a `pg_dump` of the database plus the `main` and `startos` volumes. Plugins are reinstalled from `plugins.txt` after a restore, which needs internet access.

## Limitations and Differences

- The scan plugin `continouous-stock-adjustment` 0.3 is rewritten on each start to record stock history with InvenTree's current API. A plugin installed from the web page is patched at the next restart.
- Patch problems never stop the service; they are logged as `WARNING:` by `patch-plugins`.
- The same patch adds repeat protection, and applies such requests one at a time: a request to the plugin's `scan/` endpoint with a `scan_id` is applied at most once (the ID is kept in the part's metadata, last 500 per part), and a repeat returns the first result with `duplicate: true`. `settings/` then reports `scan_id_support: true`. Requests without a `scan_id` behave as before.
- The web page opens on phones: upstream blocks small screens by default, and the package sets `mobile_mode` to `allow-always`.
- The package keeps password ("basic") sign-in to the API on (`INVENTREE_AUTH_METHODS`), because the phone page needs it to fetch its token. Upstream turns it off in the `config.yaml` of new installations; the package's setting takes precedence over that file, and the admin center shows warning INVE-W18 for it.
- Single sign-on is not configured by the package.
- USB label printers and scanners attached to the server are not supported.
- Plugin installation needs internet access; if it fails the service still starts and retries next time.
- One web worker and two background workers (upstream's compose default is four each). The web worker handles four requests at once.
- A phone page lives at `/m/`: two static files (`assets/mobile/index.html` and `app.js`, no build step, no dependencies; the script is a separate file so the page can run under a strict Content-Security-Policy) that Caddy serves from the proxy's `/etc/inventree/mobile`, with a Content-Security-Policy that allows only its own script (`script-src 'self'`, set in the Caddyfile together with `nosniff` and no referrer), with its own manifest (`/m/manifest.webmanifest`, scope `/m/`) and pass-through service worker. It talks to InvenTree's own REST API with a token it fetches at sign-in (`/api/user/token/`, kept in the browser's local storage), so it adds no accounts and no permissions of its own; the web UI is unchanged. The main page lists parts below their low-stock level (`/api/part/?low_stock=true`) with a New part button; other pages cover search, categories, part pages (take, add, count, move, new stock entry with an optional supplier part and purchase price, set the low-stock level and maximum stock, edit the part) and new parts with starting stock. On screens at least 960 px wide the same page shows a sidebar (search, and the parts running low) beside the selected part, so it also works as a PC page. The edit sheet changes a part's name, description, category, picture and the switches active, purchaseable, consumable and locked, with `PATCH /api/part/<id>/`; the picture goes as a separate multipart `PATCH` after the browser shrinks it to at most 1600 px as a JPEG. Search lists inactive parts too, marked inactive, so a deactivated part can be found and reactivated; a part that is not purchaseable offers no new supplier part, because InvenTree only allows supplier parts for purchaseable parts. Locking does not block these edits: InvenTree only blocks changing a locked part's parameters and bill of materials, and deleting it. The part page keeps the stock total and the low and maximum levels at the top, with Stock, Suppliers and Prices tabs below (all data is fetched once; switching tabs only shows or hides panels, and the chosen tab survives a refresh after an edit but resets for another part); the category chip links to that category. After a save the page refreshes through the router (`render(true)`), so it redraws whatever page is open then, and the sidebar list is reloaded too. Category breadcrumbs walk the parent chain with one request per level, since the API gives only the parent's id. The Suppliers and Prices tabs list the part's supplier parts (`GET /api/company/part/?part=<id>&supplier_detail=true`) with their price breaks (`GET /api/company/price-break/?base_part=<id>`), and a price history taken from the part's stock entries that have a purchase price (`GET /api/stock/?part=<id>&has_purchase_price=true`, newest first, depleted entries included while InvenTree keeps them; entries removed on depletion are gone from it). The price is InvenTree's per-item price, so a pack price shows divided by the pack size; latest, lowest and highest use only entries in the currency of the newest one. **Price break** on a supplier part posts `quantity` and `price` to `/api/company/price-break/` without a currency, so the server default applies. There is no barcode scanning or location browsing, and the new-stock and new-part forms have no location field: the page puts new stock in the server's stock location when there is exactly one and leaves it without a location otherwise. The supplier list of the new-supplier-part form ends with New supplier…, which asks for a name (a supplier with that name already in the list is reused) and creates the company with `POST /api/company/` (`name`, `is_supplier: true`) before the supplier part. When the chosen supplier part has a pack size other than 1, the form asks whether the number is packs or individual items (individual items preselected) and sends `use_pack_size` accordingly: InvenTree rejects the request without the flag, and with packs it multiplies the quantity by the pack size and divides the price by it (so the price is per pack). A purchase price is sent without a currency, so InvenTree applies the server's default (`INVENTREE_DEFAULT_CURRENCY`, USD until changed in the web UI under Admin Center > Pricing); the package does not set it. A stock entry with a serial number offers only Move, because InvenTree answers take, add and count on a serialized item with success but changes nothing. A list cut at its limit (low stock 100, search 40, categories 100) says "Showing the first N of M" using the response's `count`. A bad id in the address (`#/part/abc`, a part that does not exist) shows "That part was not found" instead of the API's field message. Escape closes the top sheet. The page keeps the scroll position of each address it has shown (`scrollAt`, in memory, on `.app` in the wide layout or the window on a phone), and restores it when the browser's back or forward button, or the page's Back button, returns to that address; a link tapped in the page opens its target at the top. Taking stock refuses more than is on hand: upstream's `stock/remove/` accepts any amount and deletes the whole item when `delete_on_deplete` is set.
- To save memory, Python's garbage collector is told to skip everything loaded at startup (`gc.freeze()`), so the processes keep sharing it. The server runs with `gunicorn.startos.conf.py`, which extends upstream's `gunicorn.conf.py` and also sets `keepalive` above Caddy's two-minute idle limit (at gunicorn's default of 2 seconds, a reused connection could fail with a 502); the background worker runs `qcluster` directly instead of `invoke worker`.

---

## Quick Reference for AI Consumers

```yaml
package_id: 'inventree'
image: [inventree/inventree, postgres, redis, caddy]
architectures: [x86_64, aarch64]
subcontainers: [postgres-sub, redis-sub, server-sub, worker-sub, proxy-sub]
volumes: {main: /home/inventree/data, db: /var/lib/postgresql, venv: /home/inventree/venv, startos: store.json}
file_models: [store.json]
startos_managed_env_vars: [INVENTREE_DB_*, INVENTREE_CACHE_*, INVENTREE_ALLOWED_HOSTS, INVENTREE_TRUSTED_ORIGINS, INVENTREE_SITE_URL, INVENTREE_EMAIL_*, INVENTREE_PLUGINS_ENABLED, INVENTREE_AUTO_UPDATE, INVENTREE_FRONTEND_SETTINGS, INVENTREE_AUTH_METHODS, INVENTREE_LOG_LEVEL, INVENTREE_GUNICORN_WORKERS, INVENTREE_BACKGROUND_WORKERS, INVENTREE_USE_X_FORWARDED_PROTO]
dependencies: []
interfaces: {ui: 80}
actions: [print-labels, set-admin-password, set-primary-url, manage-smtp, import-backup]
tasks: [set-admin-password]
health_checks: [server, worker, proxy]
```
