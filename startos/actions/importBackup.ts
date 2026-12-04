import { types as T } from '@start9labs/start-sdk'
import { mkdir, rm } from 'fs/promises'
import { storeJson } from '../fileModels/store.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'
import {
  importDbFile,
  importDir,
  importMediaFile,
  importPluginsFile,
  importSecretFile,
} from '../utils'

const dir = sdk.volumes.main.subpath(importDir)
const upload = (effects: T.Effects, path: string) =>
  sdk.prepareUpload(effects, { volume: 'main', path })

const inputSpec = async ({ effects }: { effects: T.Effects }) => {
  await mkdir(dir, { recursive: true })
  return sdk.InputSpec.of({
    database: sdk.Value.file({
      name: i18n('Database backup'),
      uploadId: await upload(effects, importDbFile),
      extensions: ['.psql.bin.gz'],
      required: true,
    }),
    media: sdk.Value.file({
      name: i18n('Media backup'),
      uploadId: await upload(effects, importMediaFile),
      extensions: ['.tar.gz'],
      required: true,
    }),
    plugins: sdk.Value.file({
      name: i18n('Plugin list (plugins.txt)'),
      uploadId: await upload(effects, importPluginsFile),
      extensions: ['.txt'],
      required: false,
    }),
    secretKey: sdk.Value.file({
      name: i18n('Secret key (secret_key.txt)'),
      uploadId: await upload(effects, importSecretFile),
      extensions: ['.txt'],
      required: false,
    }),
  })
}

export const importBackup = sdk.Action.withInput(
  'import-backup',
  async () => ({
    name: i18n('Import InvenTree Backup'),
    description: i18n(
      'Load a database and media backup made with "invoke backup" on another InvenTree server',
    ),
    warning: i18n(
      'This replaces all InvenTree data on this server, including user accounts. It is applied on the next start.',
    ),
    allowedStatuses: 'only-stopped',
    group: null,
    visibility: 'enabled',
  }),
  inputSpec,
  async () => null,
  async ({ effects, input }) => {
    // Drop optional files left over from an earlier upload
    if (!input.plugins) await rm(`${dir}/plugins.txt`, { force: true })
    if (!input.secretKey) await rm(`${dir}/secret_key.txt`, { force: true })
    await rm(sdk.volumes.main.subpath('pre-import.dump'), { force: true })
    await storeJson.merge(effects, { importPending: true })
    return {
      version: '1',
      title: i18n('Backup uploaded'),
      message: i18n('Start InvenTree to apply the backup.'),
      result: null,
    }
  },
)
