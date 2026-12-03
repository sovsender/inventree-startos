import { storeJson } from '../fileModels/store.json'
import { sdk } from '../sdk'
import { genSecret } from '../utils'

export const seedStore = sdk.setupOnInit(async (effects, kind) => {
  if (kind !== 'install') return
  await storeJson.merge(effects, { dbPassword: genSecret() })
})
