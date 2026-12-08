import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '1.7.5:9',
  releaseNotes: {
    en_US:
      'When you add a new supplier part on /m/, you can now create a new supplier right there if yours is not listed. Smaller fixes: a save that finishes after you leave a part no longer redraws it over the new page, a failed refresh shows an error instead of a spinner, setting a low-stock level updates the list on the side, category links in the breadcrumb go to that category, part pictures fill their frame, and a supplier you type that already exists is reused. Also: a serial-numbered stock entry offers only Move (take, add and count did nothing there), long lists say how many there are in all, a wrong part address shows a clear message, and Escape closes a sheet.',
    es_ES:
      'Al añadir una pieza de proveedor en /m/, ahora puede crear un proveedor nuevo allí mismo si el suyo no aparece en la lista. Correcciones menores: un guardado que termina después de salir de una pieza ya no la vuelve a dibujar sobre la página nueva, una actualización fallida muestra un error en lugar de un indicador de carga, al fijar un nivel mínimo se actualiza la lista lateral, los enlaces de categoría de la ruta llevan a esa categoría, las imágenes de las piezas llenan su marco y un proveedor escrito que ya existe se reutiliza. Además: una entrada de stock con número de serie solo ofrece Mover (tomar, añadir y contar no hacían nada), las listas largas indican cuántos hay en total, una dirección de pieza errónea muestra un mensaje claro y Escape cierra una hoja.',
    de_DE:
      'Beim Anlegen eines neuen Lieferantenteils unter /m/ lässt sich jetzt direkt ein neuer Lieferant erstellen, falls Ihrer nicht in der Liste steht. Kleinere Korrekturen: Ein Speichern, das nach dem Verlassen eines Teils endet, zeichnet es nicht mehr über die neue Seite, eine fehlgeschlagene Aktualisierung zeigt einen Fehler statt einer Ladeanzeige, das Setzen einer Mindestmenge aktualisiert die seitliche Liste, Kategorie-Links in der Pfadleiste führen zu dieser Kategorie, Teilebilder füllen ihren Rahmen aus, und ein eingegebener Lieferant, den es schon gibt, wird wiederverwendet. Außerdem: Ein Bestandseintrag mit Seriennummer bietet nur Verschieben an (Entnehmen, Hinzufügen und Zählen bewirkten dort nichts), lange Listen nennen die Gesamtzahl, eine falsche Teile-Adresse zeigt eine klare Meldung, und Escape schließt ein Blatt.',
    pl_PL:
      'Przy dodawaniu nowej części dostawcy w /m/ można teraz od razu utworzyć nowego dostawcę, jeśli nie ma go na liście. Drobne poprawki: zapis zakończony po opuszczeniu części nie rysuje jej już na nowej stronie, nieudane odświeżenie pokazuje błąd zamiast wskaźnika ładowania, ustawienie minimalnego stanu odświeża listę z boku, linki kategorii w ścieżce prowadzą do tej kategorii, zdjęcia części wypełniają ramkę, a wpisany dostawca, który już istnieje, jest używany ponownie. Ponadto: pozycja magazynowa z numerem seryjnym oferuje tylko Przenieś (pobranie, dodanie i liczenie tam nic nie robiły), długie listy podają łączną liczbę, błędny adres części pokazuje czytelny komunikat, a Escape zamyka arkusz.',
    fr_FR:
      "Lors de l'ajout d'une pièce fournisseur sur /m/, vous pouvez désormais créer un nouveau fournisseur sur place s'il n'est pas dans la liste. Petites corrections : un enregistrement qui se termine après avoir quitté une pièce ne la redessine plus sur la nouvelle page, un rafraîchissement échoué affiche une erreur au lieu d’un indicateur de chargement, définir un niveau minimal met à jour la liste latérale, les liens de catégorie du fil d’Ariane mènent à cette catégorie, les images des pièces remplissent leur cadre, et un fournisseur saisi qui existe déjà est réutilisé. De plus : une entrée de stock avec numéro de série ne propose que Déplacer (prendre, ajouter et compter n’y changeaient rien), les longues listes indiquent le total, une mauvaise adresse de pièce affiche un message clair, et Échap ferme une feuille.",
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
