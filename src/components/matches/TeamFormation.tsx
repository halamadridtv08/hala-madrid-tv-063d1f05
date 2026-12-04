import { Match } from '@/types/Match';
import { TacticalFormation } from './TacticalFormation';

// The match dialog and live centre use the same pitch and event badges.
export const TeamFormation = ({ match }: { match: Match }) => {
  const nested = match as Match & { homeTeam?: { name: string }; awayTeam?: { name: string } };
  return <TacticalFormation matchId={match.id} matchData={{
    ...match,
    homeTeam: nested.homeTeam || { name: match.home_team },
    awayTeam: nested.awayTeam || { name: match.away_team },
  }} />;
};
