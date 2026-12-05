import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '1.7.5:2',
  releaseNotes: {
    en_US: 'Uses much less memory.',
    es_ES: 'Usa mucha menos memoria.',
    de_DE: 'Benötigt deutlich weniger Arbeitsspeicher.',
    pl_PL: 'Zużywa znacznie mniej pamięci.',
    fr_FR: 'Utilise beaucoup moins de mémoire.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
