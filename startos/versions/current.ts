import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '1.7.5:5',
  releaseNotes: {
    en_US:
      'The phone page at /m/ no longer asks for a location when adding stock or a part: it uses your location when the server has only one. New stock entries can also record a supplier part and a purchase price.',
    es_ES:
      'La página para teléfonos en /m/ ya no pide ubicación al añadir existencias o una pieza: usa su ubicación si el servidor solo tiene una. Las nuevas entradas de stock también pueden registrar una pieza de proveedor y un precio de compra.',
    de_DE:
      'Die Smartphone-Seite unter /m/ fragt beim Hinzufügen von Bestand oder Teilen nicht mehr nach einem Lagerort: Sie verwendet Ihren Lagerort, wenn der Server nur einen hat. Neue Bestandseinträge können außerdem ein Lieferantenteil und einen Einkaufspreis erfassen.',
    pl_PL:
      'Strona dla telefonów pod adresem /m/ nie pyta już o lokalizację przy dodawaniu zapasów lub części: używa Twojej lokalizacji, gdy serwer ma tylko jedną. Nowe wpisy zapasów mogą też zapisywać część dostawcy i cenę zakupu.',
    fr_FR:
      "La page pour téléphones sur /m/ ne demande plus d'emplacement lors de l'ajout de stock ou d'une pièce : elle utilise votre emplacement lorsque le serveur n'en a qu'un. Les nouvelles entrées de stock peuvent aussi enregistrer une pièce fournisseur et un prix d'achat.",
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
