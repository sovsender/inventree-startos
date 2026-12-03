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
