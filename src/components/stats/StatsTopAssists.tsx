import { FootballIcon } from '@/components/matches/FootballIcon';

import { ChartLine } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import { LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip } from "recharts";

interface StatsTopAssistsProps {
  topAssists: any[] | undefined;
}

export const StatsTopAssists = ({ topAssists }: StatsTopAssistsProps) => {
  return (
    <Card className="transform transition-all hover:shadow-lg">
      <CardHeader className="p-3 sm:p-4">
        <CardTitle className="flex items-center gap-2 text-sm sm:text-base">
          <FootballIcon type="assist" />
          Meilleurs Passeurs
        </CardTitle>
      </CardHeader>
      <CardContent className="p-3 pt-0 sm:p-4 sm:pt-0">
        {topAssists && topAssists.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <div className="overflow-x-auto">
              <ChartContainer
                config={{
                  assists: { color: "#FEBE10" }
                }}
                className="h-44 w-full min-w-0 aspect-auto sm:h-52"
              >
                <LineChart data={topAssists}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip content={<ChartTooltipContent />} />
                  <Line type="monotone" dataKey="assists" name="Passes décisives" stroke="#FEBE10" strokeWidth={2} />
                </LineChart>
              </ChartContainer>
            </div>
            <div className="overflow-x-auto">
              <Table className="compact-football-table">
                <TableHeader>
                  <TableRow>
                    <TableHead>Joueur</TableHead>
                    <TableHead className="text-right">Passes</TableHead>
                    <TableHead className="text-right">Matchs</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topAssists.map((player) => (
                    <TableRow key={player.name} className="hover:bg-muted/50 transition-colors">
                      <TableCell className="font-medium">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-7 h-7 rounded-full overflow-hidden flex-shrink-0">
                          <img src={player.image_url} alt={player.name} className="w-full h-full object-cover" />
                        </div>
                        <span className="break-words leading-tight">{player.name}</span>
                      </div>
                      </TableCell>
                      <TableCell className="text-right">{player.assists}</TableCell>
                      <TableCell className="text-right">{player.matches}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        ) : (
          <div className="flex justify-center items-center h-72">
            <p className="text-muted-foreground">Aucune donnée disponible pour cette compétition</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
