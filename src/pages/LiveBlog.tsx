import { FootballIconCredits } from '@/components/matches/FootballIcon';
import { playerPortrait } from '@/lib/matchPresentation';
import { useParams, useNavigate } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format, differenceInMinutes } from 'date-fns';
import { fr, es, enUS } from 'date-fns/locale';
import { Radio, Goal, AlertTriangle, Clock, MessageSquare, Zap, ArrowLeft, MapPin, Users, Flag, RefreshCw, CircleDot, Play, Pause, Square } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useLiveBlog, LiveBlogEntry } from '@/hooks/useLiveBlog';
import { useMatchTimer } from '@/hooks/useMatchTimer';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { Match } from '@/types/Match';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { SEOHead } from '@/components/SEOHead';
import { LiveBlogEntryCard, LiveBlogPlayer } from '@/components/liveblog/LiveBlogEntryCard';
import { LiveBlogComments } from '@/components/liveblog/LiveBlogComments';
import { useLiveBlogReactions } from '@/hooks/useLiveBlogSocial';
import { useMatchTimezone, TimezoneToggle } from '@/hooks/useMatchTimezone';

const translations = {
  fr: {
    liveBlog: "Live Blog",
    back: "Retour",
    live: "EN DIRECT",
    finished: "Terminé",
    upcoming: "À venir",
    noEvents: "Aucun événement pour le moment",
    waitingForUpdates: "En attente des mises à jour...",
    matchNotFound: "Match introuvable",
    minute: "min",
    halftime: "Mi-temps",
    fulltime: "Fin du match",
    kickoff: "Coup d'envoi"
  },
  en: {
    liveBlog: "Live Blog",
    back: "Back",
    live: "LIVE",
    finished: "Finished",
    upcoming: "Upcoming",
    noEvents: "No events yet",
    waitingForUpdates: "Waiting for updates...",
    matchNotFound: "Match not found",
    minute: "min",
    halftime: "Half-time",
    fulltime: "Full-time",
    kickoff: "Kick-off"
  },
  es: {
    liveBlog: "En Vivo",
    back: "Volver",
    live: "EN VIVO",
    finished: "Finalizado",
    upcoming: "Próximo",
    noEvents: "Sin eventos aún",
    waitingForUpdates: "Esperando actualizaciones...",
    matchNotFound: "Partido no encontrado",
    minute: "min",
    halftime: "Descanso",
    fulltime: "Final del partido",
    kickoff: "Inicio"
  }
};

const getEntryIcon = (entryType: string) => {
  switch (entryType) {
    case 'goal':
      return <Goal className="w-5 h-5 text-green-500" />;
    case 'card':
      return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
    case 'substitution':
      return <RefreshCw className="w-5 h-5 text-blue-500" />;
    case 'important':
      return <Radio className="w-5 h-5 text-red-500 animate-pulse" />;
    case 'halftime':
      return <Pause className="w-5 h-5 text-orange-500" />;
    case 'kickoff':
      return <Play className="w-5 h-5 text-green-500" />;
    case 'fulltime':
      return <Square className="w-5 h-5 text-muted-foreground" />;
    case 'corner':
      return <Flag className="w-5 h-5 text-purple-500" />;
    case 'foul':
      return <Users className="w-5 h-5 text-orange-500" />;
    case 'chance':
      return <CircleDot className="w-5 h-5 text-cyan-500" />;
    default:
      return <MessageSquare className="w-5 h-5 text-muted-foreground" />;
  }
};

const getEntryBadgeColor = (entryType: string) => {
  switch (entryType) {
    case 'goal':
      return 'bg-green-500/20 text-green-600 border-green-500/30';
    case 'card':
      return 'bg-yellow-500/20 text-yellow-600 border-yellow-500/30';
    case 'substitution':
      return 'bg-blue-500/20 text-blue-600 border-blue-500/30';
    case 'important':
      return 'bg-red-500/20 text-red-600 border-red-500/30';
    case 'halftime':
    case 'fulltime':
    case 'kickoff':
      return 'bg-orange-500/20 text-orange-600 border-orange-500/30';
    case 'corner':
      return 'bg-purple-500/20 text-purple-600 border-purple-500/30';
    case 'foul':
      return 'bg-orange-500/20 text-orange-600 border-orange-500/30';
    case 'chance':
      return 'bg-cyan-500/20 text-cyan-600 border-cyan-500/30';
    default:
      return 'bg-muted text-muted-foreground';
  }
};

const getEntryLabel = (entryType: string) => {
  const labels: Record<string, string> = {
    goal: 'But ⚽',
    card: 'Carton',
    substitution: 'Remplacement',
    important: 'Important',
    update: 'Mise à jour',
    halftime: 'Mi-temps',
    fulltime: 'Fin',
    kickoff: 'Coup d\'envoi',
    corner: 'Corner',
    foul: 'Faute',
    chance: 'Occasion'
  };
  return labels[entryType] || entryType;
};

const LiveBlog = () => {
  const { matchId } = useParams();
  const navigate = useNavigate();
  const { language } = useLanguage();
  const t = translations[language];
  const dateLocale = language === 'es' ? es : language === 'en' ? enUS : fr;
  
  const [match, setMatch] = useState<Match | null>(null);
  const [loading, setLoading] = useState(true);
  const [matchMinute, setMatchMinute] = useState(0);
  const [players, setPlayers] = useState<Record<string, LiveBlogPlayer>>({});
  
  const { entries, loading: entriesLoading } = useLiveBlog(matchId);
  const { currentMinute: manualMinute, timerSettings } = useMatchTimer(matchId || '');
  const { counts: reactionCounts, mine: myReactions, toggleReaction } = useLiveBlogReactions(matchId);

  // Filtres + chargement progressif
  const [typeFilter, setTypeFilter] = useState('all');
  const [playerFilter, setPlayerFilter] = useState('all');
  const [periodFilter, setPeriodFilter] = useState('all');
  const [visibleCount, setVisibleCount] = useState(15);

  const availableTypes = useMemo(
    () => Array.from(new Set(entries.map((e) => e.entry_type).filter(Boolean))) as string[],
    [entries]
  );

  const playerOptions = useMemo(() => Object.values(players), [players]);

  const filteredEntries = useMemo(
    () =>
      entries.filter((entry) => {
        if (typeFilter !== 'all' && entry.entry_type !== typeFilter) return false;
        if (
          playerFilter !== 'all' &&
          entry.player_id !== playerFilter &&
          entry.assist_player_id !== playerFilter &&
          entry.substituted_player_id !== playerFilter
        )
          return false;
        if (periodFilter !== 'all') {
          const minute = entry.minute ?? 0;
          if (periodFilter === 'first' && minute > 45) return false;
          if (periodFilter === 'second' && minute <= 45) return false;
        }
        return true;
      }),
    [entries, typeFilter, playerFilter, periodFilter]
  );

  const visibleEntries = useMemo(
    () => filteredEntries.slice(0, visibleCount),
    [filteredEntries, visibleCount]
  );

  useEffect(() => {
    setVisibleCount(15);
  }, [typeFilter, playerFilter, periodFilter]);

  useEffect(() => {
    const fetchPlayers = async () => {
      const [{ data: squad }, { data: opponents }] = await Promise.all([
        supabase.from('players').select('id, name, jersey_number, position, image_url, profile_image_url, formation_image_url'),
        supabase.from('opposing_players').select('id, name, jersey_number, position, photo_url, formation_image_url'),
      ]);

      const map: Record<string, LiveBlogPlayer> = {};
      (squad || []).forEach((p: any) => {
        map[p.id] = {
          id: p.id,
          name: p.name,
          jersey_number: p.jersey_number,
          position: p.position,
          image_url: playerPortrait(p),
        };
      });
      (opponents || []).forEach((p: any) => {
        map[p.id] = {
          id: p.id,
          name: p.name,
          jersey_number: p.jersey_number,
          position: p.position,
          image_url: p.formation_image_url || p.photo_url,
        };
      });
      setPlayers(map);
    };

    fetchPlayers();
  }, []);

  useEffect(() => {
    const fetchMatch = async () => {
      if (!matchId) return;
      
      const { data, error } = await supabase
        .from('matches')
        .select('*')
        .eq('id', matchId)
        .single();
      
      if (!error && data) {
        setMatch(data as Match);
      }
      setLoading(false);
    };
    
    fetchMatch();

    // Real-time subscription for match updates
    const channel = supabase
      .channel(`match-${matchId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'matches',
          filter: `id=eq.${matchId}`
        },
        (payload) => {
          if (payload.new) {
            setMatch(payload.new as Match);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [matchId]);

  // Calculate match minute (fallback only if no manual timer)
  useEffect(() => {
    if (!match || match.status !== 'live' || timerSettings?.timer_started_at) return;

    const calculateMinute = () => {
      const matchStart = new Date(match.match_date);
      const now = new Date();
      const minutes = differenceInMinutes(now, matchStart);
      setMatchMinute(Math.max(0, Math.min(minutes, 120)));
    };

    calculateMinute();
    const interval = setInterval(calculateMinute, 60000);

    return () => clearInterval(interval);
  }, [match, timerSettings?.timer_started_at]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <Skeleton className="h-40 w-full mb-6" />
          <Skeleton className="h-20 w-full mb-4" />
          <Skeleton className="h-20 w-full mb-4" />
        </div>
        <FootballIconCredits />
      <Footer />
      </div>
    );
  }

  if (!match) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold text-foreground mb-4">{t.matchNotFound}</h1>
          <Button onClick={() => navigate('/')} variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            {t.back}
          </Button>
        </div>
        <FootballIconCredits />
      <Footer />
      </div>
    );
  }

  const matchDate = new Date(match.match_date);
  const isLive = match.status === 'live';
  const isFinished = match.status === 'finished';
  const ownSide: 'home' | 'away' = /real madrid/i.test(match.home_team || '') ? 'home' : 'away';

  // Detect halftime: timer is paused after first half (current_half = 1, is_paused = true)
  const isHalftime = timerSettings?.current_half === 1 && timerSettings?.is_paused === true;

  const formatMinuteLabel = (minute: string | number) => {
    const s = String(minute);
    return s.includes("'") ? s : `${s}'`;
  };

  const displayMinute = timerSettings?.timer_started_at ? manualMinute : `${matchMinute}`;

  return (
    <div className="min-h-screen bg-background">
      <SEOHead 
        title={`${match.home_team} vs ${match.away_team} - ${t.liveBlog}`}
        description={`Suivez en direct ${match.home_team} vs ${match.away_team} - ${match.competition}`}
      />
      <Navbar />
      
      {/* Match Header */}
      <div className="bg-[hsl(222,47%,20%)] text-white">
        <div className="container mx-auto px-4 py-6">
          {/* Back button */}
          <Button 
            variant="ghost" 
            onClick={() => navigate('/')}
            className="text-white/70 hover:text-white hover:bg-white/10 mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {t.back}
          </Button>

          {/* Competition & Venue info */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div className="text-sm text-white/70">
              <span className="font-semibold text-white block">{match.competition || "Football"}</span>
              {match.venue && (
                <div className="flex items-center gap-2 mt-1">
                  <MapPin className="h-3 w-3" />
                  <span>{match.venue}</span>
                </div>
              )}
              <span className="block mt-1">
                <LiveBlogMatchTime date={matchDate} />
              </span>
            </div>
            
            {/* Status Badge */}
            <div>
              {isLive && (
                <Badge className="bg-red-500 text-white animate-pulse text-sm px-4 py-1">
                  {t.live}
                </Badge>
              )}
              {isFinished && (
                <Badge variant="secondary" className="text-sm px-4 py-1">
                  {t.finished}
                </Badge>
              )}
              {!isLive && !isFinished && (
                <Badge variant="outline" className="border-white/30 text-white text-sm px-4 py-1">
                  {t.upcoming}
                </Badge>
              )}
            </div>
          </div>

          {/* Teams and Score */}
          <div className="flex items-center justify-center gap-4 md:gap-8 py-6">
            {/* Home Team */}
            <div className="flex flex-col items-center gap-2 flex-1">
              {match.home_team_logo && (
                <img 
                  src={match.home_team_logo} 
                  alt={match.home_team}
                  className="w-16 h-16 md:w-24 md:h-24 object-contain"
                />
              )}
              <span className="text-lg md:text-2xl font-bold text-center">{match.home_team}</span>
            </div>

            {/* Score */}
            <div className="flex flex-col items-center gap-2">
              <div className="flex items-center gap-3 md:gap-4">
                <span className="text-4xl md:text-6xl font-bold">{match.home_score ?? 0}</span>
                <span className="text-2xl text-white/50">-</span>
                <span className="text-4xl md:text-6xl font-bold">{match.away_score ?? 0}</span>
              </div>
              {isLive && (
                <div className={`px-4 py-1 rounded-full ${
                  isHalftime 
                    ? 'bg-amber-500/20 border border-amber-500/50' 
                    : 'bg-red-500/20 border border-red-500/50'
                }`}>
                  <span className={`text-sm font-bold ${
                    isHalftime 
                      ? 'text-amber-400' 
                      : 'text-red-400 animate-pulse'
                  }`}>
                    {isHalftime ? t.halftime : formatMinuteLabel(displayMinute)}
                  </span>
                </div>
              )}
            </div>

            {/* Away Team */}
            <div className="flex flex-col items-center gap-2 flex-1">
              {match.away_team_logo && (
                <img 
                  src={match.away_team_logo} 
                  alt={match.away_team}
                  className="w-16 h-16 md:w-24 md:h-24 object-contain"
                />
              )}
              <span className="text-lg md:text-2xl font-bold text-center">{match.away_team}</span>
            </div>
          </div>

          {/* Match Stats Summary */}
          {(isLive || isFinished) && entries.length > 0 && (
            <div className="flex items-center justify-center gap-6 py-4 border-t border-white/10">
              <div className="flex items-center gap-2 text-sm text-white/70">
                <span className="font-semibold text-white">{entries.length}</span>
                <span>événements</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Live Blog Entries */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
            <Radio className={`w-5 h-5 ${isLive ? 'text-red-500 animate-pulse' : 'text-muted-foreground'}`} />
            {t.liveBlog}
          </h2>

          {/* Filtres */}
          {!entriesLoading && entries.length > 0 && (
            <div className="mb-6 flex flex-wrap gap-2">
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-[170px]">
                  <SelectValue placeholder="Type d'événement" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les événements</SelectItem>
                  {availableTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={playerFilter} onValueChange={setPlayerFilter}>
                <SelectTrigger className="w-[170px]">
                  <SelectValue placeholder="Joueur" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les joueurs</SelectItem>
                  {playerOptions.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={periodFilter} onValueChange={setPeriodFilter}>
                <SelectTrigger className="w-[170px]">
                  <SelectValue placeholder="Période" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tout le match</SelectItem>
                  <SelectItem value="first">1re mi-temps (1-45)</SelectItem>
                  <SelectItem value="second">2e mi-temps (46+)</SelectItem>
                </SelectContent>
              </Select>

              {(typeFilter !== 'all' || playerFilter !== 'all' || periodFilter !== 'all') && (
                <Button
                  variant="ghost"
                  onClick={() => {
                    setTypeFilter('all');
                    setPlayerFilter('all');
                    setPeriodFilter('all');
                  }}
                >
                  Réinitialiser
                </Button>
              )}
            </div>
          )}

          {entriesLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-24 w-full" />
              ))}
            </div>
          ) : filteredEntries.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Clock className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <p className="text-muted-foreground">
                  {entries.length === 0 ? t.waitingForUpdates : 'Aucun événement ne correspond à ces filtres.'}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              <AnimatePresence mode="popLayout">
                {visibleEntries.map((entry, index) => (
                  <LiveBlogEntryCard
                    key={entry.id}
                    entry={entry}
                    index={index}
                    players={players}
                    ownSide={ownSide}
                    ownTeamLogo={ownSide === 'home' ? match.home_team_logo : match.away_team_logo}
                    opponentLogo={ownSide === 'home' ? match.away_team_logo : match.home_team_logo}
                    reactionCounts={reactionCounts[entry.id] || {}}
                    myReactions={myReactions[entry.id] || []}
                    onToggleReaction={(emoji) => toggleReaction(entry.id, emoji)}
                  />
                ))}
              </AnimatePresence>

              {visibleEntries.length < filteredEntries.length && (
                <div className="pt-2 text-center">
                  <Button variant="outline" onClick={() => setVisibleCount((c) => c + 15)}>
                    Charger plus ({filteredEntries.length - visibleEntries.length} restants)
                  </Button>
                </div>
              )}
            </div>
          )}

          <LiveBlogComments matchId={match.id} />
        </div>
      </div>

      <FootballIconCredits />
      <Footer />
    </div>
  );
};

export default LiveBlog;

function LiveBlogMatchTime({ date }: { date: Date }) {
  const { formatDateTime } = useMatchTimezone();
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      {formatDateTime(date, { weekday: "long", day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}
      <TimezoneToggle />
    </span>
  );
}
