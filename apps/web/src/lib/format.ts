export function formatWeight(grams: number) {
  return (grams / 453.59237).toFixed(2) + ' lb / ' + (grams / 1000).toFixed(2) + ' kg';
}

export function formatPackageTime(utc: string, timeZone: 'America/New_York' | 'America/Jamaica') {
  return new Intl.DateTimeFormat('en-JM', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone,
  }).format(new Date(utc));
}
