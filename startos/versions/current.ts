import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '1.8.0:0',
  releaseNotes: {
    en_US:
      "Updates InvenTree to 1.8.0, which includes the security fixes of 1.7.8. New: attachments can be previewed, stock items can have a project code, supplier parts can have a lead time, and you can choose which fields a table searches. Changed: taking, adding, counting and moving stock now needs the Change permission for stock, stock allocated to an order can no longer be removed, and signing in with an emailed link is off by default. Plugins that use InvenTree's internal modules may need an update.",
    es_ES:
      'Actualiza InvenTree a 1.8.0, que incluye las correcciones de seguridad de 1.7.8. Novedades: vista previa de los archivos adjuntos, código de proyecto en los artículos de stock, plazo de entrega en las piezas de proveedor y elección de los campos en los que busca una tabla. Cambios: retirar, añadir, contar y mover stock requiere ahora el permiso de modificación de stock, el stock asignado a un pedido ya no se puede retirar y el inicio de sesión con un enlace enviado por correo está desactivado de forma predeterminada. Los complementos que usan módulos internos de InvenTree pueden necesitar una actualización.',
    de_DE:
      'Aktualisiert InvenTree auf 1.8.0, einschließlich der Sicherheitskorrekturen aus 1.7.8. Neu: Vorschau für Anhänge, Projektcodes für Lagerartikel, Lieferzeiten für Zuliefererteile und eine Auswahl der Felder, die eine Tabelle durchsucht. Geändert: Zum Entnehmen, Hinzufügen, Zählen und Verschieben von Bestand ist jetzt die Berechtigung zum Ändern von Bestand nötig, einem Auftrag zugewiesener Bestand kann nicht mehr entnommen werden, und die Anmeldung per E-Mail-Link ist standardmäßig ausgeschaltet. Plugins, die interne InvenTree-Module verwenden, brauchen eventuell ein Update.',
    pl_PL:
      'Aktualizuje InvenTree do 1.8.0, wraz z poprawkami bezpieczeństwa z 1.7.8. Nowości: podgląd załączników, kod projektu dla pozycji magazynowych, czas realizacji dla części dostawcy oraz wybór pól przeszukiwanych w tabeli. Zmiany: pobieranie, dodawanie, liczenie i przenoszenie zapasów wymaga teraz uprawnienia do zmiany zapasów, zapasów przydzielonych do zamówienia nie można już pobrać, a logowanie linkiem wysłanym e-mailem jest domyślnie wyłączone. Wtyczki korzystające z wewnętrznych modułów InvenTree mogą wymagać aktualizacji.',
    fr_FR:
      "Met à jour InvenTree vers 1.8.0, avec les correctifs de sécurité de la version 1.7.8. Nouveautés : aperçu des pièces jointes, code de projet pour les articles en stock, délai de livraison pour les pièces fournisseur et choix des champs dans lesquels un tableau effectue la recherche. Changements : retirer, ajouter, compter et déplacer du stock exige désormais l'autorisation de modifier le stock, le stock alloué à une commande ne peut plus être retiré et la connexion par lien envoyé par e-mail est désactivée par défaut. Les plugins qui utilisent des modules internes d'InvenTree peuvent nécessiter une mise à jour.",
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
