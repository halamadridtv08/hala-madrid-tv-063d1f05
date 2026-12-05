import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, ChevronRight } from 'lucide-react';
import { FootballIcon } from './FootballIcon';
import { isMadrid } from '@/lib/matchPresentation';
import { cleanPlayerNumbers } from '@/lib/analyticsMetrics';

interface DisplayMatch {
  id: string; competition: string; date: string; venue?: string; status: string;
  homeTeam: { name: string; logo: string; score: number | null };
  awayTeam: { name: string; logo: string; score: number | null };
  scorers: Array<{ name: string; team: string; minute: number; type?: string }>;
}

export const CompactMatchCard = ({ match, onDetails, onFormation }: { match: DisplayMatch; onDetails: () => void; onFormation: () => void }) => {
  const sideGoals = (home: boolean) => match.scorers.filter(goal => {
    const team = goal.team.toLowerCase().replace(/_/g, ' ');
    if (team === 'home' || team === 'away') return home === (team === 'home');
    return home === (isMadrid(team) === isMadrid(match.homeTeam.name));
  });
  const goals = (home: boolean) => <div className={`space-y-1 text-xs text-muted-foreground ${home ? 'text-left' : 'text-right'}`}>
    {sideGoals(home).map((goal, index) => <div key={index} className={`flex items-start gap-1.5 ${home ? '' : 'flex-row-reverse'}`}><FootballIcon type="goal" className="mt-0.5 text-xs" /><span className="min-w-0 break-words">{cleanPlayerNumbers(goal.name)} {goal.minute}′{goal.type === 'penalty' ? ' (P)' : goal.type === 'own_goal' ? ' (CSC)' : ''}</span></div>)}
  </div>;
  return <Card className="overflow-hidden border-border shadow-none">
    <CardContent className="p-3 sm:p-4">
      <div className="mb-3 flex flex-wrap justify-between gap-1 text-[11px] text-muted-foreground"><span>{match.competition}</span><time dateTime={match.date}>{new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(match.date))}</time></div>
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-x-2 gap-y-3">
        <div className="flex min-w-0 flex-col items-center gap-2"><img src={match.homeTeam.logo} alt="" className="h-8 w-8 object-contain sm:h-10 sm:w-10" /><span className="break-words text-center text-xs font-semibold sm:text-sm">{match.homeTeam.name}</span></div>
        <div className="text-center"><p className="text-2xl font-bold tabular-nums">{match.homeTeam.score != null && match.awayTeam.score != null ? `${match.homeTeam.score} - ${match.awayTeam.score}` : new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' }).format(new Date(match.date))}</p><p className="mt-2 text-[11px] text-muted-foreground">{match.status === 'finished' ? 'Fin du match' : match.status === 'live' ? 'En direct' : 'À venir'}</p></div>
        <div className="flex min-w-0 flex-col items-center gap-2"><img src={match.awayTeam.logo} alt="" className="h-8 w-8 object-contain sm:h-10 sm:w-10" /><span className="break-words text-center text-xs font-semibold sm:text-sm">{match.awayTeam.name}</span></div>
      </div>
      {match.scorers.length > 0 && <div className="mt-3 grid grid-cols-2 gap-4">{goals(true)}{goals(false)}</div>}
      <div className="mt-3 flex items-center justify-end gap-1 border-t border-border pt-2"><Button variant="ghost" size="sm" onClick={onFormation}><Users className="mr-1 h-3.5 w-3.5" />Compositions</Button><Button variant="ghost" size="sm" onClick={onDetails}>Résumé<ChevronRight className="ml-1 h-3.5 w-3.5" /></Button></div>
    </CardContent>
  </Card>;
};