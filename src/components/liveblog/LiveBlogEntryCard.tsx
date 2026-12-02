import { FootballIcon, FootballIconCredits } from '@/components/matches/FootballIcon';
import { motion } from 'framer-motion';
import { ArrowRightCircle, ArrowLeftCircle, ArrowRightLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import { EntryReactions } from './EntryReactions';
import type { LiveBlogEntry } from '@/hooks/useLiveBlog';

export interface LiveBlogPlayer {
  id: string;
  name: string;
  jersey_number?: number | null;
  position?: string | null;
  image_url?: string | null;
}

interface LiveBlogEntryCardProps {
  entry: LiveBlogEntry;
  index?: number;
  players: Record<string, LiveBlogPlayer>;
  ownTeamLogo?: string | null;
  opponentLogo?: string | null;
  ownSide?: 'home' | 'away';
  reactionCounts: Record<string, number>;
  myReactions: string[];
  onToggleReaction: (emoji: string) => void;
}

const ENTRY_LABELS: Record<string, string> = {
  goal: 'But !',
  own_goal: 'But contre son camp',
  penalty_goal: 'But sur penalty',
  penalty: 'Penalty accordé',
  free_kick_goal: 'But sur coup franc',
  penalty_missed: 'Pénalty manqué',
  yellow_card: 'Carton jaune',
  second_yellow_card: 'Second carton jaune',
  red_card: 'Carton rouge',
  card: 'Carton',
  substitution: 'Remplacement',
  var: 'VAR',
  injury: 'Blessure',
  important: 'Moment fort',
  chance: 'Occasion',
  corner: 'Corner',
  foul: 'Faute',
  kickoff: "Coup d'envoi",
  halftime: 'Mi-temps',
  fulltime: 'Fin du match',
  quote: 'Citation',
};

const isGoal = (type: string) => ['goal', 'penalty_goal', 'free_kick_goal', 'own_goal'].includes(type);

const CardIcon = ({ type }: { type: string }) => {
  const symbol = type === 'substitution' ? 'substitution' : type === 'yellow_card' ? 'yellow' : type === 'red_card' ? 'red' : type === 'second_yellow_card' ? 'second_yellow' : isGoal(type) ? 'goal' : null;
  return symbol ? <FootballIcon type={symbol} /> : null;
};

const PlayerRow = ({
  player,
  teamLogo,
  badge,
}: {
  player: LiveBlogPlayer;
  teamLogo?: string | null;
  badge?: 'in' | 'out' | null;
}) => (
  <div className="flex items-center gap-2">
    <div className="relative flex-shrink-0">
      {player.image_url ? (
        <img
          src={player.image_url}
          alt={player.name}
          loading="lazy"
          className="h-9 w-9 rounded-full object-cover"
        />
      ) : (
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-muted text-sm font-bold">
          {player.jersey_number ?? player.name.charAt(0)}
        </div>
      )}
      {badge === 'in' && (
        <ArrowRightCircle className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-background text-green-500" />
      )}
      {badge === 'out' && (
        <ArrowLeftCircle className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-background text-red-500" />
      )}
    </div>
    <div className="min-w-0 flex-1">
      <p className="text-sm font-semibold text-foreground">
        {player.jersey_number != null && (
          <span className="mr-1 font-normal text-muted-foreground">{player.jersey_number}</span>
        )}
        {player.name}
      </p>
      {player.position && (
        <p className="truncate text-xs text-muted-foreground">{player.position}</p>
      )}
    </div>
    {teamLogo && <img src={teamLogo} alt="" className="h-6 w-6 flex-shrink-0 object-contain" />}
  </div>
);

export const LiveBlogEntryCard = ({
  entry,
  index = 0,
  players,
  ownTeamLogo,
  opponentLogo,
  ownSide = 'home',
  reactionCounts,
  myReactions,
  onToggleReaction,
}: LiveBlogEntryCardProps) => {
  const label = ENTRY_LABELS[entry.entry_type];
  const goal = isGoal(entry.entry_type);
  const teamLogo =
    entry.team_side === null || entry.team_side === undefined
      ? null
      : entry.team_side === ownSide
        ? ownTeamLogo
        : opponentLogo;

  const mainPlayer = entry.player_id ? players[entry.player_id] : null;
  const outPlayer = entry.substituted_player_id ? players[entry.substituted_player_id] : null;
  const assistPlayer = entry.assist_player_id ? players[entry.assist_player_id] : null;

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25, delay: Math.min(index * 0.03, 0.3) }}
      className={cn(
        'rounded-lg border border-border/60 bg-card p-3 shadow-none md:p-4',
        goal && 'border-green-600/40 bg-gradient-to-b from-green-900/25 to-card',
        entry.is_important && !goal && 'border-primary/40'
      )}
    >
      {/* Header : minute + libellé */}
      <div className="mb-3 flex items-center gap-2">
        {entry.minute !== null && entry.minute !== undefined && (
          <span
            className={cn(
              'rounded-full px-3 py-1 text-sm font-bold tabular-nums',
              goal ? 'bg-green-600 text-white' : 'bg-muted text-foreground'
            )}
          >
            {entry.minute}'
          </span>
        )}
        {label && (
          <h3 className="flex items-center gap-2 min-w-0 text-sm md:text-base font-bold text-foreground">
            <CardIcon type={entry.entry_type} />
            {(entry.title || label).replace(/[⚽🔄🟨🟥🟦📢🚩]/gu, '').trim()}
          </h3>
        )}
        {!label && entry.title && (
          <h3 className="min-w-0 text-sm md:text-base font-bold text-foreground">{entry.title}</h3>
        )}
      </div>

      {/* Bloc joueur(s) */}
      {(mainPlayer || outPlayer) && (
        <div className="mb-3 space-y-2 rounded-md bg-muted/40 p-2">
          {mainPlayer && (
            <PlayerRow
              player={mainPlayer}
              teamLogo={teamLogo}
              badge={entry.entry_type === 'substitution' ? 'in' : null}
            />
          )}
          {outPlayer && (
            <>
              <div className="h-px bg-border/60" />
              <PlayerRow player={outPlayer} teamLogo={null} badge="out" />
            </>
          )}
          {assistPlayer && (
            <p className="pl-1 text-xs text-muted-foreground">
              Passe décisive : <span className="font-medium text-foreground">{assistPlayer.name}</span>
            </p>
          )}
        </div>
      )}

      {/* Texte */}
      {entry.content && (
        <p className="text-sm leading-relaxed text-foreground/90">{entry.content}</p>
      )}

      {entry.card_reason && (
        <p className="mt-2 text-sm italic text-muted-foreground">{entry.card_reason}</p>
      )}

      {entry.image_url && (
        <img
          src={entry.image_url}
          alt={entry.title || 'Illustration'}
          loading="lazy"
          className="mt-3 w-full rounded-xl object-cover"
        />
      )}

      <FootballIconCredits />
      <EntryReactions counts={reactionCounts} mine={myReactions} onToggle={onToggleReaction} />
    </motion.article>
  );
};
