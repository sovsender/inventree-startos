import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '1.7.5:4',
  releaseNotes: {
    en_US:
      'Adds a phone-friendly page at /m/ that shows parts running low and lets you take, add, count and move stock and add parts.',
    es_ES:
      'Añade una página para teléfonos en /m/ que muestra las piezas con poco stock y permite retirar, añadir, contar y mover existencias y añadir piezas.',
    de_DE:
      'Fügt unter /m/ eine Smartphone-Seite hinzu, die knappe Teile zeigt und es erlaubt, Bestand zu entnehmen, hinzuzufügen, zu zählen und zu verschieben sowie Teile anzulegen.',
    pl_PL:
      'Dodaje stronę przyjazną dla telefonów pod adresem /m/, która pokazuje części kończące się w magazynie i pozwala pobierać, dodawać, liczyć i przenosić zapasy oraz dodawać części.',
    fr_FR:
      "Ajoute une page adaptée aux téléphones sur /m/ qui affiche les pièces en stock faible et permet de retirer, ajouter, compter et déplacer le stock et d'ajouter des pièces.",
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
