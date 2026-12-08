import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '1.7.5:10',
  releaseNotes: {
    en_US:
      'On /m/, the back button now returns to where you were in a list instead of the top.',
    es_ES:
      'En /m/, el botón Atrás ahora vuelve al punto de la lista donde estaba, en lugar de al principio.',
    de_DE:
      'Unter /m/ führt die Zurück-Taste jetzt zur vorherigen Stelle in der Liste statt an den Anfang.',
    pl_PL:
      'W /m/ przycisk Wstecz wraca teraz do miejsca na liście, w którym byłeś, zamiast na jej początek.',
    fr_FR:
      "Sur /m/, le bouton Retour revient désormais à l'endroit où vous étiez dans une liste, au lieu du haut.",
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
