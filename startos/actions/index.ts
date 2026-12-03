import { sdk } from '../sdk'
import { importBackup } from './importBackup'
import { manageSmtp } from './manageSmtp'
import { setAdminPassword } from './setAdminPassword'
import { primaryUrl } from './setPrimaryUrl'

export const actions = sdk.Actions.of()
  .addAction(setAdminPassword)
  .addAction(primaryUrl.action)
  .addAction(manageSmtp)
  .addAction(importBackup)
