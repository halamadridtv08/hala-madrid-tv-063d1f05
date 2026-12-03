import { FootballIcon, FootballIconCredits } from '@/components/matches/FootballIcon';
import { useLaLigaStandings } from "@/hooks/useFootballApi";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Trophy, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSiteContent } from "@/hooks/useSiteContent";

export const LaLigaStandings = () => {
  const { getContent } = useSiteContent();
  const currentSeason = getContent("current_season", "2025/26");
  const { standings, loading, error, refetch, realMadridId } = useLaLigaStandings();

  if (loading) {
    return (
      <Card>
        <CardHeader className="p-3 sm:p-4">
          <CardTitle className="flex items-center gap-2 text-sm sm:text-base">
            <FootballIcon type="trophy" />
            Classement La Liga {currentSeason}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-3 pt-0 sm:p-4 sm:pt-0">
          <div className="space-y-2">
            {Array.from({ length: 10 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader className="p-3 sm:p-4">
          <CardTitle className="flex items-center gap-2 text-destructive">
            <Trophy className="h-5 w-5" />
            Erreur de chargement
          </CardTitle>
        </CardHeader>
        <CardContent className="p-3 pt-0 sm:p-4 sm:pt-0">
          <p className="text-muted-foreground mb-4">{error}</p>
          <Button onClick={refetch} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Réessayer
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 p-3 sm:p-4">
        <CardTitle className="flex items-center gap-2 text-sm sm:text-base">
          <FootballIcon type="trophy" />
          Classement La Liga {currentSeason}
        </CardTitle>
        <Button aria-label="Actualiser le classement" onClick={refetch} variant="ghost" size="sm">
          <RefreshCw className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="p-3 pt-0 sm:p-4 sm:pt-0">
        <div className="overflow-x-auto">
          <Table className="compact-football-table">
            <TableHeader>
              <TableRow>
                <TableHead className="w-8">Pos</TableHead>
                <TableHead>Équipe</TableHead>
                <TableHead className="text-center w-8">J</TableHead>
                <TableHead className="hidden sm:table-cell text-center w-8">V</TableHead>
                <TableHead className="hidden sm:table-cell text-center w-8">N</TableHead>
                <TableHead className="hidden sm:table-cell text-center w-8">D</TableHead>
                <TableHead className="hidden sm:table-cell text-center w-8">BP</TableHead>
                <TableHead className="hidden sm:table-cell text-center w-8">BC</TableHead>
                <TableHead className="text-center w-8">Diff</TableHead>
                <TableHead className="text-center w-10 font-bold">Pts</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {standings.map((team) => (
                <TableRow
                  key={team.rank}
                  className={team.team.id === realMadridId ? 'bg-primary/10 font-semibold' : ''}
                >
                  <TableCell className="font-medium">{team.rank}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 text-sm sm:text-base">
                      <img
                        src={team.team.logo}
                        alt={team.team.name}
                        className="w-5 h-5 shrink-0 object-contain"
                      />
                      <span className="truncate max-w-[120px] sm:max-w-none text-xs sm:text-sm">
                        {team.team.name}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">{team.all.played}</TableCell>
                  <TableCell className="hidden sm:table-cell text-center text-green-600">{team.all.win}</TableCell>
                  <TableCell className="hidden sm:table-cell text-center text-muted-foreground">{team.all.draw}</TableCell>
                  <TableCell className="hidden sm:table-cell text-center text-destructive">{team.all.lose}</TableCell>
                  <TableCell className="hidden sm:table-cell text-center">{team.all.goals.for}</TableCell>
                  <TableCell className="hidden sm:table-cell text-center">{team.all.goals.against}</TableCell>
                  <TableCell className="text-center">
                    <span className={team.goalsDiff > 0 ? 'text-green-600' : team.goalsDiff < 0 ? 'text-destructive' : ''}>
                      {team.goalsDiff > 0 ? '+' : ''}{team.goalsDiff}
                    </span>
                  </TableCell>
                  <TableCell className="text-center font-bold text-sm">{team.points}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <FootballIconCredits />
      </CardContent>
    </Card>
  );
};
