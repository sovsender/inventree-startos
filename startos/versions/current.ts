import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '1.7.5:1',
  releaseNotes: {
    en_US: 'The web interface now opens on phones.',
    es_ES: 'La interfaz web ahora se abre en los teléfonos.',
    de_DE: 'Die Weboberfläche lässt sich jetzt auf Smartphones öffnen.',
    pl_PL: 'Interfejs webowy otwiera się teraz na telefonach.',
    fr_FR: "L'interface web s'ouvre désormais sur les téléphones.",
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
