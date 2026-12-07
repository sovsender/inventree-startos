import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '1.7.5:3',
  releaseNotes: {
    en_US: 'The web interface can now be installed as an app on phones.',
    es_ES: 'La interfaz web ahora se puede instalar como aplicación en los teléfonos.',
    de_DE: 'Die Weboberfläche lässt sich jetzt auf Smartphones als App installieren.',
    pl_PL: 'Interfejs webowy można teraz zainstalować na telefonie jako aplikację.',
    fr_FR: "L'interface web peut désormais être installée comme application sur les téléphones.",
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
