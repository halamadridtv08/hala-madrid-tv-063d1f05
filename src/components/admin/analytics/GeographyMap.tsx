import React from 'react';
import WorldVisitorMap from './WorldVisitorMap';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Globe, MapPin } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

interface CountryData {
  country: string;
  code: string;
  visitors: number;
  percentage: number;
  flag?: string;
}

interface GeographyMapProps {
  data: CountryData[];
  totalVisitors: number;
}

// Country flags as emoji
const countryFlags: Record<string, string> = {
  FR: '🇫🇷',
  ES: '🇪🇸',
  US: '🇺🇸',
  GB: '🇬🇧',
  DE: '🇩🇪',
  IT: '🇮🇹',
  PT: '🇵🇹',
  BE: '🇧🇪',
  NL: '🇳🇱',
  MA: '🇲🇦',
  DZ: '🇩🇿',
  CA: '🇨🇦',
  MX: '🇲🇽',
  AR: '🇦🇷',
  BR: '🇧🇷',
  CO: '🇨🇴',
  CL: '🇨🇱',
  unknown: '🌍',
};

const GeographyMap = ({ data, totalVisitors }: GeographyMapProps) => {
  const colors = [
    'bg-primary',
    'bg-blue-500',
    'bg-emerald-500',
    'bg-amber-500',
    'bg-purple-500',
    'bg-pink-500',
  ];

  // Filter out unknown and get known countries
  const knownCountries = data.filter(c => c.code !== 'unknown');
  const unknownData = data.find(c => c.code === 'unknown');
  const unknownCount = unknownData?.visitors || 0;

  // Clamp percentages to 100 max (just in case)
  const displayData = knownCountries.map(c => ({
    ...c,
    percentage: Math.min(c.percentage, 100)
  }));

  return (
    <Card className="border-border/50">
      <CardHeader className="px-4 pb-4 sm:px-6">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-primary" />
              Géographie des Visiteurs
            </CardTitle>
            <CardDescription>Répartition par pays</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 px-4 sm:px-6">
        <WorldVisitorMap countries={displayData} />

        {/* Country List */}
        <div className="space-y-3">
          {displayData.length > 0 ? (
            displayData.map((country, index) => (
              <div key={country.code} className="flex min-w-0 items-center gap-2 sm:gap-3">
                <span className="text-xl">{countryFlags[country.code] || countryFlags.unknown}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="truncate text-sm font-medium">{country.country}</span>
                    <span className="text-sm text-muted-foreground">{country.percentage.toFixed(1)}%</span>
                  </div>
                  <Progress 
                    value={Math.min(country.percentage, 100)} 
                    className="h-2"
                  />
                </div>
                <span className="min-w-[44px] text-right text-sm font-semibold sm:min-w-[60px]">
                  {country.visitors.toLocaleString()}
                </span>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <MapPin className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>Aucune donnée géographique disponible</p>
            </div>
          )}
        </div>

        {/* Unknown visitors note */}
        {unknownCount > 0 && (
          <div className="pt-2 border-t border-border/50">
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {unknownCount.toLocaleString()} visiteur(s) avec localisation inconnue
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default GeographyMap;
