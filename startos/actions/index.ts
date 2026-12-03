import { sdk } from '../sdk'
import { importBackup } from './importBackup'
import { manageSmtp } from './manageSmtp'
import { printLabels } from './printLabels'
import { setAdminPassword } from './setAdminPassword'
import { primaryUrl } from './setPrimaryUrl'

export const actions = sdk.Actions.of()
  .addAction(printLabels)
  .addAction(setAdminPassword)
  .addAction(primaryUrl.action)
  .addAction(manageSmtp)
  .addAction(importBackup)
