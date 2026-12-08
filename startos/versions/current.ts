import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '1.7.5:9',
  releaseNotes: {
    en_US:
      "When you add a new supplier part on /m/, you can now create a new supplier right there if yours is not listed.",
    es_ES:
      "Al añadir una pieza de proveedor en /m/, ahora puede crear un proveedor nuevo allí mismo si el suyo no aparece en la lista.",
    de_DE:
      "Beim Anlegen eines neuen Lieferantenteils unter /m/ lässt sich jetzt direkt ein neuer Lieferant erstellen, falls Ihrer nicht in der Liste steht.",
    pl_PL:
      "Przy dodawaniu nowej części dostawcy w /m/ można teraz od razu utworzyć nowego dostawcę, jeśli nie ma go na liście.",
    fr_FR:
      "Lors de l'ajout d'une pièce fournisseur sur /m/, vous pouvez désormais créer un nouveau fournisseur sur place s'il n'est pas dans la liste.",
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
