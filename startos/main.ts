import { T } from '@start9labs/start-sdk'
import { rm } from 'fs/promises'
import { primaryUrl } from './actions/setPrimaryUrl'
import { storeJson } from './fileModels/store.json'
import { i18n } from './i18n'
import { sdk } from './sdk'
import {
  adminPython,
  adminUsername,
  apiPort,
  appMounts,
  dataDir,
  dbName,
  dbUser,
  importDir,
  importScript,
  pluginScript,
  prepareScript,
  uiPort,
  venvDir,
} from './utils'

const getSmtpEnv = async (
  effects: T.Effects,
): Promise<Record<string, string>> => {
  const smtp = await storeJson.read((s) => s.smtp).const(effects)
  if (!smtp || smtp.selection === 'disabled') return {}
  let creds: T.SmtpValue | null = null
  if (smtp.selection === 'system') {
    creds = await sdk.getSystemSmtp(effects).const()
    if (creds && smtp.value.customFrom)
      creds = { ...creds, from: smtp.value.customFrom }
  } else if (smtp.selection === 'custom') {
    const { host, from, username, password, security } =
      smtp.value.provider.value
    creds = {
      host,
      port: Number(security.value.port),
      from,
      username,
      password: password ?? null,
      security: security.selection,
    }
  }
  if (!creds) return {}
  return {
    INVENTREE_EMAIL_HOST: creds.host,
    INVENTREE_EMAIL_PORT: String(creds.port),
    INVENTREE_EMAIL_USERNAME: creds.username,
    INVENTREE_EMAIL_PASSWORD: creds.password ?? '',
    INVENTREE_EMAIL_SENDER: creds.from,
    INVENTREE_EMAIL_TLS: creds.security === 'starttls' ? 'True' : 'False',
    INVENTREE_EMAIL_SSL: creds.security === 'tls' ? 'True' : 'False',
  }
}

export const main = sdk.setupMain(async ({ effects }) => {
  console.info(i18n('Starting InvenTree!'))

  const dbPassword = await storeJson.read((s) => s.dbPassword).const(effects)
  if (!dbPassword) throw new Error('Database password is missing')
  // A new password restarts the service so the oneshot below applies it
  await storeJson.read((s) => s.adminPassword).const(effects)
  const { adminPassword, adminPasswordPending, importPending } =
    (await storeJson.read().once())!

  // Every address the user has enabled, so Django accepts requests on each
  const addresses = await sdk.host
    .getOwn(effects, 'ui', (host) =>
      Object.values(host?.bindings ?? {})
        .flatMap((b) => Object.values(b.interfaces))
        .find((i) => i.id === 'ui')
        ?.addressInfo.nonLocal.format(),
    )
    .const()
  const urls = (addresses ?? []).map((a) => new URL(a))
  const siteUrl = await primaryUrl.bestUsable(effects).const()

  const env: Record<string, string> = {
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
    INVENTREE_GUNICORN_WORKERS: '2',
    INVENTREE_BACKGROUND_WORKERS: '2',
    INVENTREE_USE_X_FORWARDED_PROTO: 'True',
    INVENTREE_ALLOWED_HOSTS: [
      ...new Set(['localhost', '127.0.0.1', ...urls.map((u) => u.hostname)]),
    ].join(','),
    INVENTREE_TRUSTED_ORIGINS: [
      ...new Set(['http://localhost', ...urls.map((u) => u.origin)]),
    ].join(','),
    ...(siteUrl ? { INVENTREE_SITE_URL: new URL(siteUrl).origin } : {}),
    ...(await getSmtpEnv(effects)),
  }

  const appSub = (name: string) =>
    sdk.SubContainer.of(effects, { imageId: 'inventree' }, appMounts(), name)
  const serverSub = appSub('server-sub')
  const workerSub = appSub('worker-sub')
  const postgresSub = sdk.SubContainer.of(
    effects,
    { imageId: 'postgres' },
    sdk.Mounts.of().mountVolume({
      volumeId: 'db',
      subpath: null,
      mountpoint: '/var/lib/postgresql',
      readonly: false,
    }),
    'postgres-sub',
  )
  const sh = (script: string) => ({
    command: ['bash', '-c', script] as [string, ...string[]],
    env,
    cwd: '/home/inventree',
  })

  return sdk.Daemons.of(effects)
    .addDaemon('postgres', {
      subcontainer: postgresSub,
      exec: {
        command: sdk.useEntrypoint(['-c', 'listen_addresses=127.0.0.1']),
        env: {
          POSTGRES_USER: dbUser,
          POSTGRES_DB: dbName,
          POSTGRES_PASSWORD: dbPassword,
          PGDATA: '/var/lib/postgresql/data',
        },
      },
      ready: {
        display: null,
        fn: async () => {
          const res = await postgresSub.exec([
            'pg_isready',
            '-h',
            '127.0.0.1',
            '-U',
            dbUser,
          ])
          return res.exitCode === 0
            ? { result: 'success', message: null }
            : { result: 'loading', message: '' }
        },
      },
      requires: [],
    })
    .addDaemon('redis', {
      subcontainer: sdk.SubContainer.of(
        effects,
        { imageId: 'redis' },
        null,
        'redis-sub',
      ),
      exec: {
        command: [
          'redis-server',
          '--bind',
          '127.0.0.1',
          '--save',
          '',
          '--appendonly',
          'no',
        ],
      },
      ready: {
        display: null,
        fn: () =>
          sdk.healthCheck.checkPortListening(effects, 6379, {
            successMessage: '',
            errorMessage: '',
          }),
      },
      requires: [],
    })
    .addOneshot('prepare', {
      subcontainer: serverSub,
      exec: sh(prepareScript),
      requires: [],
    })
    .addOneshot('import', {
      subcontainer: serverSub,
      exec: {
        fn: async (sub) => {
          if (!importPending) return null
          await sub.execFail(['bash', '-c', importScript], {
            env,
            cwd: dataDir,
            timeout: null,
          })
          await rm(sdk.volumes.main.subpath(importDir), {
            recursive: true,
            force: true,
          })
          await storeJson.merge(effects, { importPending: false })
          return null
        },
      },
      requires: ['prepare', 'postgres', 'redis'],
    })
    .addOneshot('plugins', {
      subcontainer: serverSub,
      exec: sh(pluginScript),
      requires: ['import'],
    })
    .addOneshot('migrate', {
      subcontainer: serverSub,
      exec: sh('set -e; invoke migrate; invoke static'),
      requires: ['plugins'],
    })
    .addOneshot('admin', {
      subcontainer: serverSub,
      exec: {
        fn: async (sub) => {
          if (!adminPasswordPending || !adminPassword) return null
          await sub.execFail(
            ['python', 'manage.py', 'shell', '-c', adminPython],
            {
              env: {
                ...env,
                ADMIN_NAME: adminUsername,
                ADMIN_PASS: adminPassword,
              },
              cwd: '/home/inventree/src/backend/InvenTree',
              timeout: null,
            },
          )
          await storeJson.merge(effects, { adminPasswordPending: false })
          return null
        },
      },
      requires: ['migrate'],
    })
    .addDaemon('server', {
      subcontainer: serverSub,
      exec: {
        command: [
          `${venvDir}/bin/python`,
          '-m',
          'gunicorn',
          '-c',
          './gunicorn.conf.py',
          'InvenTree.wsgi',
          '-b',
          `127.0.0.1:${apiPort}`,
          '--chdir',
          '/home/inventree/src/backend/InvenTree',
        ],
        env,
        cwd: '/home/inventree',
      },
      ready: {
        display: i18n('Server'),
        gracePeriod: 120_000,
        fn: () =>
          sdk.healthCheck.checkPortListening(effects, apiPort, {
            successMessage: i18n('The server is ready'),
            errorMessage: i18n('The server is not ready'),
          }),
      },
      requires: ['admin'],
    })
    .addDaemon('worker', {
      subcontainer: workerSub,
      exec: {
        command: ['invoke', 'worker'],
        env,
        cwd: '/home/inventree',
      },
      ready: {
        display: i18n('Background Worker'),
        gracePeriod: 180_000,
        fn: async () => {
          const res = await workerSub.exec(['invoke', 'worker-health'], {
            env,
            cwd: '/home/inventree',
          })
          return res.exitCode === 0
            ? {
                result: 'success',
                message: i18n('The background worker is running'),
              }
            : {
                result: 'loading',
                message: i18n('Waiting for the background worker'),
              }
        },
      },
      requires: ['server'],
    })
    .addDaemon('proxy', {
      subcontainer: sdk.SubContainer.of(
        effects,
        { imageId: 'caddy' },
        sdk.Mounts.of()
          .mountVolume({
            volumeId: 'main',
            subpath: null,
            mountpoint: '/var/www/data',
            readonly: true,
          })
          .mountAssets({ subpath: null, mountpoint: '/etc/inventree' }),
        'proxy-sub',
      ),
      exec: {
        command: [
          'caddy',
          'run',
          '--config',
          '/etc/inventree/Caddyfile',
          '--adapter',
          'caddyfile',
        ],
      },
      ready: {
        display: i18n('Web Interface'),
        fn: () =>
          sdk.healthCheck.checkPortListening(effects, uiPort, {
            successMessage: i18n('The web interface is ready'),
            errorMessage: i18n('The web interface is not ready'),
          }),
      },
      requires: ['server'],
    })
})
