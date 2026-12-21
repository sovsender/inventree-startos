import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '1.7.7:0',
  releaseNotes: {
    en_US:
      'Updates InvenTree to 1.7.7, a security release: only a superuser can edit a superuser account, settings of disabled plugins are protected, and data import checks user permissions. Stock quantity and location can no longer be changed by editing a stock item through the API; use the stock actions (count, add, remove, transfer). Also includes the 1.7.6 bug fixes. Backups and restores no longer hang while the database starts. Requires StartOS 0.4.3 or later.',
    es_ES:
      'Actualiza InvenTree a 1.7.7, una versión de seguridad: solo un superusuario puede editar una cuenta de superusuario, los ajustes de los plugins desactivados están protegidos y la importación de datos comprueba los permisos del usuario. La cantidad y la ubicación del stock ya no se pueden cambiar editando un artículo de stock mediante la API; use las acciones de stock (contar, añadir, retirar, transferir). Incluye también las correcciones de 1.7.6. Las copias de seguridad y restauraciones ya no se quedan bloqueadas mientras arranca la base de datos. Requiere StartOS 0.4.3 o posterior.',
    de_DE:
      'Aktualisiert InvenTree auf 1.7.7, eine Sicherheitsversion: Nur ein Superuser kann ein Superuser-Konto bearbeiten, Einstellungen deaktivierter Plugins sind geschützt und der Datenimport prüft die Benutzerrechte. Bestandsmenge und Lagerort lassen sich nicht mehr durch Bearbeiten eines Lagerartikels über die API ändern; verwenden Sie die Lageraktionen (Zählen, Hinzufügen, Entnehmen, Umlagern). Enthält auch die Fehlerbehebungen aus 1.7.6. Sicherungen und Wiederherstellungen hängen nicht mehr, während die Datenbank startet. Erfordert StartOS 0.4.3 oder neuer.',
    pl_PL:
      'Aktualizuje InvenTree do 1.7.7, wydania bezpieczeństwa: tylko superużytkownik może edytować konto superużytkownika, ustawienia wyłączonych wtyczek są chronione, a import danych sprawdza uprawnienia użytkownika. Ilości i lokalizacji zapasu nie można już zmienić, edytując pozycję magazynową przez API; należy użyć akcji magazynowych (policz, dodaj, wydaj, przenieś). Zawiera też poprawki z 1.7.6. Kopie zapasowe i przywracanie nie zawieszają się już podczas uruchamiania bazy danych. Wymaga StartOS 0.4.3 lub nowszego.',
    fr_FR:
      "Met à jour InvenTree vers 1.7.7, une version de sécurité : seul un superutilisateur peut modifier un compte superutilisateur, les paramètres des plugins désactivés sont protégés et l'import de données vérifie les droits de l'utilisateur. La quantité et l'emplacement d'un stock ne peuvent plus être modifiés en éditant un article de stock via l'API ; utilisez les actions de stock (compter, ajouter, retirer, transférer). Inclut aussi les correctifs de 1.7.6. Les sauvegardes et restaurations ne restent plus bloquées pendant le démarrage de la base de données. Nécessite StartOS 0.4.3 ou plus récent.",
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
