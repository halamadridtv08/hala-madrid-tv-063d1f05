import { cn } from '@/lib/utils';
import entryAsset from '@/assets/football/entry.png.asset.json';
import exitAsset from '@/assets/football/exit.png.asset.json';
import assistAsset from '@/assets/football/assist.png.asset.json';
import goalAsset from '@/assets/football/goal.png.asset.json';

export type FootballSymbol = 'goal' | 'assist' | 'substitution' | 'in' | 'out' | 'yellow' | 'red' | 'second_yellow' | 'trophy' | 'whistle';
const glyphs = { goal: '\uf1b7', assist: '\uf7ee', substitution: '\uf454', in: '\uf173', out: '\uf172', trophy: '\uf961', whistle: '\uf9d4' };
const labels = { goal: 'But', assist: 'Passe décisive', substitution: 'Remplacement', in: 'Entrée', out: 'Sortie', yellow: 'Carton jaune', red: 'Carton rouge', second_yellow: 'Second carton jaune', trophy: 'Classement', whistle: 'Coup de sifflet' };
const suppliedIcons = { in: entryAsset.url, out: exitAsset.url, assist: assistAsset.url, goal: goalAsset.url };

export const FootballIcon = ({ type, className }: { type: FootballSymbol; className?: string }) => (
  <span role="img" aria-label={labels[type]} title={labels[type]} className={cn('football-icon inline-flex shrink-0 items-center justify-center text-base', className)}>
    {type in suppliedIcons ? (
      <img src={suppliedIcons[type as keyof typeof suppliedIcons]} alt="" aria-hidden="true" decoding="async" className={cn('football-supplied-icon', (type === 'assist' || type === 'goal') && 'football-monochrome-icon')} />
    ) : type === 'yellow' || type === 'red' || type === 'second_yellow' ? (
      <span className={cn('football-card', `football-card-${type}`)} />
    ) : glyphs[type]}
  </span>
);

export const FootballIconCredits = () => <a href="https://www.flaticon.com/" target="_blank" rel="noopener noreferrer" className="mt-2 block text-right text-[10px] text-muted-foreground">Icônes par Flaticon</a>;