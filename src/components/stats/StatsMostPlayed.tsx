
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

interface StatsMostPlayedProps {
  mostPlayed: any[] | undefined;
}

export const StatsMostPlayed = ({ mostPlayed }: StatsMostPlayedProps) => {
  return (
    <Card className="transform transition-all hover:shadow-lg">
      <CardHeader className="p-3 sm:p-4">
        <CardTitle>Plus de Matchs Joués</CardTitle>
      </CardHeader>
      <CardContent className="p-3 pt-0 sm:p-4 sm:pt-0">
        {mostPlayed && mostPlayed.length > 0 ? (
          <div className="overflow-x-auto">
            <Table className="compact-football-table">
              <TableHeader>
                <TableRow>
                  <TableHead>Joueur</TableHead>
                  <TableHead className="text-right">Matchs</TableHead>
                  <TableHead className="text-right">Minutes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mostPlayed.map((player) => (
                  <TableRow key={player.name} className="hover:bg-muted/50 transition-colors">
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-7 h-7 rounded-full overflow-hidden flex-shrink-0">
                          <img src={player.image_url} alt={player.name} className="w-full h-full object-cover" />
                        </div>
                        <span className="break-words leading-tight">{player.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">{player.matches}</TableCell>
                    <TableCell className="text-right">{player.minutes}</TableCell>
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
