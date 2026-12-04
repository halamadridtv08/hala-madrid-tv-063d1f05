import { FootballIconCredits } from './FootballIcon';
import { CaptainMark, PlayerMatchPortrait, PlayerMatchRating } from './PlayerMatchPortrait';
import { useIsMobile } from '@/hooks/use-mobile';
import React, { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { Users } from "lucide-react";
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
  is_captain?: boolean;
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
  const Rating = ({ player }: { player: FormationPlayer }) => <PlayerMatchRating rating={player.player_rating} best={manOfTheMatch?.id === player.id} />;

  const isCaptain = (player: FormationPlayer, isOpposing: boolean) => {
    const captain = matchData?.match_details?.captains?.[isOpposing ? 'opposing' : 'real_madrid'];
    return player.is_captain === true || (typeof captain === 'string' && (
      captain === player.player_id || captain === player.opposing_player_id || playerNameMatches(captain, player.player_name)
    ));
  };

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
        <PlayerMatchPortrait name={player.player_name} image={player.player_image_url} number={player.jersey_number} rating={player.player_rating} best={manOfTheMatch?.id === player.id} goals={goals.length} assists={assists.length} cards={cards.map(card => card.type)} substitution={sub ? { minute: sub.minute, outgoing: Boolean(out) } : undefined} />
        <p title={player.player_name} className="mx-auto mt-2 w-14 break-words text-center text-[10px] font-semibold leading-tight"><span className="inline-flex items-center">{isCaptain(player, isOpposing) && <CaptainMark />}<span className="mr-1 opacity-60">{player.jersey_number}</span></span>{shortName}</p>
      </div>
    );
  };

  const SubstitutePlayer = ({ player, isOpposing = false }: { player: FormationPlayer; isOpposing?: boolean }) => {
    const sub = getPlayerSubstitutionFromDetails(player.player_name, isOpposing);
    return <div className="flex min-w-0 items-center gap-4 border-b border-border px-3 py-5">
      <div className="shrink-0"><PlayerMatchPortrait name={player.player_name} image={player.player_image_url} number={player.jersey_number} rating={0} best={false} goals={getPlayerGoalsFromDetails(player.player_name, isOpposing).length} assists={getPlayerAssistsFromDetails(player.player_name, isOpposing).length} cards={getPlayerCardsFromDetails(player.player_name, isOpposing).map(card => card.type)} substitution={sub ? { minute: sub.minute, outgoing: playerNameMatches(sub.out, player.player_name) } : undefined} /></div>
      <div className="min-w-0 flex-1"><p className="text-xs font-semibold">{isCaptain(player, isOpposing) && <CaptainMark />}<span className="mr-1 text-muted-foreground">{player.jersey_number}</span>{player.player_name}</p><p className="text-[10px] text-muted-foreground">{player.player_position}</p></div>
      <div className="shrink-0"><Rating player={player} /></div>
    </div>;
  };

  return (
    <section className="space-y-3">
      <div className="flex items-start justify-between gap-3 text-xs font-semibold">
        <div><span>Real Madrid</span><span className="ml-2 text-muted-foreground">{realMadridFormation?.formation}</span></div>
        <div className="text-right"><span>{getOpposingTeamName()}</span><span className="ml-2 text-muted-foreground">{opposingFormation?.formation}</span></div>
      </div>
      <div className="match-pitch relative w-full overflow-hidden rounded-md aspect-[9/25] md:aspect-[16/10]">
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
