import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '1.7.5:7',
  releaseNotes: {
    en_US:
      'The /m/ page now works as a PC page too: on wide screens it shows search and the parts running low beside the selected part. You can edit a part (name, description, category, picture, and the active, purchaseable, consumable and locked switches) and set its maximum stock.',
    es_ES:
      'La página /m/ ahora también sirve como página para PC: en pantallas anchas muestra la búsqueda y las piezas con poco stock junto a la pieza seleccionada. Puede editar una pieza (nombre, descripción, categoría, imagen y los interruptores activa, comprable, consumible y bloqueada) y fijar su stock máximo.',
    de_DE:
      'Die Seite /m/ funktioniert jetzt auch als PC-Seite: Auf breiten Bildschirmen zeigt sie Suche und knappe Teile neben dem gewählten Teil. Sie können ein Teil bearbeiten (Name, Beschreibung, Kategorie, Bild sowie die Schalter aktiv, käuflich, Verbrauchsmaterial und gesperrt) und seinen Höchstbestand festlegen.',
    pl_PL:
      'Strona /m/ działa teraz także jako strona na komputer: na szerokich ekranach pokazuje wyszukiwanie i części kończące się w magazynie obok wybranej części. Można edytować część (nazwę, opis, kategorię, zdjęcie oraz przełączniki aktywna, możliwa do zakupu, materiał zużywalny i zablokowana) i ustawić jej maksymalny stan.',
    fr_FR:
      'La page /m/ fonctionne désormais aussi comme page pour PC : sur les grands écrans, elle affiche la recherche et les pièces en stock faible à côté de la pièce choisie. Vous pouvez modifier une pièce (nom, description, catégorie, image et les options active, achetable, consommable et verrouillée) et définir son stock maximum.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
