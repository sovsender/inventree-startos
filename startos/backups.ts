import { storeJson } from './fileModels/store.json'
import { sdk } from './sdk'
import { dbName, dbUser } from './utils'

// The venv volume is left out: plugins are reinstalled from plugins.txt.
export const { createBackup, restoreInit } = sdk.setupBackups(async () =>
  sdk.Backups.withPgDump({
    imageId: 'postgres',
    dbVolume: 'db',
    mountpoint: '/var/lib/postgresql',
    pgdataPath: '/data',
    database: dbName,
    user: dbUser,
    password: async () =>
      (await storeJson.read((s) => s.dbPassword).once()) ?? '',
  })
    .addVolume('main')
    .addVolume('startos'),
)
