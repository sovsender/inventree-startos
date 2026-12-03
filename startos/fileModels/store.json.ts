import { FileHelper, smtpShape, z } from '@start9labs/start-sdk'
import { sdk } from '../sdk'

const shape = z.looseObject({
  dbPassword: z.string().optional().catch(undefined),
  adminPassword: z.string().optional().catch(undefined),
  adminPasswordPending: z.boolean().catch(false),
  importPending: z.boolean().catch(false),
  primaryUrl: z.string().nullable().catch(null),
  smtp: smtpShape.catch({ selection: 'disabled', value: {} }),
})

export const storeJson = FileHelper.json(
  { base: sdk.volumes.startos, subpath: 'store.json' },
  shape,
)
