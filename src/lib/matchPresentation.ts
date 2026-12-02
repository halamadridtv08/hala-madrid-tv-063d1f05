export const playerPortrait = (player: { formation_image_url?: string | null; profile_image_url?: string | null }) =>
  player.formation_image_url || player.profile_image_url || null;

export const isMadrid = (name: string) => /real[ _]madrid/i.test(name);

// Team identity follows the club, never its home/away position.
export const teamColorToken = (name: string) => {
  if (isMadrid(name)) return 'madrid';
  const normalized = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  if (/alaves|getafe|espanyol|oviedo|porto|chelsea|everton|sociedad/.test(normalized)) return 'blue';
  if (/barcelona|levante|psg|paris/.test(normalized)) return 'navy';
  if (/atletico|osasuna|sevilla|athletic|rayo|girona|liverpool|arsenal|bayern|manchester united|benfica/.test(normalized)) return 'red';
  if (/betis|elche|sporting|celtic/.test(normalized)) return 'green';
  if (/villarreal|las palmas|dortmund/.test(normalized)) return 'yellow';
  if (/valencia|wolves/.test(normalized)) return 'orange';
  if (/celta|manchester city|lazio|napoli/.test(normalized)) return 'sky';
  if (/valladolid|fiorentina/.test(normalized)) return 'violet';
  return 'neutral';
};