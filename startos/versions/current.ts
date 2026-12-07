import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '1.7.5:6',
  releaseNotes: {
    en_US:
      'Fixes adding a stock entry on the phone page when the supplier part has a pack size: the page now asks whether the number is packs or individual items, with individual items preselected. Tapping the quantity box now selects its value, so typing replaces it.',
    es_ES:
      'Corrige la creación de una entrada de stock en la página para teléfonos cuando la pieza de proveedor tiene un tamaño de paquete: ahora la página pregunta si el número son paquetes o artículos individuales, con artículos individuales preseleccionado. Al tocar el campo de cantidad se selecciona su valor, así que al escribir se reemplaza.',
    de_DE:
      'Behebt das Anlegen eines Bestandseintrags auf der Smartphone-Seite, wenn das Lieferantenteil eine Packungsgröße hat: Die Seite fragt jetzt, ob die Zahl Packungen oder einzelne Artikel bedeutet, wobei einzelne Artikel vorausgewählt ist. Beim Antippen des Mengenfelds wird der Wert markiert, sodass Eingaben ihn ersetzen.',
    pl_PL:
      'Naprawia dodawanie wpisu zapasów na stronie dla telefonów, gdy część dostawcy ma rozmiar opakowania: strona pyta teraz, czy liczba oznacza opakowania, czy pojedyncze sztuki, z wstępnie wybranymi pojedynczymi sztukami. Dotknięcie pola ilości zaznacza jego wartość, więc wpisywanie ją zastępuje.',
    fr_FR:
      "Corrige l'ajout d'une entrée de stock sur la page pour téléphones lorsque la pièce fournisseur a une taille de lot : la page demande désormais si le nombre correspond à des lots ou à des articles individuels, avec articles individuels présélectionné. Toucher le champ de quantité sélectionne sa valeur, de sorte que la saisie la remplace.",
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
