const court = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const long = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

// date : texte « 2023-09-16 » venant de la base
export function dateCourte(date) {
  return court.format(new Date(`${date}T00:00:00Z`));
}

export function dateLongue(date) {
  return long.format(new Date(`${date}T00:00:00Z`));
}

export function annee(date) {
  return date.slice(0, 4);
}
