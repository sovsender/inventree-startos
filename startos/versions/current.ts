import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '1.8.0:0',
  releaseNotes: {
    en_US:
      "Updates InvenTree to 1.8.0, which includes the security fixes of 1.7.8. New: attachments can be previewed, stock items can have a project code, supplier parts can have a lead time, and you can choose which fields a table searches. Changed: stock allocated to an order can no longer be removed, and signing in with an emailed link is off by default. Fixed: an action could occasionally fail with a 502 error after a short pause. Plugins that use InvenTree's internal modules may need an update.",
    es_ES:
      'Actualiza InvenTree a 1.8.0, que incluye las correcciones de seguridad de 1.7.8. Novedades: vista previa de los archivos adjuntos, código de proyecto en los artículos de stock, plazo de entrega en las piezas de proveedor y elección de los campos en los que busca una tabla. Cambios: el stock asignado a un pedido ya no se puede retirar y el inicio de sesión con un enlace enviado por correo está desactivado de forma predeterminada. Corregido: tras una breve pausa, una acción podía fallar a veces con un error 502. Los complementos que usan módulos internos de InvenTree pueden necesitar una actualización.',
    de_DE:
      'Aktualisiert InvenTree auf 1.8.0, einschließlich der Sicherheitskorrekturen aus 1.7.8. Neu: Vorschau für Anhänge, Projektcodes für Lagerartikel, Lieferzeiten für Zuliefererteile und eine Auswahl der Felder, die eine Tabelle durchsucht. Geändert: Einem Auftrag zugewiesener Bestand kann nicht mehr entnommen werden, und die Anmeldung per E-Mail-Link ist standardmäßig ausgeschaltet. Behoben: Nach einer kurzen Pause konnte eine Aktion gelegentlich mit einem 502-Fehler fehlschlagen. Plugins, die interne InvenTree-Module verwenden, brauchen eventuell ein Update.',
    pl_PL:
      'Aktualizuje InvenTree do 1.8.0, wraz z poprawkami bezpieczeństwa z 1.7.8. Nowości: podgląd załączników, kod projektu dla pozycji magazynowych, czas realizacji dla części dostawcy oraz wybór pól przeszukiwanych w tabeli. Zmiany: zapasów przydzielonych do zamówienia nie można już pobrać, a logowanie linkiem wysłanym e-mailem jest domyślnie wyłączone. Naprawiono: po krótkiej przerwie działanie mogło czasem zakończyć się błędem 502. Wtyczki korzystające z wewnętrznych modułów InvenTree mogą wymagać aktualizacji.',
    fr_FR:
      "Met à jour InvenTree vers 1.8.0, avec les correctifs de sécurité de la version 1.7.8. Nouveautés : aperçu des pièces jointes, code de projet pour les articles en stock, délai de livraison pour les pièces fournisseur et choix des champs dans lesquels un tableau effectue la recherche. Changements : le stock alloué à une commande ne peut plus être retiré et la connexion par lien envoyé par e-mail est désactivée par défaut. Corrigé : après une courte pause, une action pouvait parfois échouer avec une erreur 502. Les plugins qui utilisent des modules internes d'InvenTree peuvent nécessiter une mise à jour.",
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
