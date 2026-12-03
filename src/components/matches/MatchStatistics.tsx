import { teamColorToken } from '@/lib/matchPresentation';
import { Card, CardContent } from "@/components/ui/card";
import { Activity, Shield, Share2, Flag } from "lucide-react";

interface MatchStatisticsProps {
  matchDetails: any;
  homeTeam: string;
  awayTeam: string;
}

export const MatchStatistics = ({ matchDetails, homeTeam, awayTeam }: MatchStatisticsProps) => {
  if (!matchDetails) return null;

  // Normaliser les noms d'équipe pour correspondre aux clés JSON
  const normalizeTeamName = (name: string) => {
    return name.toLowerCase().replace(/\s+/g, '_');
  };

  const homeKey = normalizeTeamName(homeTeam);
  const awayKey = normalizeTeamName(awayTeam);

  // Support multiple data formats: statistics nested, direct, raw.statistics, or raw direct
  const statistics = matchDetails.statistics 
    || matchDetails.raw?.statistics 
    || matchDetails.raw 
    || matchDetails;
  const hasStats = Boolean(statistics.shots || statistics.passes || statistics.tackles || statistics.fouls || matchDetails.possession);
  if (!hasStats) return <p className="py-10 text-center text-muted-foreground">Statistiques indisponibles pour ce match</p>;
    
  const possession = matchDetails.possession 
    || matchDetails.statistics?.possession
    || matchDetails.raw?.possession 
    || matchDetails.match?.possession 
    || matchDetails.raw?.match?.possession 
    || {};
    
  // Support cards from multiple locations
  const cards = matchDetails.cards 
    || matchDetails.events?.cards 
    || matchDetails.raw?.cards
    || matchDetails.raw?.events?.cards 
    || {};
    
  // Support events.yellow_cards format (array)
  const rawYellowCards = matchDetails.raw?.events?.yellow_cards || matchDetails.events?.yellow_cards || [];
  const rawRedCards = matchDetails.raw?.events?.red_cards || matchDetails.events?.red_cards || [];

  // Parse possession percentages
  const parsePossession = (possessionStr: string) => {
    if (!possessionStr) return 0;
    return parseInt(possessionStr.replace('%', '').trim());
  };

  const homePossession = parsePossession(possession[homeKey] || '0%');
  const awayPossession = parsePossession(possession[awayKey] || '0%');

  // Helper to count cards - support both array of objects and array of strings
  const countCards = (cardsData: any, rawCardsArray: any[], team: string) => {
    // Format 1: events.yellow_cards (array d'objets avec player, minute, team)
    if (Array.isArray(rawCardsArray) && rawCardsArray.length > 0) {
      return rawCardsArray.filter((c: any) => c.team === team).length;
    }
    // Format 2: cards.yellow/red as object with team keys
    if (Array.isArray(cardsData?.[team])) {
      return cardsData[team].length;
    }
    // Format 3: cards.yellow/red as object with team counts
    if (typeof cardsData?.[team] === 'number') {
      return cardsData[team];
    }
    return 0;
  };

  // Get statistics data - support both nested and direct format
  const stats = {
    attack: {
      totalShots: { 
        home: statistics.shots?.total?.[homeKey] || 0, 
        away: statistics.shots?.total?.[awayKey] || 0 
      },
      shotsOnTarget: { 
        home: statistics.shots?.on_target?.[homeKey] || 0, 
        away: statistics.shots?.on_target?.[awayKey] || 0 
      },
      shotsOffTarget: { 
        home: statistics.shots?.off_target?.[homeKey] || 0, 
        away: statistics.shots?.off_target?.[awayKey] || 0 
      }
    },
    defense: {
      saves: { 
        home: statistics.goalkeeper_saves?.[homeKey] || 0, 
        away: statistics.goalkeeper_saves?.[awayKey] || 0 
      },
      tackles: { 
        home: statistics.tackles?.[homeKey] || 0, 
        away: statistics.tackles?.[awayKey] || 0 
      }
    },
    distribution: {
      totalPasses: { 
        home: statistics.passes?.[homeKey]?.total || 0, 
        away: statistics.passes?.[awayKey]?.total || 0 
      },
      completedPasses: { 
        home: statistics.passes?.[homeKey]?.completed || 0, 
        away: statistics.passes?.[awayKey]?.completed || 0 
      },
      possession: {
        home: homePossession,
        away: awayPossession
      }
    },
    discipline: {
      fouls: { 
        home: statistics.fouls?.[homeKey] || 0, 
        away: statistics.fouls?.[awayKey] || 0 
      },
      yellowCards: { 
        home: countCards(cards.yellow, rawYellowCards, homeKey),
        away: countCards(cards.yellow, rawYellowCards, awayKey)
      },
      redCards: { 
        home: countCards(cards.red, rawRedCards, homeKey),
        away: countCards(cards.red, rawRedCards, awayKey)
      }
    }
  };

  const row = (label: string, home: number, away: number, suffix = '') => (
    <div key={label} className="grid min-h-10 grid-cols-[minmax(44px,1fr)_minmax(0,2.5fr)_minmax(44px,1fr)] items-center gap-2 text-xs sm:text-sm">
      <span className={`match-team-${teamColorToken(homeTeam)} justify-self-start rounded-full px-2 py-1 font-semibold tabular-nums ${home > away ? 'team-stat-fill border border-border' : ''}`}>{home}{suffix}</span>
      <span className="text-center font-medium leading-tight">{label}</span>
      <span className={`match-team-${teamColorToken(awayTeam)} justify-self-end rounded-full px-2 py-1 font-semibold tabular-nums ${away > home ? 'team-stat-fill border border-border' : ''}`}>{away}{suffix}</span>
    </div>
  );
  const totalPossession = homePossession + awayPossession;
  return (
    <section className="mx-auto max-w-xl divide-y divide-border">
      <div className="pb-3">
        <div className="mb-4 flex justify-between gap-3 text-xs font-semibold text-muted-foreground"><span>{homeTeam}</span><span className="text-right">{awayTeam}</span></div>
        <h3 className="mb-4 text-center text-sm">Meilleures statistiques</h3>
        <p className="mb-3 text-center text-xs font-semibold">Possession de balle</p>
        <div className="mb-3 flex h-9 overflow-hidden rounded-full border border-border text-xs font-bold tabular-nums" aria-label={`Possession : ${homeTeam} ${homePossession} %, ${awayTeam} ${awayPossession} %`}>
          <span className={`team-stat-fill match-team-${teamColorToken(homeTeam)} flex min-w-12 items-center px-3`} style={{ flexGrow: totalPossession ? homePossession : 1, flexBasis: 0 }}>{homePossession} %</span>
          <span className={`team-stat-fill match-team-${teamColorToken(awayTeam)} flex min-w-12 items-center justify-end border-l-2 border-background px-3`} style={{ flexGrow: totalPossession ? awayPossession : 1, flexBasis: 0 }}>{awayPossession} %</span>
        </div>
        {row('Nombre de tirs', stats.attack.totalShots.home, stats.attack.totalShots.away)}
        {row('Tirs cadrés', stats.attack.shotsOnTarget.home, stats.attack.shotsOnTarget.away)}
        {row('Tirs non cadrés', stats.attack.shotsOffTarget.home, stats.attack.shotsOffTarget.away)}
      </div>
      <div className="py-3"><h3 className="mb-2 text-center text-sm">Défense</h3>
        {row('Arrêts du gardien', stats.defense.saves.home, stats.defense.saves.away)}
        {row('Tacles', stats.defense.tackles.home, stats.defense.tackles.away)}
      </div>
      <div className="py-3"><h3 className="mb-2 text-center text-sm">Distribution</h3>
        {row('Total des passes', stats.distribution.totalPasses.home, stats.distribution.totalPasses.away)}
        {row('Passes réussies', stats.distribution.completedPasses.home, stats.distribution.completedPasses.away)}
        {row('Précision des passes', Math.round(stats.distribution.completedPasses.home / stats.distribution.totalPasses.home * 100) || 0, Math.round(stats.distribution.completedPasses.away / stats.distribution.totalPasses.away * 100) || 0, '%')}
      </div>
      <div className="py-3"><h3 className="mb-2 text-center text-sm">Discipline</h3>
        {row('Fautes', stats.discipline.fouls.home, stats.discipline.fouls.away)}
        {row('Cartons jaunes', stats.discipline.yellowCards.home, stats.discipline.yellowCards.away)}
        {row('Cartons rouges', stats.discipline.redCards.home, stats.discipline.redCards.away)}
      </div>
    </section>
  );
};
