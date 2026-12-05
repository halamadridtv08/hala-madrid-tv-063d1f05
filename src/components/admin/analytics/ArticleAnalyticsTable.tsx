import { useMemo, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ChevronLeft, ChevronRight, FileText } from 'lucide-react';

export interface ArticleAnalyticsRow {
  id: string; slug: string | null; title: string; category: string; view_count: number;
  period_views: number; visitors: number; opens: number; clicks: number;
}
export default function ArticleAnalyticsTable({ articles }: { articles: ArticleAnalyticsRow[] }) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [sort, setSort] = useState<'period_views' | 'visitors' | 'opens' | 'clicks'>('period_views');
  const filtered = useMemo(() => articles.filter(a => a.title.toLocaleLowerCase('fr').includes(search.toLocaleLowerCase('fr'))).sort((a, b) => b[sort] - a[sort]), [articles, search, sort]);
  const currentPage = Math.min(page, Math.max(0, Math.ceil(filtered.length / 15) - 1));
  return <Card className="min-w-0 border-border/50">
    <CardHeader className="px-4 sm:px-6"><CardTitle className="flex items-center gap-2"><FileText className="h-5 w-5 text-primary" />Tous les articles</CardTitle><Input aria-label="Rechercher un article" placeholder="Rechercher un article…" value={search} onChange={e => { setSearch(e.target.value); setPage(0); }} /></CardHeader>
    <CardContent className="px-4 sm:px-6"><div className="overflow-x-auto"><Table className="min-w-[640px]"><TableHeader><TableRow><TableHead>Article</TableHead>{([['period_views', 'Vues'], ['visitors', 'Visiteurs uniques'], ['opens', 'Clics vers l’article'], ['clicks', 'Clics dans l’article']] as const).map(([key, label]) => <TableHead key={key} className="text-right"><Button variant="ghost" size="sm" onClick={() => { setSort(key); setPage(0); }} aria-pressed={sort === key}>{label}</Button></TableHead>)}</TableRow></TableHeader>
      <TableBody>{filtered.slice(currentPage * 15, (currentPage + 1) * 15).map(article => <TableRow key={article.id}><TableCell className="min-w-48 max-w-80"><a className="line-clamp-2 text-sm font-medium hover:underline" href={`/news/${article.slug || article.id}`} target="_blank" rel="noopener noreferrer">{article.title}</a></TableCell>{[article.period_views, article.visitors, article.opens, article.clicks].map((value, index) => <TableCell key={index} className="text-right tabular-nums">{value.toLocaleString('fr-FR')}</TableCell>)}</TableRow>)}{filtered.length === 0 && <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground">Aucun article</TableCell></TableRow>}</TableBody></Table></div>
      <div className="mt-3 flex items-center justify-between gap-2 text-xs text-muted-foreground"><span>{filtered.length} articles · {currentPage + 1} / {Math.max(1, Math.ceil(filtered.length / 15))}</span><div className="flex gap-1"><Button variant="outline" size="icon" aria-label="Page précédente" disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)}><ChevronLeft className="h-4 w-4" /></Button><Button variant="outline" size="icon" aria-label="Page suivante" disabled={(currentPage + 1) * 15 >= filtered.length} onClick={() => setPage(currentPage + 1)}><ChevronRight className="h-4 w-4" /></Button></div></div>
      <p className="mt-2 text-xs text-muted-foreground">Période sélectionnée · Clics enregistrés depuis le 4 décembre 2026.</p>
    </CardContent>
  </Card>;
}