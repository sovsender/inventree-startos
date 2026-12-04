import { types as T } from '@start9labs/start-sdk'
import { mkdir, rm } from 'fs/promises'
import { storeJson } from '../fileModels/store.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { appEnv, appMounts, labelPython } from '../utils'

const outputDir = 'labels'

// Runs InvenTree's own code in a throwaway container next to the running service
const django = async (effects: T.Effects, request: object) => {
  const dbPassword = (await storeJson.read((s) => s.dbPassword).once()) ?? ''
  const out = await sdk.SubContainer.withTemp(
    effects,
    { imageId: 'inventree' },
    appMounts(),
    'labels-sub',
    async (sub) =>
      sub.execFail(['python', 'manage.py', 'shell', '-c', labelPython], {
        env: {
          ...appEnv(dbPassword),
          INVENTREE_SITE_URL: 'http://localhost',
          LABEL_REQUEST: JSON.stringify(request),
        },
        cwd: '/home/inventree/src/backend/InvenTree',
        timeout: null,
      }),
  )
  const line = String(out.stdout)
    .split('\n')
    .find((l) => l.startsWith('RESULT:'))
  if (!line) throw new Error(i18n('InvenTree did not return a result'))
  const result = JSON.parse(line.slice('RESULT:'.length))
  if (result.error) throw new Error(result.error)
  return result
}

type Choices = {
  templates: Record<string, string>
  parts: Record<string, string>
}

const inputSpec = async ({ effects }: { effects: T.Effects }) => {
  const { templates, parts }: Choices = await django(effects, {
    op: 'choices',
  })
  const first = Object.keys(templates)[0]
  if (!first) throw new Error(i18n('There is no enabled label sheet for parts'))
  return sdk.InputSpec.of({
    template: sdk.Value.select({
      name: i18n('Label sheet'),
      default: first,
      values: templates,
    }),
    used: sdk.Value.number({
      name: i18n('Labels already used on the first sheet'),
      description: i18n('Counted left to right, top to bottom'),
      required: true,
      default: 0,
      min: 0,
      max: 29,
      integer: true,
    }),
    parts: sdk.Value.multiselect({
      name: i18n('Parts'),
      default: [],
      values: parts,
    }),
    numbers: sdk.Value.text({
      name: i18n('Or type part numbers'),
      description: i18n('For example: INV00001, INV00005-INV00012'),
      required: false,
      default: null,
    }),
    copies: sdk.Value.number({
      name: i18n('Copies of each'),
      required: true,
      default: 1,
      min: 1,
      max: 30,
      integer: true,
    }),
  })
}

export const printLabels = sdk.Action.withInput(
  'print-labels',
  async () => ({
    name: i18n('Print Labels'),
    description: i18n('Make a PDF of part labels to print'),
    warning: null,
    allowedStatuses: 'only-running',
    group: null,
    visibility: 'enabled',
  }),
  inputSpec,
  async () => null,
  async ({ effects, input }) => {
    // Labels nobody downloaded would otherwise pile up in backups
    await rm(sdk.volumes.main.subpath(outputDir), {
      recursive: true,
      force: true,
    })
    await mkdir(sdk.volumes.main.subpath(outputDir), { recursive: true })
    const path = `${outputDir}/labels-${Date.now()}.pdf`
    const { count } = await django(effects, {
      op: 'print',
      ...input,
      output: `/home/inventree/data/${path}`,
    })
    const id = await sdk.prepareDownload(effects, {
      volume: 'main',
      path,
      mime: 'application/pdf',
      filename: 'labels.pdf',
    })
    return {
      version: '1',
      title: i18n('Labels ready'),
      message: `${i18n('Print at actual size (100%). Labels:')} ${count}`,
      result: { type: 'file', value: id, delete: true },
    }
  },
)
