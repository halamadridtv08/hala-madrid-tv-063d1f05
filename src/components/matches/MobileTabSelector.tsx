import React, { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { AlertCircle, Radio, ChevronDown, Check } from "lucide-react";
import { TacticalFormation } from "./TacticalFormation";
import { MatchEvents } from "./MatchEvents";
import { MatchStatistics } from "./MatchStatistics";
import { ProbableLineupFormation } from "./ProbableLineupFormation";
import { LiveBlog } from "./LiveBlog";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface MobileTabSelectorProps {
  match: any;
  isVisible: (key: string) => boolean;
  loading: boolean;
  realMadridLineup: any[];
  realMadridSubs: any[];
  finalOpposingLineup: any[];
  finalOpposingSubs: any[];
  absentPlayers: any[];
}

interface TabOption {
  value: string;
  label: string;
  hasLiveIndicator?: boolean;
}

export const MobileTabSelector = ({
  match,
  isVisible,
  loading,
  realMadridLineup,
  realMadridSubs,
  finalOpposingLineup,
  finalOpposingSubs,
  absentPlayers,
}: MobileTabSelectorProps) => {
  const isMobile = useIsMobile();
  const [activeTab, setActiveTab] = useState("tactical");
  const [isSelectOpen, setIsSelectOpen] = useState(false);

  const tabOptions: TabOption[] = [
    { value: "tactical", label: "Compositions" },
    ...(isVisible('live_blog_match') ? [{ value: "live-blog", label: "Live Blog", hasLiveIndicator: match.status === 'live' }] : []),
    { value: "events", label: "Événements" },
    { value: "stats", label: "Stats" },
    { value: "lineups", label: "Probables" },
    { value: "absents", label: "Absents" },
  ];

  const currentTabLabel = tabOptions.find(t => t.value === activeTab)?.label || "Compositions";

  const handleSelectTab = (value: string) => {
    setActiveTab(value);
    setIsSelectOpen(false);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case "tactical":
        return <TacticalFormation matchId={match.id} matchData={match} />;
      case "live-blog":
        return isVisible('live_blog_match') ? <LiveBlog matchId={match.id} /> : null;
      case "events":
        return <MatchEvents matchDetails={match.match_details} />;
      case "stats":
        return <MatchStatistics matchDetails={match.match_details} homeTeam={match.homeTeam.name} awayTeam={match.awayTeam.name} />;
      case "lineups":
        return (
          <Card>
            <CardContent className="p-2 sm:p-3">
              {loading ? (
                <div className="text-center py-8">
                  Chargement des compositions...
                </div>
              ) : (
                <ProbableLineupFormation
                  realMadridLineup={realMadridLineup}
                  realMadridSubs={realMadridSubs}
                  opposingLineup={finalOpposingLineup}
                  opposingSubs={finalOpposingSubs}
                  opposingTeamName={match.homeTeam.name === 'Real Madrid' ? match.awayTeam.name : match.homeTeam.name}
                  homeTeamName={match.homeTeam.name}
                />
              )}
            </CardContent>
          </Card>
        );
      case "absents":
        return (
          <Card>
            <CardContent className="p-2 sm:p-3">
              <div className="flex items-center mb-4">
                <AlertCircle className="h-5 w-5 text-amber-500 mr-2" />
                <h3 className="font-bold">Joueurs absents ou incertains</h3>
              </div>
              
              {absentPlayers.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">Aucun joueur absent pour ce match</p>
              ) : (
                <div className="overflow-x-auto">
                  <Table className="compact-football-table">
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-xs">Joueur</TableHead>
                        <TableHead className="text-xs">Équipe</TableHead>
                        <TableHead className="text-xs">Raison</TableHead>
                        <TableHead className="text-xs">Retour</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {absentPlayers.map(player => (
                        <TableRow key={player.id}>
                          <TableCell className="font-medium text-xs">{player.player_name}</TableCell>
                          <TableCell className="text-xs">{player.team_type === 'real_madrid' ? 'Real Madrid' : 'Adverse'}</TableCell>
                          <TableCell className="text-xs">{player.reason}</TableCell>
                          <TableCell className="text-xs">{player.return_date ? new Date(player.return_date).toLocaleDateString('fr-FR') : '-'}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        );
      default:
        return null;
    }
  };

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-2 min-w-0">
      <div className="overflow-x-auto border-b border-border">
        <TabsList className="inline-flex h-10 min-w-full justify-start gap-1 rounded-none bg-transparent p-0">
          {tabOptions.map(option => (
            <TabsTrigger key={option.value} value={option.value} className="h-10 shrink-0 rounded-none border-b-2 border-transparent px-3 text-xs sm:text-sm data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none">
              {option.hasLiveIndicator && <Radio className="mr-1 h-3 w-3 text-destructive" />}
              {option.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      <div className="mt-3 min-w-0">{renderTabContent()}</div>
    </Tabs>
  );
};
