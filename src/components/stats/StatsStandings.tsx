
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

interface StatsStandingsProps {
  standings: any[] | undefined;
}

export const StatsStandings = ({ standings }: StatsStandingsProps) => {
  return (
    <Card className="transform transition-all hover:shadow-lg">
      <CardHeader className="p-3 sm:p-4">
        <CardTitle className="text-sm sm:text-base">Classement</CardTitle>
      </CardHeader>
      <CardContent className="p-3 pt-0 sm:p-4 sm:pt-0">
        {standings && standings.length > 0 ? (
          <div className="overflow-x-auto">
            <Table className="compact-football-table">
              <TableHeader>
                <TableRow>
                  <TableHead>Pos</TableHead>
                  <TableHead>Équipe</TableHead>
                  <TableHead className="text-center">J</TableHead>
                  <TableHead className="text-center">V</TableHead>
                  <TableHead className="text-center">N</TableHead>
                  <TableHead className="text-center">D</TableHead>
                  <TableHead className="text-center">BP</TableHead>
                  <TableHead className="text-center">BC</TableHead>
                  <TableHead className="text-center">Pts</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {standings.map((team) => (
                  <TableRow key={team.team} className={team.team === "Real Madrid" ? "bg-madrid-blue/10 font-bold" : "hover:bg-muted/50"}>
                    <TableCell>{team.position}</TableCell>
                    <TableCell className="font-medium">{team.team}</TableCell>
                    <TableCell className="text-center">{team.played}</TableCell>
                    <TableCell className="text-center">{team.won}</TableCell>
                    <TableCell className="text-center">{team.drawn}</TableCell>
                    <TableCell className="text-center">{team.lost}</TableCell>
                    <TableCell className="text-center">{team.goalsFor}</TableCell>
                    <TableCell className="text-center">{team.goalsAgainst}</TableCell>
                    <TableCell className="text-center font-bold">{team.points}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="flex justify-center items-center h-20">
            <p className="text-muted-foreground">Aucune donnée disponible pour cette compétition</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
