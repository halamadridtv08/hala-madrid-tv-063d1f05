import { cn } from '@/lib/utils';
import { ArrowRightLeft, Trophy, Flag } from 'lucide-react';
import entryAsset from '@/assets/football/entry.png.asset.json';
import exitAsset from '@/assets/football/exit.png.asset.json';
import assistAsset from '@/assets/football/assist.png.asset.json';
import goalAsset from '@/assets/football/goal.png.asset.json';

export type FootballSymbol = 'goal' | 'assist' | 'substitution' | 'in' | 'out' | 'yellow' | 'red' | 'second_yellow' | 'trophy' | 'whistle';
const labels = { goal: 'But', assist: 'Passe décisive', substitution: 'Remplacement', in: 'Entrée', out: 'Sortie', yellow: 'Carton jaune', red: 'Carton rouge', second_yellow: 'Second carton jaune', trophy: 'Classement', whistle: 'Coup de sifflet' };
const suppliedIcons = { in: entryAsset.url, out: exitAsset.url, assist: assistAsset.url, goal: goalAsset.url };

export const FootballIcon = ({ type, className }: { type: FootballSymbol; className?: string }) => (
  <span role="img" aria-label={labels[type]} title={labels[type]} className={cn('football-icon inline-flex shrink-0 items-center justify-center text-base', className)}>
    {type in suppliedIcons ? (
      <img src={suppliedIcons[type as keyof typeof suppliedIcons]} alt="" aria-hidden="true" width={16} height={16} decoding="async" onError={event => {
        const image = event.currentTarget;
        if (image.dataset.retried) return;
        image.dataset.retried = 'true';
        image.src = `https://hala-madrid-tv.lovable.app${suppliedIcons[type as keyof typeof suppliedIcons]}`;
      }} className={cn('football-supplied-icon', (type === 'assist' || type === 'goal') && 'football-monochrome-icon')} />
    ) : type === 'yellow' || type === 'red' || type === 'second_yellow' ? (
      <span className={cn('football-card', `football-card-${type}`)} />
    ) : type === 'substitution' ? <ArrowRightLeft className="h-[1em] w-[1em]" /> : type === 'trophy' ? <Trophy className="h-[1em] w-[1em]" /> : <Flag className="h-[1em] w-[1em]" />}
  </span>
);

export const FootballIconCredits = () => <a href="https://www.flaticon.com/" target="_blank" rel="noopener noreferrer" className="mt-2 block text-right text-[10px] text-muted-foreground">Icônes par Flaticon</a>;