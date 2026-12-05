import { useEffect, useMemo, useState } from 'react';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import type { FeatureCollection } from 'geojson';
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';
import { Button } from '@/components/ui/button';
import { Plus, Minus, RotateCcw } from 'lucide-react';
import worldAsset from '@/assets/maps/country-boundaries.geojson.asset.json';

export default function WorldVisitorMap({ countries }: { countries: Array<{ code: string; country: string; visitors: number }> }) {
  const [world, setWorld] = useState<FeatureCollection | null>(null);
  const [failed, setFailed] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch(worldAsset.url, { signal: controller.signal }).then(response => { if (!response.ok) throw new Error('Map unavailable'); return response.json(); }).then(setWorld).catch(error => { if (error.name !== 'AbortError') setFailed(true); });
    return () => controller.abort();
  }, []);
  const paths = useMemo(() => {
    if (!world) return [];
    const projection = geoNaturalEarth1().fitExtent([[10, 10], [790, 400]], world);
    const path = geoPath(projection);
    return world.features.filter(f => f.properties?.['ISO3166-1-Alpha-2'] !== 'AQ').map(feature => ({ code: feature.properties?.['ISO3166-1-Alpha-2'] as string, name: feature.properties?.name as string, d: path(feature) || '' }));
  }, [world]);
  const active = countries.find(c => c.code === selected);
  return <div className="relative overflow-hidden rounded-md border border-border bg-muted/30">
    <TransformWrapper minScale={1} maxScale={8} wheel={{ step: 0.08 }} doubleClick={{ disabled: true }}>
      {({ zoomIn, zoomOut, resetTransform }) => <><div className="absolute right-2 top-2 z-10 flex gap-1"><Button variant="outline" size="icon" title="Agrandir la carte" aria-label="Agrandir la carte" onClick={() => zoomIn()}><Plus className="h-4 w-4" /></Button><Button variant="outline" size="icon" title="Réduire la carte" aria-label="Réduire la carte" onClick={() => zoomOut()}><Minus className="h-4 w-4" /></Button><Button variant="outline" size="icon" title="Recentrer la carte" aria-label="Recentrer la carte" onClick={() => resetTransform()}><RotateCcw className="h-4 w-4" /></Button></div>
        <TransformComponent wrapperClass="!w-full" contentClass="!w-full"><svg role="img" aria-label="Carte mondiale des visiteurs par pays" viewBox="0 0 800 420" className="w-full min-h-48 sm:min-h-64">{paths.map(country => { const visitors = countries.find(c => c.code === country.code); return <path key={country.code + country.name} d={country.d} className={`${visitors ? 'fill-primary' : 'fill-muted'} stroke-background hover:fill-accent`} strokeWidth={0.6} tabIndex={0} onFocus={() => setSelected(country.code)} onMouseEnter={() => setSelected(country.code)} onClick={() => setSelected(country.code)}><title>{visitors?.country || country.name} : {(visitors?.visitors || 0).toLocaleString('fr-FR')} visiteurs</title></path>; })}</svg></TransformComponent>
      </>}
    </TransformWrapper>
    {!world && <p className="absolute bottom-8 left-3 text-sm text-muted-foreground">{failed ? 'Carte indisponible' : 'Chargement de la carte…'}</p>}
    <div className="flex flex-wrap justify-between gap-1 px-3 pb-2 text-[10px] text-muted-foreground"><span>{active ? `${active.country} : ${active.visitors.toLocaleString('fr-FR')} visiteurs uniques` : ''}</span><a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">Natural Earth · Frontières des pays</a></div>
  </div>;
}