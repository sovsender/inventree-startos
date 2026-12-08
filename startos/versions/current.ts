import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '1.7.5:8',
  releaseNotes: {
    en_US:
      "The part page on /m/ now shows the part's suppliers (supplier, SKU, pack size, link, price breaks) and a price history built from the purchase prices you entered, with the latest, lowest and highest price. You can add a price break to a supplier part. The page has a cleaner, more modern look, and a part opens with Stock, Suppliers and Prices tabs.",
    es_ES:
      'La página de la pieza en /m/ ahora muestra sus proveedores (proveedor, SKU, tamaño de paquete, enlace, escalones de precio) y un historial de precios a partir de los precios de compra que introdujo, con el último, el más bajo y el más alto. Puede añadir un escalón de precio a una pieza de proveedor. La página tiene un aspecto más limpio y moderno, y una pieza se abre con las pestañas Stock, Proveedores y Precios.',
    de_DE:
      'Die Teileseite unter /m/ zeigt jetzt die Lieferanten des Teils (Lieferant, SKU, Packungsgröße, Link, Staffelpreise) und einen Preisverlauf aus den eingegebenen Einkaufspreisen mit letztem, niedrigstem und höchstem Preis. Sie können einem Lieferantenteil eine Preisstaffel hinzufügen. Die Seite sieht aufgeräumter und moderner aus, und ein Teil öffnet sich mit den Tabs Bestand, Lieferanten und Preise.',
    pl_PL:
      'Strona części w /m/ pokazuje teraz dostawców części (dostawca, SKU, wielkość opakowania, link, progi cenowe) oraz historię cen z wprowadzonych cen zakupu, z ostatnią, najniższą i najwyższą ceną. Można dodać próg cenowy do części dostawcy. Strona ma czystszy, nowocześniejszy wygląd, a część otwiera się z zakładkami Stan, Dostawcy i Ceny.',
    fr_FR:
      "La page d'une pièce sur /m/ affiche désormais ses fournisseurs (fournisseur, SKU, taille du lot, lien, paliers de prix) et un historique des prix construit à partir des prix d'achat saisis, avec le dernier, le plus bas et le plus haut. Vous pouvez ajouter un palier de prix à une pièce fournisseur. La page a un aspect plus net et plus moderne, et une pièce s’ouvre avec les onglets Stock, Fournisseurs et Prix.",
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
