import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "react-router-dom";
import { Calendar, Clock, MapPin, ChevronRight, Activity, RefreshCw, Users, Goal, LayoutGrid, List } from "lucide-react";
import { CompactMatchCard } from "@/components/matches/CompactMatchCard";
import { MatchDetail } from "@/components/matches/MatchDetail";
import { TeamFormation } from "@/components/matches/TeamFormation";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useMatches } from "@/hooks/useMatches";
import { Match } from "@/types/Match";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { SEOHead } from "@/components/SEOHead";
const Matches = () => {
  const [selectedMatch, setSelectedMatch] = useState<any>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [showFormations, setShowFormations] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [selectedCompetition, setSelectedCompetition] = useState<string>("all");
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const {
    upcomingMatches,
    pastMatches,
    loading,
    error,
    refetch
  } = useMatches();

  // Fonction de synchronisation manuelle
  const handleSyncMatches = async () => {
    setSyncing(true);
    try {
      const {
        data,
        error
      } = await supabase.functions.invoke('sync-matches');
      if (error) throw error;
      toast.success('Synchronisation réussie');
      refetch(); // Recharger les données
    } catch (error) {
      console.error('Erreur lors de la synchronisation:', error);
      toast.error('Erreur lors de la synchronisation');
    } finally {
      setSyncing(false);
    }
  };

  // Convertir les matchs Supabase au format attendu par les composants
  const formatMatchForDisplay = (match: Match) => {
    // Extraire les buteurs avec toutes leurs infos depuis match_details
    let scorers: Array<{
      name: string;
      team: string;
      minute: number;
    }> = [];
    if (match.match_details && typeof match.match_details === 'object') {
      const details = match.match_details as any;
      // Vérifier d'abord dans details.goals (nouveau format)
      const goalsArray = details.goals || details.events?.goals;
      if (goalsArray && Array.isArray(goalsArray)) {
        scorers = goalsArray.map((goal: any) => ({
          name: (goal.scorer || goal.player || '').replace(/_/g, ' ').split(' ').map((word: string) => word.charAt(0).toUpperCase() + word.slice(1)).join(' '),
          team: goal.team || '',
          minute: goal.minute || 0,
          type: goal.type || goal.goal_type || null // Ajouter le type de but
        })).filter((goal: { name: string }) => goal.name);
      }
    }
    return {
      id: match.id,
      competition: match.competition || 'Match amical',
      round: '',
      date: match.match_date,
      homeTeam: {
        name: match.home_team,
        logo: match.home_team_logo || (match.home_team === 'Real Madrid' ? "https://upload.wikimedia.org/wikipedia/en/thumb/5/56/Real_Madrid_CF.svg/1200px-Real_Madrid_CF.svg.png" : "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0c/Sport_balls.svg/1200px-Sport_balls.svg.png"),
        score: match.home_score
      },
      awayTeam: {
        name: match.away_team,
        logo: match.away_team_logo || (match.away_team === 'Real Madrid' ? "https://upload.wikimedia.org/wikipedia/en/thumb/5/56/Real_Madrid_CF.svg/1200px-Real_Madrid_CF.svg.png" : "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0c/Sport_balls.svg/1200px-Sport_balls.svg.png"),
        score: match.away_score
      },
      venue: match.venue,
      tickets: match.home_team === 'Real Madrid',
      scorers: scorers,
      match_details: match.match_details,
      status: match.status,
      stats: {},
      timeline: []
    };
  };
  const formattedUpcomingMatches = upcomingMatches.map(formatMatchForDisplay);
  const formattedPastMatches = pastMatches.map(formatMatchForDisplay);

  // Filtrer par compétition
  const filterByCompetition = (matches: any[]) => {
    if (selectedCompetition === "all") return matches;
    return matches.filter(match => {
      const normalizedMatch = match.competition?.toUpperCase();
      const normalizedFilter = selectedCompetition.toUpperCase();

      // Gérer Champions League avec différentes variantes
      if (normalizedFilter.includes('CHAMPIONS')) {
        return normalizedMatch?.includes('CHAMPIONS') || normalizedMatch?.includes('LIGUE DES CHAMPIONS');
      }
      // Gérer La Liga
      if (normalizedFilter === 'LA LIGA' || normalizedFilter === 'LALIGA') {
        return normalizedMatch === 'LALIGA' || normalizedMatch === 'LA LIGA';
      }
      return match.competition?.toLowerCase() === selectedCompetition.toLowerCase();
    });
  };
  const filteredUpcomingMatches = filterByCompetition(formattedUpcomingMatches);
  const filteredPastMatches = filterByCompetition(formattedPastMatches);

  // Obtenir la liste unique des compétitions
  const competitions = Array.from(new Set([...upcomingMatches, ...pastMatches].map(m => {
    // Normaliser les noms de compétition
    const comp = m.competition?.toUpperCase();
    if (comp?.includes('CHAMPIONS') || comp?.includes('LIGUE DES CHAMPIONS')) {
      return 'UEFA Champions League';
    }
    if (comp === 'LALIGA' || comp === 'LA LIGA') {
      return 'La Liga';
    }
    return m.competition;
  }).filter(Boolean)));
  const formatMatchDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(date);
  };
  const formatMatchTime = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('fr-FR', {
      hour: 'numeric',
      minute: 'numeric'
    }).format(date);
  };
  const getCompetitionColor = (competition: string) => {
    switch (competition) {
      case "La Liga":
        return "bg-green-600";
      case "Ligue des Champions":
        return "bg-blue-600";
      case "Copa del Rey":
        return "bg-purple-600";
      default:
        return "bg-gray-600";
    }
  };
  const handleOpenMatchDetail = (match: any) => {
    setSelectedMatch(match);
    setIsDetailOpen(true);
  };
  const handleOpenFormations = (match: any) => {
    setSelectedMatch(match);
    setShowFormations(true);
  };
  return <>
      <SEOHead
        title="Matchs Real Madrid"
        description="Tous les matchs du Real Madrid : prochaines rencontres, résultats, compositions et compétitions (Liga, Champions League, Coupe)."
        url="/matches"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: 'Matchs Real Madrid',
          itemListElement: upcomingMatches.slice(0, 20).map((m, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            item: {
              '@type': 'SportsEvent',
              name: `${m.home_team} vs ${m.away_team}`,
              startDate: m.match_date,
              eventStatus: 'https://schema.org/EventScheduled',
              eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
              location: m.venue
                ? { '@type': 'Place', name: m.venue }
                : undefined,
              homeTeam: { '@type': 'SportsTeam', name: m.home_team },
              awayTeam: { '@type': 'SportsTeam', name: m.away_team },
              sport: 'Football',
              ...(m.competition ? { superEvent: { '@type': 'SportsEvent', name: m.competition } } : {}),
            },
          })),
        }}
      />
      <Navbar />
      <main className="min-h-screen">
        <div className="bg-primary py-4">
          <div className="madrid-container">
            <h1 className="text-2xl font-bold text-primary-foreground">Matchs</h1>
          </div>
        </div>

        <div className="madrid-container py-4">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-4">
              <h2 className="text-lg font-bold">Calendrier des matchs</h2>
              {loading && <RefreshCw className="h-5 w-5 animate-spin text-madrid-blue" />}
            </div>
            
          </div>

          {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
              {error}
            </div>}
          
          {/* Filtres de compétition et mode de vue */}
          <div className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex flex-wrap gap-2">
              <Button variant={selectedCompetition === "all" ? "default" : "outline"} onClick={() => setSelectedCompetition("all")} size="sm" className="transition-all duration-200">
                Toutes les compétitions
              </Button>
              {competitions.map(comp => <Button key={comp} variant={selectedCompetition === comp ? "default" : "outline"} onClick={() => setSelectedCompetition(comp as string)} size="sm" className="transition-all duration-200">
                  {comp}
                </Button>)}
            </div>
            
            {/* Bouton de basculement de vue */}
            <div className="flex gap-2">
              <Button variant={viewMode === 'grid' ? 'default' : 'outline'} size="sm" onClick={() => setViewMode('grid')} className="transition-all duration-200">
                <LayoutGrid className="h-4 w-4 mr-2" />
                Grille
              </Button>
              <Button variant={viewMode === 'list' ? 'default' : 'outline'} size="sm" onClick={() => setViewMode('list')} className="transition-all duration-200">
                <List className="h-4 w-4 mr-2" />
                Liste
              </Button>
            </div>
          </div>
          
          <Tabs defaultValue="upcoming" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="upcoming">Prochains matchs ({filteredUpcomingMatches.length})</TabsTrigger>
              <TabsTrigger value="past">Matchs passés ({filteredPastMatches.length})</TabsTrigger>
            </TabsList>
            
            <TabsContent value="upcoming">
              {loading ? <div className="flex justify-center py-12">
                  <RefreshCw className="h-8 w-8 animate-spin text-madrid-blue" />
                </div> : filteredUpcomingMatches.length === 0 ? <div className="text-center py-12 text-gray-500">
                  <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Aucun match programmé pour le moment</p>
                </div> : <div className={viewMode === 'grid' ? 'grid gap-3 lg:grid-cols-2' : 'grid gap-3'}>
                  {filteredUpcomingMatches.map(match => <CompactMatchCard key={match.id} match={match} onDetails={() => handleOpenMatchDetail(match)} onFormation={() => handleOpenFormations(match)} />)}
                </div>}
            </TabsContent>
            
            <TabsContent value="past">
              {loading ? <div className="flex justify-center py-12">
                  <RefreshCw className="h-8 w-8 animate-spin text-madrid-blue" />
                </div> : filteredPastMatches.length === 0 ? <div className="text-center py-12 text-gray-500">
                  <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Aucun match passé trouvé</p>
                </div> : <div className={viewMode === 'grid' ? 'grid gap-3 lg:grid-cols-2' : 'grid gap-3'}>
                  {filteredPastMatches.map(match => <CompactMatchCard key={match.id} match={match} onDetails={() => handleOpenMatchDetail(match)} onFormation={() => handleOpenFormations(match)} />)}
                </div>}
            </TabsContent>
          </Tabs>
        </div>
      </main>
      <Footer />
      
      <MatchDetail match={selectedMatch} isOpen={isDetailOpen} onClose={() => setIsDetailOpen(false)} />

      {/* Team Formations Dialog */}
      <Dialog open={showFormations} onOpenChange={setShowFormations}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Compositions d'équipe</DialogTitle>
          </DialogHeader>
          {selectedMatch && <TeamFormation match={selectedMatch} />}
        </DialogContent>
      </Dialog>
    </>;
};
export default Matches;