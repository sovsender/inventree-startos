import { utils } from '@start9labs/start-sdk'
import { sdk } from './sdk'

export const uiPort = 80
export const apiPort = 8000
export const dbName = 'inventree'
export const dbUser = 'inventree'
export const adminUsername = 'admin'

export const dataDir = '/home/inventree/data'
export const venvDir = '/home/inventree/venv'
export const importDir = 'import'
export const importDbFile = `${importDir}/db.psql.bin.gz`
export const importMediaFile = `${importDir}/media.tar.gz`
export const importPluginsFile = `${importDir}/plugins.txt`
export const importSecretFile = `${importDir}/secret_key.txt`

export const genSecret = () =>
  utils.getDefaultString({ charset: 'a-z,A-Z,0-9', len: 32 })

export const appMounts = () =>
  sdk.Mounts.of()
    .mountVolume({
      volumeId: 'main',
      subpath: null,
      mountpoint: dataDir,
      readonly: false,
    })
    .mountVolume({
      volumeId: 'venv',
      subpath: null,
      mountpoint: venvDir,
      readonly: false,
    })

// The plugin virtualenv lives on its own volume so plugins survive updates. It
// is rebuilt when the image's Python changes.
export const prepareScript = `
set -e
cd /home/inventree
env -u INVENTREE_PY_ENV ./init.sh true
want=$(/usr/local/bin/python -c 'import sys;print("%d.%d"%sys.version_info[:2])')
if [ "$(cat ${venvDir}/.python 2>/dev/null)" != "$want" ]; then
  find ${venvDir} -mindepth 1 -delete
  /usr/local/bin/python -m venv --system-site-packages ${venvDir}
  echo "$want" > ${venvDir}/.python
fi
`

// Applies an uploaded backup. Runs only while an import is pending.
export const importScript = `
set -eo pipefail
cd ${dataDir}
test -f ${importDbFile}
test -f ${importMediaFile}
gzip -t ${importDbFile}
tar -tzf ${importMediaFile} > /dev/null
if [ -f ${importPluginsFile} ]; then cp ${importPluginsFile} plugins.txt; fi
if [ -f ${importSecretFile} ]; then cp ${importSecretFile} secret_key.txt; fi
PGPASSWORD="$INVENTREE_DB_PASSWORD" psql -v ON_ERROR_STOP=1 -h 127.0.0.1 -U "$INVENTREE_DB_USER" -d "$INVENTREE_DB_NAME" -c 'DROP SCHEMA public CASCADE; CREATE SCHEMA public;'
# Not "manage.py dbrestore": it keeps ownership, and the source server's
# database role does not exist here
gunzip -c ${importDbFile} > /tmp/import.dump
PGPASSWORD="$INVENTREE_DB_PASSWORD" pg_restore -h 127.0.0.1 -U "$INVENTREE_DB_USER" -d "$INVENTREE_DB_NAME" --no-owner --no-privileges --single-transaction --exit-on-error /tmp/import.dump
rm /tmp/import.dump
cd /home/inventree/src/backend/InvenTree
python manage.py mediarestore --noinput --uncompress -I ${dataDir}/${importMediaFile}
`

// Same marker file InvenTree itself uses, so it does not reinstall a second time.
// A failed download (no internet) must not stop the server from starting.
export const pluginScript = `
cd ${dataDir}
[ -f plugins.txt ] || exit 0
hash=$(sha256sum plugins.txt | cut -d' ' -f1)
[ "$(cat ${venvDir}/.inventree_plugins_hash 2>/dev/null)" = "$hash" ] && exit 0
if ${venvDir}/bin/python -m pip install --disable-pip-version-check -U -r plugins.txt; then
  printf %s "$hash" > ${venvDir}/.inventree_plugins_hash
else
  echo "WARNING: plugin installation failed; it will be retried on the next start"
fi
`

export const adminPython = `
import os
from django.contrib.auth import get_user_model
User = get_user_model()
user, _ = User.objects.get_or_create(username=os.environ["ADMIN_NAME"])
user.is_staff = True
user.is_superuser = True
user.is_active = True
user.set_password(os.environ["ADMIN_PASS"])
user.save()
# InvenTree's signal does not create this under "manage.py shell"; login needs it
from users.models import UserProfile
UserProfile.objects.get_or_create(user=user)
`

export const appEnv = (dbPassword: string): Record<string, string> => ({
  PATH: `${venvDir}/bin:/root/.local/bin:/usr/local/bin:/usr/local/sbin:/usr/sbin:/usr/bin:/sbin:/bin`,
  INVENTREE_DB_ENGINE: 'postgresql',
  INVENTREE_DB_NAME: dbName,
  INVENTREE_DB_USER: dbUser,
  INVENTREE_DB_PASSWORD: dbPassword,
  INVENTREE_DB_HOST: '127.0.0.1',
  INVENTREE_DB_PORT: '5432',
  INVENTREE_CACHE_ENABLED: 'True',
  INVENTREE_CACHE_HOST: '127.0.0.1',
  INVENTREE_CACHE_PORT: '6379',
  INVENTREE_PLUGINS_ENABLED: 'True',
  INVENTREE_AUTO_UPDATE: 'False',
  INVENTREE_LOG_LEVEL: 'WARNING',
})

// continouous-stock-adjustment 0.3 records history with a model InvenTree 1.7
// removed. Rewrite that block with InvenTree's own API. Does nothing when the
// plugin is absent or no longer uses the model.
export const patchPython = String.raw`
import glob, re
for path in glob.glob("${venvDir}/lib/python*/site-packages/continouous_stock_adjustment/views.py"):
    src = open(path).read()
    if "StockItemTracking" not in src:
        continue
    new = """with item.tracking_event(
                        StockHistoryCode.STOCK_REMOVE,
                        request.user,
                        deltas={'removed': float(to_remove)},
                        notes=f'Removed via barcode scan: {barcode}',
                        quantity=float(new_quantity),
                    ):
                        item.save()

                    """
    out, n = re.subn(r"item\.save\(\)\s*# Create tracking entry.*?(?=# Check if stock item is now empty)", lambda m: new, src, flags=re.S)
    out = out.replace("import StockItem, StockItemTracking", "import StockItem")
    if n != 1 or "StockItemTracking" in out:
        print("WARNING: the scan plugin changed; it was not patched")
        continue
    compile(out, path, "exec")
    open(path, "w").write(out)
    print("Patched the scan plugin for this InvenTree version")
`

// Used by the Print Labels action. Mirrors ReportTemplate.render, with the
// template's "skip=N" replaced for this printout only.
export const labelPython = String.raw`
import json, os, re
from django.template import engines
from weasyprint import HTML
from part.models import Part
from report.models import ReportTemplate
from report.fetcher import InvenTreeURLFetcher

def result(value):
    print("RESULT:" + json.dumps(value))

def main():
    req = json.loads(os.environ["LABEL_REQUEST"])
    sheets = ReportTemplate.objects.filter(enabled=True, model_type="part", merge=True)
    parts = Part.objects.exclude(IPN="").exclude(IPN=None).order_by("IPN")
    if req["op"] == "choices":
        return result({
            "templates": {str(t.pk): t.name for t in sheets},
            "parts": {str(p.pk): f"{p.IPN} - {p.name}" for p in parts},
        })
    template = sheets.get(pk=int(req["template"]))
    by_ipn = {p.IPN.upper(): p for p in parts}
    chosen = list(parts.filter(pk__in=[int(i) for i in req["parts"]]))
    for token in re.split(r"[,\s]+", (req.get("numbers") or "").strip().upper()):
        if not token:
            continue
        if token in by_ipn:
            chosen.append(by_ipn[token])
            continue
        ends = token.split("-")
        if len(ends) == 2 and ends[0] in by_ipn and ends[1] in by_ipn:
            found = [p for k, p in sorted(by_ipn.items()) if ends[0] <= k <= ends[1]]
            if found:
                chosen.extend(found)
                continue
        return result({"error": f"Unknown part number or range: {token}"})
    items = [p for p in chosen for _ in range(int(req["copies"]))]
    if not items:
        return result({"error": "Choose at least one part"})
    if len(items) > 300:
        return result({"error": "At most 300 labels at a time"})
    source = template.get_template_content()
    source = re.sub(r"with skip=\d+", "with skip=%d" % int(req["used"]), source)
    contexts = [template.get_plugin_context(p, p.report_context()) for p in items]
    context = {**template.base_context(), **template.get_report_context(), "instances": contexts}
    html = engines["django"].from_string(source).render(context)
    HTML(string=html, url_fetcher=InvenTreeURLFetcher()).write_pdf(req["output"])
    result({"count": len(items)})

main()
`
