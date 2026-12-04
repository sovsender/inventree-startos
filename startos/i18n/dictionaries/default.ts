export const DEFAULT_LANG = 'en_US'

const dict = {
  'Starting InvenTree!': 0,
  'Web Interface': 1,
  'The web interface is ready': 2,
  'The web interface is not ready': 3,
  'The InvenTree web app and REST API': 4,
  Server: 5,
  'The server is ready': 6,
  'The server is not ready': 7,
  'Background Worker': 8,
  'The background worker is running': 9,
  'Set Admin Password': 10,
  'Generate a new password for the admin account, creating the account if it does not exist': 11,
  'Replaces the current admin password and restarts a running service.': 12,
  'Admin Credentials': 13,
  'The password takes effect the next time InvenTree starts.': 14,
  Username: 15,
  Password: 16,
  'Create the admin password before first use': 17,
  'Database backup': 18,
  'Media backup': 19,
  'Plugin list (plugins.txt)': 20,
  'Secret key (secret_key.txt)': 21,
  'Import InvenTree Backup': 22,
  'Load a database and media backup made with "invoke backup" on another InvenTree server': 23,
  'This replaces all InvenTree data on this server, including user accounts. It is applied on the next start.': 24,
  'Backup uploaded': 25,
  'Start InvenTree to apply the backup.': 26,
  'Configure SMTP': 27,
  'Set how InvenTree sends email': 28,
  'Set Primary URL': 29,
  'Choose the address InvenTree uses in links it creates': 30,
  URL: 31,
  'Waiting for the background worker': 32,
  'InvenTree did not return a result': 33,
  'There is no enabled label sheet for parts': 34,
  'Label sheet': 35,
  'Labels already used on the first sheet': 36,
  'Counted left to right, top to bottom': 37,
  Parts: 38,
  'Or type part numbers': 39,
  'For example: INV00001, INV00005-INV00012': 40,
  'Copies of each': 41,
  'Print Labels': 42,
  'Make a PDF of part labels to print': 43,
  'Labels ready': 44,
  'Print at actual size (100%). Labels:': 45,
  'A file is damaged or is not an InvenTree backup. Nothing changed.': 46,
} as const

/**
 * Plumbing. DO NOT EDIT.
 */
export type I18nKey = keyof typeof dict
export type LangDict = Record<(typeof dict)[I18nKey], string>
export default dict
