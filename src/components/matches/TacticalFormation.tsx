import { FootballIcon, FootballIconCredits } from './FootballIcon';
import { useIsMobile } from '@/hooks/use-mobile';
import React, { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { Users, Trophy, Star, ArrowDown, ArrowUp } from "lucide-react";
import { normalizePlayerName, calculateSimilarity } from "@/utils/playerNameMatcher";

interface FormationPlayer {
  id: string;
  player_id?: string;
  opposing_player_id?: string;
  position_x: number;
  position_y: number;
  is_starter: boolean;
  jersey_number: number;
  player_name: string;
  player_position: string;
  player_image_url?: string;
  player_rating: number;
  substitution_minute?: number;
}

interface Formation {
  id: string;
  team_type: string;
  formation: string;
  players: FormationPlayer[];
}

interface GoalEvent {
  minute: string | number;
  team: string;
  scorer: string;
  assist?: string;
}

interface SubstitutionEvent {
  minute: string | number;
  team: string;
  out: string;
  in: string;
}

interface CardEvent {
  minute: string | number;
  team: string;
  player: string;
}

interface TacticalFormationProps {
  matchId: string;
  matchData: any;
}

export const TacticalFormation = ({
  matchId,
  matchData
}: TacticalFormationProps) => {
  const [formations, setFormations] = useState<{ [key: string]: Formation }>({});
  const [loading, setLoading] = useState(true);
  const isMobile = useIsMobile();

  useEffect(() => {
    if (matchId) {
      fetchFormations();
    }
  }, [matchId]);

  const fetchFormations = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('match_formations')
        .select(`
          id,
          team_type,
          formation,
          match_formation_players (
            id,
            player_id,
            opposing_player_id,
            position_x,
            position_y,
            is_starter,
            jersey_number,
            player_name,
            player_position,
            player_image_url,
            player_rating,
            substitution_minute
          )
        `)
        .eq('match_id', matchId);

      if (error) {
        console.error('Erreur lors du chargement des formations:', error);
        return;
      }

      const { data: players } = await supabase
        .from('players')
        .select('id, formation_image_url, profile_image_url');

      const { data: opposingPlayers } = await supabase
        .from('opposing_players')
        .select('id, formation_image_url');

      const playerPhotos: { [key: string]: string } = {};
      players?.forEach(p => {
        if (p.formation_image_url || p.profile_image_url) {
          playerPhotos[p.id] = p.formation_image_url || p.profile_image_url || "";
        }
      });

      const opposingPlayerPhotos: { [key: string]: string } = {};
      opposingPlayers?.forEach(p => {
        if (p.formation_image_url) {
          opposingPlayerPhotos[p.id] = p.formation_image_url;
        }
      });

      const formationsData: { [key: string]: Formation } = {};
      data?.forEach(formation => {
        const playersWithPhotos = (formation.match_formation_players || []).map(player => {
          let imageUrl: string | null = null;
          
          if (!imageUrl && player.player_id && playerPhotos[player.player_id]) {
            imageUrl = playerPhotos[player.player_id];
          }
          if (!imageUrl && player.opposing_player_id && opposingPlayerPhotos[player.opposing_player_id]) {
            imageUrl = opposingPlayerPhotos[player.opposing_player_id];
          }
          
          return {
            ...player,
            player_image_url: imageUrl
          };
        });

        formationsData[formation.team_type] = {
          id: formation.id,
          team_type: formation.team_type,
          formation: formation.formation,
          players: playersWithPhotos.sort((a, b) =>
            b.is_starter === a.is_starter
              ? a.jersey_number - b.jersey_number
              : (b.is_starter ? 1 : 0) - (a.is_starter ? 1 : 0)
          )
        };
      });

      setFormations(formationsData);
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  // Extraire les événements depuis match_details
  const matchDetailsEvents = useMemo(() => {
    const details = matchData?.match_details;
    if (!details) return { goals: [], substitutions: [], yellowCards: [], redCards: [], secondYellowCards: [] };
    
    return {
      goals: (details.goals || []) as GoalEvent[],
      substitutions: (details.substitutions || []) as SubstitutionEvent[],
      yellowCards: (details.events?.yellow_cards || []) as CardEvent[],
      redCards: (details.events?.red_cards || []) as CardEvent[],
      secondYellowCards: (details.events?.second_yellow_cards || []) as CardEvent[]
    };
  }, [matchData]);

  // Fonction de matching par nom de joueur
  const playerNameMatches = (eventPlayerName: string | undefined, formationPlayerName: string): boolean => {
    if (!eventPlayerName) return false;
    
    const normalized1 = normalizePlayerName(eventPlayerName);
    const normalized2 = normalizePlayerName(formationPlayerName);
    
    if (normalized1 === normalized2) return true;
    if (normalized1.includes(normalized2) || normalized2.includes(normalized1)) return true;
    
    // Vérifier par nom de famille
    const lastName1 = normalized1.split(' ').pop() || '';
    const lastName2 = normalized2.split(' ').pop() || '';
    if (lastName1.length > 2 && lastName2.length > 2 && lastName1 === lastName2) return true;
    
    // Utiliser la similarité
    return calculateSimilarity(eventPlayerName, formationPlayerName) > 0.6;
  };

  // Déterminer si un événement appartient à Real Madrid ou à l'équipe adverse
  const isRealMadridEvent = (eventTeam: string): boolean => {
    return eventTeam === 'real_madrid';
  };

  // Fonctions pour obtenir les événements d'un joueur depuis match_details
  const getPlayerGoalsFromDetails = (playerName: string, isOpposingTeam: boolean): GoalEvent[] => {
    return matchDetailsEvents.goals.filter(g => 
      playerNameMatches(g.scorer, playerName) && 
      (isOpposingTeam ? !isRealMadridEvent(g.team) : isRealMadridEvent(g.team))
    );
  };

  const getPlayerAssistsFromDetails = (playerName: string, isOpposingTeam: boolean): GoalEvent[] => {
    return matchDetailsEvents.goals.filter(g => 
      g.assist && playerNameMatches(g.assist, playerName) &&
      (isOpposingTeam ? !isRealMadridEvent(g.team) : isRealMadridEvent(g.team))
    );
  };

  const getPlayerSubstitutionFromDetails = (playerName: string, isOpposingTeam: boolean): SubstitutionEvent | undefined => {
    return matchDetailsEvents.substitutions.find(s => 
      (playerNameMatches(s.out, playerName) || playerNameMatches(s.in, playerName)) &&
      (isOpposingTeam ? !isRealMadridEvent(s.team) : isRealMadridEvent(s.team))
    );
  };

  const getPlayerCardsFromDetails = (playerName: string, isOpposingTeam: boolean): Array<CardEvent & { type: string }> => {
    const cards: Array<CardEvent & { type: string }> = [];
    
    matchDetailsEvents.yellowCards
      .filter(c => playerNameMatches(c.player, playerName) && (isOpposingTeam ? !isRealMadridEvent(c.team) : isRealMadridEvent(c.team)))
      .forEach(c => cards.push({ ...c, type: 'yellow' }));
    
    matchDetailsEvents.redCards
      .filter(c => playerNameMatches(c.player, playerName) && (isOpposingTeam ? !isRealMadridEvent(c.team) : isRealMadridEvent(c.team)))
      .forEach(c => cards.push({ ...c, type: 'red' }));
    
    matchDetailsEvents.secondYellowCards
      .filter(c => playerNameMatches(c.player, playerName) && (isOpposingTeam ? !isRealMadridEvent(c.team) : isRealMadridEvent(c.team)))
      .forEach(c => cards.push({ ...c, type: 'second_yellow' }));
    
    return cards;
  };

  // Déterminer l'homme du match (meilleure note >= 8)
  const manOfTheMatch = useMemo(() => {
    let bestPlayer: FormationPlayer | null = null;
    let bestRating = 0;
    
    Object.values(formations).forEach(formation => {
      formation.players.forEach(player => {
        if (player.player_rating > bestRating) {
          bestRating = player.player_rating;
          bestPlayer = player;
        }
      });
    });
    
    return bestRating >= 8 ? bestPlayer : null;
  }, [formations]);

  if (loading) {
    return (
      <Card>
        <CardContent className="py-8">
          <div className="text-center">Chargement des compositions...</div>
        </CardContent>
      </Card>
    );
  }

  if (Object.keys(formations).length === 0) {
    return (
      <Card>
        <CardContent className="py-8">
          <div className="text-center text-gray-500">
            <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Aucune composition disponible pour ce match</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const realMadridFormation = formations.real_madrid;
  const opposingFormation = formations.opposing;

  const getOpposingTeamName = () => {
    if (matchData?.homeTeam?.name === 'Real Madrid') {
      return matchData?.awayTeam?.name || 'Équipe adverse';
    }
    return matchData?.homeTeam?.name || 'Équipe adverse';
  };

  // Composant pour afficher un joueur sur le terrain
  const Rating = ({ player }: { player: FormationPlayer }) => player.player_rating > 0 ? (
    <span className={`match-rating rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${manOfTheMatch?.id === player.id ? 'match-rating-star' : player.player_rating < 7 ? 'match-rating-low' : ''}`}>
      {player.player_rating.toFixed(1)}{manOfTheMatch?.id === player.id && <Star className="ml-0.5 inline h-2.5 w-2.5 fill-current" />}
    </span>
  ) : null;

  const PlayerOnPitch = ({ player, isOpposing = false }: { player: FormationPlayer; isOpposing?: boolean }) => {
    const goals = getPlayerGoalsFromDetails(player.player_name, isOpposing);
    const assists = getPlayerAssistsFromDetails(player.player_name, isOpposing);
    const cards = getPlayerCardsFromDetails(player.player_name, isOpposing);
    const sub = getPlayerSubstitutionFromDetails(player.player_name, isOpposing);
    const out = sub && playerNameMatches(sub.out, player.player_name);
    const depth = Math.max(8, Math.min(92, player.position_y));
    const lateral = Math.max(10, Math.min(90, player.position_x));
    const x = isMobile ? lateral : isOpposing ? 54 + depth * .4 : 46 - depth * .4;
    const y = isMobile ? isOpposing ? 54 + depth * .4 : 46 - depth * .4 : lateral;
    const shortName = player.player_name.split(' ').pop() || player.player_name;
    return (
      <div className="absolute z-10 -translate-x-1/2 -translate-y-1/2" style={{ left: `${x}%`, top: `${y}%` }}>
        <div className="relative mx-auto w-8 sm:w-9">
          {player.player_image_url ? <img src={player.player_image_url} alt={player.player_name} loading="lazy" className="h-8 w-8 rounded-full bg-muted object-cover sm:h-9 sm:w-9" /> : <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-xs text-muted-foreground sm:h-9 sm:w-9">{player.jersey_number}</div>}
          <div className="absolute -right-3 -top-2"><Rating player={player} /></div>
          {sub && <span title={`${out ? 'Sortie' : 'Entrée'} ${sub.minute}′`} className={`absolute -left-3 -top-5 flex flex-col items-center text-[9px] font-bold ${out ? 'football-out' : 'football-in'}`}><span className="text-[10px]">{sub.minute}′</span><FootballIcon type={out ? 'out' : 'in'} className="rounded-full bg-pitch text-sm" /></span>}
          <div className="absolute -left-2 bottom-0 flex flex-col gap-1">{cards.map((card, i) => <FootballIcon key={i} type={card.type === 'red' ? 'red' : card.type === 'second_yellow' ? 'second_yellow' : 'yellow'} className="h-3 w-3" />)}</div>
          <div className="absolute -bottom-1 -right-2 flex flex-col gap-0.5">{goals.map((g, i) => <FootballIcon key={`g${i}`} type="goal" className="rounded-full bg-pitch text-xs" />)}{assists.map((a, i) => <FootballIcon key={`a${i}`} type="assist" className="rounded-full bg-pitch text-xs" />)}</div>
        </div>
        <p title={player.player_name} className="mt-1 max-w-[64px] text-center text-[10px] font-semibold leading-tight sm:max-w-[56px] sm:text-[10px]"><span className="opacity-60">{player.jersey_number} </span>{shortName}</p>
      </div>
    );
  };

  const SubstitutePlayer = ({ player, isOpposing = false }: { player: FormationPlayer; isOpposing?: boolean }) => {
    const sub = getPlayerSubstitutionFromDetails(player.player_name, isOpposing);
    const entered = sub && playerNameMatches(sub.in, player.player_name);
    return <div className="flex min-w-0 items-center gap-2 border-b border-border py-2">
      {player.player_image_url ? <img src={player.player_image_url} alt={player.player_name} loading="lazy" className="h-7 w-7 shrink-0 rounded-full object-cover" /> : <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs">{player.jersey_number}</span>}
      <div className="min-w-0 flex-1"><p className="text-xs font-semibold"><span className="mr-1 text-muted-foreground">{player.jersey_number}</span>{player.player_name}</p><p className="text-[10px] text-muted-foreground">{player.player_position}</p></div>
      {entered && sub && <span className="football-in flex shrink-0 items-center gap-1 text-[10px]">{sub.minute}′<FootballIcon type="in" className="text-sm" /></span>}
      <Rating player={player} />
    </div>;
  };

  return (
    <section className="space-y-3">
      <div className="flex items-start justify-between gap-3 text-xs font-semibold">
        <div><span>Real Madrid</span><span className="ml-2 text-muted-foreground">{realMadridFormation?.formation}</span></div>
        <div className="text-right"><span>{getOpposingTeamName()}</span><span className="ml-2 text-muted-foreground">{opposingFormation?.formation}</span></div>
      </div>
      <div className="match-pitch relative w-full overflow-hidden rounded-md aspect-[9/21] md:aspect-[16/10]">
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" fill="none" stroke="hsl(var(--pitch-line))" strokeWidth=".5">
          <rect x="1" y="1" width="98" height="98" rx="1" />
          {isMobile ? <><path d="M0 50H100 M30 0V15H70V0 M40 0V7H60V0 M30 100V85H70V100 M40 100V93H60V100" /><ellipse cx="50" cy="50" rx="12" ry="6" /></> : <><path d="M50 0V100 M0 25H15V75H0 M0 38H6V62H0 M100 25H85V75H100 M100 38H94V62H100" /><ellipse cx="50" cy="50" rx="8" ry="13" /></>}
        </svg>
        {realMadridFormation?.players.filter(p => p.is_starter).map(player => <PlayerOnPitch key={player.id} player={player} />)}
        {opposingFormation?.players.filter(p => p.is_starter).map(player => <PlayerOnPitch key={player.id} player={player} isOpposing />)}
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {[realMadridFormation, opposingFormation].map((formation, i) => formation && <section key={formation.id} className="min-w-0">
          <h3 className="border-b border-border pb-2 text-xs font-semibold">Remplaçants {i === 0 ? 'Real Madrid' : getOpposingTeamName()}</h3>
          {formation.players.filter(p => !p.is_starter).map(player => <SubstitutePlayer key={player.id} player={player} isOpposing={i === 1} />)}
        </section>)}
      </div>
      <FootballIconCredits />
    </section>
  );
};
