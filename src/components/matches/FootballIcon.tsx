import { cn } from '@/lib/utils';

export type FootballSymbol = 'goal' | 'assist' | 'substitution' | 'in' | 'out' | 'yellow' | 'red' | 'second_yellow' | 'trophy' | 'whistle';
const glyphs = { goal: '\uf1b7', assist: '\uf7ee', substitution: '\uf454', in: '\uf173', out: '\uf172', trophy: '\uf961', whistle: '\uf9d4' };
const labels = { goal: 'But', assist: 'Passe décisive', substitution: 'Remplacement', in: 'Entrée', out: 'Sortie', yellow: 'Carton jaune', red: 'Carton rouge', second_yellow: 'Second carton jaune', trophy: 'Classement', whistle: 'Coup de sifflet' };

export const FootballIcon = ({ type, className }: { type: FootballSymbol; className?: string }) => (
  <span role="img" aria-label={labels[type]} title={labels[type]} className={cn('football-icon inline-flex shrink-0 items-center justify-center text-base', className)}>
    {type === 'yellow' || type === 'red' || type === 'second_yellow' ? (
      <span className={cn('football-card', `football-card-${type}`)} />
    ) : glyphs[type]}
  </span>
);

export const FootballIconCredits = () => <a href="https://www.flaticon.com/uicons" target="_blank" rel="noopener noreferrer" className="mt-2 block text-right text-[10px] text-muted-foreground">Icônes UIcons par Flaticon</a>;