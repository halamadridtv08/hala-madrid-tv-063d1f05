import { Star } from 'lucide-react';
import { FootballIcon } from './FootballIcon';
import { dismissalBadges, ratingTone, substitutionDirection } from '@/lib/playerBadgePresentation';
import { cn } from '@/lib/utils';

export const PlayerMatchRating = ({ rating, best = false }: { rating: number; best?: boolean }) => {
  if (!(rating > 0)) return null;
  const tone = ratingTone(rating, best);
  return <span title={best ? 'Meilleur joueur du match' : 'Note du joueur'} className={cn('match-rating inline-flex items-center gap-0.5 whitespace-nowrap rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums', tone === 'star' && 'match-rating-star', tone === 'low' && 'match-rating-low')}>
    {rating.toFixed(1).replace('.', ',')}{best && <Star className="h-2.5 w-2.5 fill-current" />}
  </span>;
};

const ActionStack = ({ type, count }: { type: 'goal' | 'assist'; count: number }) => {
  if (count < 1) return null;
  return <span role="img" aria-label={`${count} ${type === 'goal' ? 'but' : 'passe décisive'}${count > 1 ? 's' : ''}`} title={`${count} ${type === 'goal' ? 'but' : 'passe décisive'}${count > 1 ? 's' : ''}`} className="flex items-center -space-x-2">
    {Array.from({ length: Math.min(count, 3) }, (_, i) => <FootballIcon key={i} type={type} className="player-action-badge" />)}
    {count > 1 && <span className="player-action-badge relative flex items-center justify-center text-[9px] font-bold">{count}</span>}
  </span>;
};

export const PlayerMatchPortrait = ({ name, image, number, rating, best, goals, assists, cards, substitution }: {
  name: string; image?: string | null; number: number; rating: number; best: boolean;
  goals: number; assists: number; cards: string[];
  substitution?: { minute: string | number; outgoing: boolean };
}) => <div className="relative mx-auto h-9 w-9 sm:h-11 sm:w-11">
  {image ? <img src={image} alt={name} loading="lazy" decoding="async" className="h-full w-full rounded-full bg-muted object-cover" /> : <span className="flex h-full w-full items-center justify-center rounded-full bg-muted text-xs text-muted-foreground">{number}</span>}
  <div className="absolute -right-3 -top-2"><PlayerMatchRating rating={rating} best={best} /></div>
  {substitution && <span title={`${substitution.outgoing ? 'Sortie' : 'Entrée'} ${substitution.minute}′`} className="absolute -left-3 -top-5 flex flex-col items-center gap-0.5 text-[9px] font-bold">
    <span>{substitution.minute}′</span><FootballIcon type={substitutionDirection(substitution.outgoing)} className="text-base" />
  </span>}
  <div className="absolute -left-3 top-3 flex flex-col gap-0.5">{dismissalBadges(cards).map(type => <FootballIcon key={type} type={type === 'red' ? 'red' : type === 'second_yellow' ? 'second_yellow' : 'yellow'} className="player-card-badge" />)}</div>
  <div className="absolute -bottom-1 -left-3"><ActionStack type="assist" count={assists} /></div>
  <div className="absolute -bottom-1 -right-3"><ActionStack type="goal" count={goals} /></div>
</div>;

export const CaptainMark = () => <span title="Capitaine" aria-label="Capitaine" className="player-captain mr-1">C</span>;