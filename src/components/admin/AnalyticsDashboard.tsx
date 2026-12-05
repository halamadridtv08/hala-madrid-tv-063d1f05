import { fetchAllRows, articleKeyFromPath, sessionSegments } from '@/lib/analyticsMetrics';
import ArticleAnalyticsTable, { ArticleAnalyticsRow } from './analytics/ArticleAnalyticsTable';
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Eye, 
  Users, 
  FileText, 
  MousePointerClick,
  RefreshCw,
  Download,
  Calendar,
  BarChart3,
  Clock,
  UserPlus,
  Repeat,
  Timer,
  Layers
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { format, subDays, subHours, startOfDay } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from 'sonner';

// Import analytics components
import AnalyticsStatCard from './analytics/AnalyticsStatCard';
import GeographyMap from './analytics/GeographyMap';
import TrafficSourcesChart from './analytics/TrafficSourcesChart';
import VisitorActivityChart from './analytics/VisitorActivityChart';
import TopContentTable from './analytics/TopContentTable';
import DeviceBrowserStats from './analytics/DeviceBrowserStats';
import RealTimeVisitors from './analytics/RealTimeVisitors';
import WeeklyActivityChart from './analytics/WeeklyActivityChart';
import HourlyHeatmap from './analytics/HourlyHeatmap';
import TopPagesTable from './analytics/TopPagesTable';
import TopReferrersTable from './analytics/TopReferrersTable';
import EngagementMetrics from './analytics/EngagementMetrics';

interface AnalyticsData {
  articleAnalytics: ArticleAnalyticsRow[];
  totalPageViews: number;
  previousPageViews: number;
  uniqueVisitors: number;
  previousVisitors: number;
  totalClicks: number;
  previousClicks: number;
  avgSessionDuration: number;
  previousSessionDuration: number;
  bounceRate: number;
  topArticles: Array<{ id: string; title: string; category: string; view_count: number; period_views?: number }>;
  pageViewsByDay: Array<{ date: string; views: number; visitors: number; sessions: number }>;
  weeklyActivity: Array<{ day: string; shortDay: string; views: number; isToday?: boolean }>;
  deviceStats: Array<{ name: string; value: number; percentage: number }>;
  browserStats: Array<{ name: string; value: number; percentage: number }>;
  countryStats: Array<{ country: string; code: string; visitors: number; percentage: number }>;
  trafficSources: Array<{ name: string; value: number; percentage: number }>;
  recentVisits: Array<{ page_path: string; created_at: string; device_type: string }>;
  activeVisitors: number;
  // New fields for dynamic article counts
  articlesInPeriod: number;
  totalArticlesPublished: number;
  // Enrichissement
  pagesPerSession: number;
  avgSessionDurationSec: number;
  newVisitors: number;
  returningVisitors: number;
  loggedInVisitors: number;
  hourlyMatrix: number[][];
  topPages: Array<{ path: string; views: number; visitors: number; sessions: number }>;
  topReferrers: Array<{ source: string; visits: number; visitors: number }>;
  entryPages: Array<{ path: string; count: number }>;
  exitPages: Array<{ path: string; count: number }>;
}

const AnalyticsDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [period, setPeriod] = useState('7d');
  const [activeTab, setActiveTab] = useState('overview');
  const [data, setData] = useState<AnalyticsData>({
    articleAnalytics: [],
    totalPageViews: 0,
    previousPageViews: 0,
    uniqueVisitors: 0,
    previousVisitors: 0,
    totalClicks: 0,
    previousClicks: 0,
    avgSessionDuration: 0,
    previousSessionDuration: 0,
    bounceRate: 0,
    topArticles: [],
    pageViewsByDay: [],
    weeklyActivity: [],
    deviceStats: [],
    browserStats: [],
    countryStats: [],
    trafficSources: [],
    recentVisits: [],
    activeVisitors: 0,
    articlesInPeriod: 0,
    totalArticlesPublished: 0,
    pagesPerSession: 0,
    avgSessionDurationSec: 0,
    newVisitors: 0,
    returningVisitors: 0,
    loggedInVisitors: 0,
    hourlyMatrix: Array.from({ length: 7 }, () => Array(24).fill(0)),
    topPages: [],
    topReferrers: [],
    entryPages: [],
    exitPages: [],
  });

  const getPeriodDates = () => {
    const now = new Date();
    let periodStart: Date;
    let previousStart: Date;
    let previousEnd: Date;

    switch (period) {
      case '24h':
        periodStart = subHours(now, 24);
        previousStart = subHours(now, 48);
        previousEnd = subHours(now, 24);
        break;
      case '7d':
        periodStart = subDays(now, 7);
        previousStart = subDays(now, 14);
        previousEnd = subDays(now, 7);
        break;
      case '30d':
        periodStart = subDays(now, 30);
        previousStart = subDays(now, 60);
        previousEnd = subDays(now, 30);
        break;
      case '90d':
        periodStart = subDays(now, 90);
        previousStart = subDays(now, 180);
        previousEnd = subDays(now, 90);
        break;
      default:
        periodStart = subDays(now, 7);
        previousStart = subDays(now, 14);
        previousEnd = subDays(now, 7);
    }

    return { periodStart, previousStart, previousEnd, now };
  };

  useEffect(() => {
    fetchAnalytics();
    const timer = window.setInterval(() => { if (document.visibilityState === 'visible') fetchAnalytics(); }, 60000);
    return () => window.clearInterval(timer);
  }, [period]);

  const fetchAnalytics = async () => {
    if (!loading) setRefreshing(true);
    const { periodStart, previousStart, previousEnd, now } = getPeriodDates();

    try {
      const [pageViews, prevPageViews] = await Promise.all([
        fetchAllRows((from, to) => supabase.from('page_views').select('*').gte('created_at', periodStart.toISOString()).lt('created_at', now.toISOString()).order('created_at').order('id').range(from, to)),
        fetchAllRows((from, to) => supabase.from('page_views').select('*').gte('created_at', previousStart.toISOString()).lt('created_at', previousEnd.toISOString()).order('created_at').order('id').range(from, to)),
      ]);

      // Calculate metrics
      const totalPageViews = pageViews.length;
      const previousPageViews = prevPageViews.length;
      const uniqueVisitors = new Set(pageViews.map(pv => pv.visitor_id).filter(Boolean)).size;
      const previousVisitors = new Set(prevPageViews.map(pv => pv.visitor_id).filter(Boolean)).size;
      
      const countSessions = (views: typeof pageViews) => {
        const groups: Record<string, { ts: number }[]> = {};
        views.forEach(pv => { const key = pv.session_id || pv.visitor_id || pv.id; (groups[key] ||= []).push({ ts: new Date(pv.created_at).getTime() }); });
        return Object.values(groups).flatMap(group => sessionSegments(group));
      };
      const sessions = countSessions(pageViews);
      const currentSessions = sessions.length;
      const previousSessions = countSessions(prevPageViews).length;
      const bounceRate = currentSessions ? sessions.filter(group => group.length === 1).length / currentSessions * 100 : 0;
      const pagesPerSession = currentSessions ? totalPageViews / currentSessions : 0;

      // Sessions grouped: compute duration and entry/exit pages
      const sessionEvents: Record<string, Array<{ path: string; ts: number }>> = {};
      pageViews.forEach(pv => {
        if (!pv.session_id) return;
        (sessionEvents[pv.session_id] ||= []).push({
          path: pv.page_path || '/',
          ts: new Date(pv.created_at).getTime(),
        });
      });
      let totalDurationSec = 0;
      let durationSessions = 0;
      const entryCounts: Record<string, number> = {};
      const exitCounts: Record<string, number> = {};
      Object.values(sessionEvents).flatMap(events => sessionSegments(events)).forEach(events => {
        events.sort((a, b) => a.ts - b.ts);
        entryCounts[events[0].path] = (entryCounts[events[0].path] || 0) + 1;
        exitCounts[events[events.length - 1].path] =
          (exitCounts[events[events.length - 1].path] || 0) + 1;
        if (events.length > 1) {
          totalDurationSec += (events[events.length - 1].ts - events[0].ts) / 1000;
          durationSessions++;
        }
      });
      const avgSessionDurationSec = durationSessions > 0 ? totalDurationSec / durationSessions : 0;
      const entryPages = Object.entries(entryCounts)
        .map(([path, count]) => ({ path, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);
      const exitPages = Object.entries(exitCounts)
        .map(([path, count]) => ({ path, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

      // Nouveaux vs Retours: visiteurs déjà vus avant la période
      const currentVisitorIds = Array.from(
        new Set(pageViews.map(pv => pv.visitor_id).filter(Boolean) as string[])
      );
      let returningVisitors = 0;
      if (currentVisitorIds.length > 0) {
        // Fetch historical visitors in bounded batches; never truncate at the API row cap.
        const priorVisitors = new Set<string>();
        for (let index = 0; index < currentVisitorIds.length; index += 100) {
          const priorSeen = await fetchAllRows((from, to) => supabase.from('page_views').select('id, visitor_id').in('visitor_id', currentVisitorIds.slice(index, index + 100)).lt('created_at', periodStart.toISOString()).order('id').range(from, to));
          priorSeen.forEach(row => { if (row.visitor_id) priorVisitors.add(row.visitor_id); });
        }
        returningVisitors = priorVisitors.size;
      }
      const newVisitors = Math.max(0, uniqueVisitors - returningVisitors);
      const loggedInVisitors = new Set(
        pageViews.filter(pv => pv.user_id).map(pv => pv.user_id)
      ).size;

      // Heatmap 7 jours × 24h (lun=0 .. dim=6)
      const hourlyMatrix: number[][] = Array.from({ length: 7 }, () => Array(24).fill(0));
      pageViews.forEach(pv => {
        const d = new Date(pv.created_at);
        const day = (d.getDay() + 6) % 7; // Monday=0
        hourlyMatrix[day][d.getHours()]++;
      });

      // Top pages (toutes)
      const pageAgg: Record<string, { views: number; visitors: Set<string>; sessions: Set<string> }> = {};
      pageViews.forEach(pv => {
        const key = pv.page_path || '/';
        if (!pageAgg[key]) pageAgg[key] = { views: 0, visitors: new Set(), sessions: new Set() };
        pageAgg[key].views++;
        if (pv.visitor_id) pageAgg[key].visitors.add(pv.visitor_id);
        if (pv.session_id) pageAgg[key].sessions.add(pv.session_id);
      });
      const topPages = Object.entries(pageAgg)
        .map(([path, v]) => ({ path, views: v.views, visitors: v.visitors.size, sessions: v.sessions.size }))
        .sort((a, b) => b.views - a.views)
        .slice(0, 15);

      // Top référents (domaines)
      const refAgg: Record<string, { visits: number; visitors: Set<string> }> = {};
      pageViews.forEach(pv => {
        if (!pv.referrer) return;
        let host = pv.referrer;
        try {
          host = new URL(pv.referrer).hostname.replace(/^www\./, '');
        } catch { /* keep raw */ }
        if (!host || host.includes('hala-madrid-tv') || host.includes('localhost')) return;
        if (!refAgg[host]) refAgg[host] = { visits: 0, visitors: new Set() };
        refAgg[host].visits++;
        if (pv.visitor_id) refAgg[host].visitors.add(pv.visitor_id);
      });
      const topReferrers = Object.entries(refAgg)
        .map(([source, v]) => ({ source, visits: v.visits, visitors: v.visitors.size }))
        .sort((a, b) => b.visits - a.visits)
        .slice(0, 15);

      // Device stats with percentages
      const deviceCounts: Record<string, number> = {};
      pageViews.forEach(pv => {
        const device = pv.device_type || 'desktop';
        deviceCounts[device] = (deviceCounts[device] || 0) + 1;
      });
      const deviceStats = Object.entries(deviceCounts).map(([name, value]) => ({
        name,
        value,
        percentage: totalPageViews > 0 ? (value / totalPageViews) * 100 : 0,
      }));

      // Browser stats with percentages
      const browserCounts: Record<string, number> = {};
      pageViews.forEach(pv => {
        const browser = pv.browser || 'Autre';
        browserCounts[browser] = (browserCounts[browser] || 0) + 1;
      });
      const browserStats = Object.entries(browserCounts)
        .map(([name, value]) => ({
          name,
          value,
          percentage: totalPageViews > 0 ? (value / totalPageViews) * 100 : 0,
        }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 5);

      // Country stats
      const countryCounts: Record<string, number> = {};
      const visitorCountries = new Map<string, string>();
      [...pageViews].sort((a, b) => a.created_at.localeCompare(b.created_at)).forEach(pv => { if (pv.visitor_id) visitorCountries.set(pv.visitor_id, pv.country || 'unknown'); });
      visitorCountries.forEach(country => {
        const countryCode = country || 'unknown';
        countryCounts[countryCode] = (countryCounts[countryCode] || 0) + 1;
      });
      
      const countryMapping: Record<string, { name: string; code: string }> = {
        'FR': { name: 'France', code: 'FR' },
        'ES': { name: 'Espagne', code: 'ES' },
        'US': { name: 'États-Unis', code: 'US' },
        'GB': { name: 'Royaume-Uni', code: 'GB' },
        'DE': { name: 'Allemagne', code: 'DE' },
        'IT': { name: 'Italie', code: 'IT' },
        'PT': { name: 'Portugal', code: 'PT' },
        'BE': { name: 'Belgique', code: 'BE' },
        'NL': { name: 'Pays-Bas', code: 'NL' },
        'SN': { name: 'Sénégal', code: 'SN' },
        'MA': { name: 'Maroc', code: 'MA' },
        'DZ': { name: 'Algérie', code: 'DZ' },
        'CA': { name: 'Canada', code: 'CA' },
        'MX': { name: 'Mexique', code: 'MX' },
        'AR': { name: 'Argentine', code: 'AR' },
        'CO': { name: 'Colombie', code: 'CO' },
        'CL': { name: 'Chili', code: 'CL' },
        'BR': { name: 'Brésil', code: 'BR' },
        'IN': { name: 'Inde', code: 'IN' },
        'ID': { name: 'Indonésie', code: 'ID' },
        'PH': { name: 'Philippines', code: 'PH' },
        'JP': { name: 'Japon', code: 'JP' },
        'KR': { name: 'Corée du Sud', code: 'KR' },
        'CN': { name: 'Chine', code: 'CN' },
        'AU': { name: 'Australie', code: 'AU' },
        'NZ': { name: 'Nouvelle-Zélande', code: 'NZ' },
        'IE': { name: 'Irlande', code: 'IE' },
        'CH': { name: 'Suisse', code: 'CH' },
        'AT': { name: 'Autriche', code: 'AT' },
        'PL': { name: 'Pologne', code: 'PL' },
        'SE': { name: 'Suède', code: 'SE' },
        'NO': { name: 'Norvège', code: 'NO' },
        'DK': { name: 'Danemark', code: 'DK' },
        'FI': { name: 'Finlande', code: 'FI' },
        'RU': { name: 'Russie', code: 'RU' },
        'TR': { name: 'Turquie', code: 'TR' },
        'SA': { name: 'Arabie Saoudite', code: 'SA' },
        'AE': { name: 'Émirats Arabes Unis', code: 'AE' },
        'EG': { name: 'Égypte', code: 'EG' },
        'NG': { name: 'Nigeria', code: 'NG' },
        'ZA': { name: 'Afrique du Sud', code: 'ZA' },
        'TN': { name: 'Tunisie', code: 'TN' },
        'CI': { name: 'Côte d\'Ivoire', code: 'CI' },
        'unknown': { name: 'Inconnu', code: 'unknown' },
      };

      // Calculate country percentages based on total country visitors (not unique visitors)
      const totalCountryVisitors = Object.values(countryCounts).reduce((sum, count) => sum + count, 0);
      
      const countryStats = Object.entries(countryCounts)
        .map(([code, visitors]) => ({
          country: countryMapping[code]?.name || code,
          code: countryMapping[code]?.code || code,
          visitors,
          percentage: totalCountryVisitors > 0 ? (visitors / totalCountryVisitors) * 100 : 0,
        }))
        .sort((a, b) => b.visitors - a.visitors);

      // Traffic sources from referrer - enriched categorization
      const referrerCounts: Record<string, number> = {};
      const searchEngines = ['google', 'bing', 'yahoo', 'duckduckgo', 'baidu', 'yandex', 'ecosia', 'qwant'];
      const socialNetworks = ['twitter', 'facebook', 'instagram', 'linkedin', 'tiktok', 'youtube', 'pinterest', 'reddit', 'snapchat', 'whatsapp', 'telegram', 't.co', 'x.com'];
      
      pageViews.forEach(pv => {
        let source = 'Direct';
        if (pv.referrer) {
          const ref = pv.referrer.toLowerCase();
          if (searchEngines.some(engine => ref.includes(engine))) {
            source = 'Organic';
          } else if (socialNetworks.some(network => ref.includes(network))) {
            source = 'Social';
          } else {
            source = 'Referral';
          }
        }
        referrerCounts[source] = (referrerCounts[source] || 0) + 1;
      });
      const trafficSources = Object.entries(referrerCounts)
        .map(([name, value]) => ({
          name,
          value,
          percentage: totalPageViews > 0 ? (value / totalPageViews) * 100 : 0,
        }))
        .sort((a, b) => b.value - a.value);

      // Page views by day
      const viewsByDay: Record<string, { views: number; visitors: Set<string>; sessions: Set<string> }> = {};
      pageViews.forEach(pv => {
        const day = format(new Date(pv.created_at), 'yyyy-MM-dd');
        if (!viewsByDay[day]) {
          viewsByDay[day] = { views: 0, visitors: new Set(), sessions: new Set() };
        }
        viewsByDay[day].views++;
        viewsByDay[day].visitors.add(pv.visitor_id);
        if (pv.session_id) viewsByDay[day].sessions.add(pv.session_id);
      });
      // FIXED: Sort by ISO date first BEFORE formatting
      const pageViewsByDay = Object.entries(viewsByDay)
        .sort((a, b) => a[0].localeCompare(b[0])) // Sort by ISO date key (yyyy-MM-dd)
        .map(([date, data]) => ({
          date: format(new Date(date), 'dd MMM', { locale: fr }),
          views: data.views,
          visitors: data.visitors.size,
          sessions: data.sessions.size,
        }));

      // FIXED: Last 7 days sliding window (instead of calendar week)
      const weeklyActivity = Array.from({ length: 7 }, (_, i) => {
        const day = subDays(new Date(), 6 - i); // From oldest to newest (6 days ago to today)
        const dayStr = format(day, 'yyyy-MM-dd');
        const dayViews = viewsByDay[dayStr]?.views || 0;
        const isToday = format(new Date(), 'yyyy-MM-dd') === dayStr;
        return {
          day: format(day, 'EEEE', { locale: fr }),
          shortDay: format(day, 'EEE', { locale: fr }),
          views: dayViews,
          isToday,
        };
      });

      // Recent visits
      const recentVisits = pageViews
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 15)
        .map(pv => ({
          page_path: pv.page_path,
          created_at: pv.created_at,
          device_type: pv.device_type || 'desktop',
        }));

      // Active visitors (last 5 minutes)
      const fiveMinutesAgo = subHours(new Date(), 0.083);
      const activeVisitors = new Set(
        pageViews
          .filter(pv => new Date(pv.created_at) >= fiveMinutesAgo)
          .map(pv => pv.visitor_id)
      ).size;

      // Count articles published in the period
      const { count: articlesInPeriod } = await supabase
        .from('articles')
        .select('*', { count: 'exact', head: true })
        .eq('is_published', true)
        .gte('published_at', periodStart.toISOString());

      // Count total published articles (global)
      const { count: totalArticlesPublished } = await supabase
        .from('articles')
        .select('*', { count: 'exact', head: true })
        .eq('is_published', true);

      const [articles, clicks] = await Promise.all([
        fetchAllRows((from, to) => supabase.from('articles').select('id, slug, title, category, view_count').eq('is_published', true).order('id').range(from, to)),
        fetchAllRows((from, to) => supabase.from('article_click_events').select('id, article_id, event_type').gte('created_at', periodStart.toISOString()).lt('created_at', now.toISOString()).order('created_at').order('id').range(from, to)),
      ]);
      const articleAnalytics: ArticleAnalyticsRow[] = articles.map(article => {
        const visits = pageViews.filter(view => { const key = articleKeyFromPath(view.page_path); return key === article.id || key === article.slug; });
        const articleClicks = clicks.filter(click => click.article_id === article.id);
        return { ...article, view_count: article.view_count || 0, period_views: visits.length,
          visitors: new Set(visits.map(v => v.visitor_id).filter(Boolean)).size,
          opens: articleClicks.filter(c => c.event_type === 'open').length,
          clicks: articleClicks.filter(c => c.event_type !== 'open').length };
      }).sort((a, b) => b.period_views - a.period_views);
      const topArticles = articleAnalytics.slice(0, 10);

      setData({
        articleAnalytics,
        totalPageViews,
        previousPageViews,
        uniqueVisitors,
        previousVisitors,
        totalClicks: currentSessions,
        previousClicks: previousSessions,
        avgSessionDuration: avgSessionDurationSec,
        previousSessionDuration: 0,
        bounceRate,
        topArticles,
        pageViewsByDay,
        weeklyActivity,
        deviceStats,
        browserStats,
        countryStats,
        trafficSources,
        recentVisits,
        activeVisitors,
        articlesInPeriod: articlesInPeriod || 0,
        totalArticlesPublished: totalArticlesPublished || 0,
        pagesPerSession,
        avgSessionDurationSec,
        newVisitors,
        returningVisitors,
        loggedInVisitors,
        hourlyMatrix,
        topPages,
        topReferrers,
        entryPages,
        exitPages,
      });
    } catch (error) {
      console.error('Error fetching analytics:', error);
      toast.error('Erreur lors du chargement des analytics');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const calculateTrend = (current: number, previous: number) => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return ((current - previous) / previous) * 100;
  };

  const handleExport = () => {
    const lines: string[] = [];
    const push = (title: string, rows: (string | number)[][]) => {
      lines.push(`# ${title}`);
      rows.forEach(r => lines.push(r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')));
      lines.push('');
    };
    push('KPIs', [
      ['Métrique', 'Valeur'],
      ['Pages vues', data.totalPageViews],
      ['Visiteurs uniques', data.uniqueVisitors],
      ['Nouveaux visiteurs', data.newVisitors],
      ['Visiteurs récurrents', data.returningVisitors],
      ['Visiteurs connectés', data.loggedInVisitors],
      ['Sessions', data.totalClicks],
      ['Pages / session', data.pagesPerSession.toFixed(2)],
      ['Durée moyenne session (s)', data.avgSessionDurationSec.toFixed(1)],
      ['Taux de rebond (%)', data.bounceRate.toFixed(2)],
    ]);
    push('Articles', [['Article', 'Vues période', 'Visiteurs uniques', 'Clics vers article', 'Clics dans article'], ...data.articleAnalytics.map(a => [a.title, a.period_views, a.visitors, a.opens, a.clicks])]);
    push('Top pages', [
      ['Page', 'Vues', 'Visiteurs', 'Sessions'],
      ...data.topPages.map(p => [p.path, p.views, p.visitors, p.sessions]),
    ]);
    push('Referrers', [
      ['Source', 'Visites', 'Visiteurs'],
      ...data.topReferrers.map(r => [r.source, r.visits, r.visitors]),
    ]);
    push('Pays', [
      ['Pays', 'Visiteurs', '%'],
      ...data.countryStats.map(c => [c.country, c.visitors, c.percentage.toFixed(1)]),
    ]);
    push('Sources de trafic', [
      ['Source', 'Visites', '%'],
      ...data.trafficSources.map(s => [s.name, s.value, s.percentage.toFixed(1)]),
    ]);
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analytics-${period}-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Export CSV téléchargé');
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
          <div className="flex gap-2">
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-10 w-24" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="lg:col-span-2 h-96" />
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-w-0 max-w-full space-y-4 overflow-x-hidden sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-xl sm:text-2xl font-bold flex items-center gap-2">
            <BarChart3 className="h-5 w-5 sm:h-6 sm:w-6 text-primary shrink-0" />
            Analytics
          </h2>
          <p className="text-sm text-muted-foreground">Vue d'ensemble des performances du site</p>
        </div>
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
          <Badge variant="outline" className="col-span-2 w-fit bg-muted/50 text-xs sm:col-span-1">
            <Calendar className="h-3 w-3 mr-1" />
            {period === '24h' && 'Dernières 24h'}
            {period === '7d' && '7 derniers jours'}
            {period === '30d' && '30 derniers jours'}
            {period === '90d' && '90 derniers jours'}
          </Badge>
          <Button 
            variant="outline" 
            size="sm" 
            className="w-full sm:w-auto"
            onClick={fetchAnalytics}
            disabled={refreshing}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Actualiser
          </Button>
          <Button variant="outline" size="sm" className="w-full sm:w-auto" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <div className="-mx-3 overflow-x-auto px-3 pb-2 sm:mx-0 sm:px-0">
          <TabsList className="inline-flex h-auto w-max min-w-full justify-start p-1">
            <TabsTrigger value="overview" className="text-xs sm:text-sm whitespace-nowrap">Vue d'ensemble</TabsTrigger>
            <TabsTrigger value="audience" className="text-xs sm:text-sm whitespace-nowrap">Audience</TabsTrigger>
            <TabsTrigger value="content" className="text-xs sm:text-sm whitespace-nowrap">Contenu</TabsTrigger>
            <TabsTrigger value="engagement" className="text-xs sm:text-sm whitespace-nowrap">Engagement</TabsTrigger>
            <TabsTrigger value="realtime" className="text-xs sm:text-sm whitespace-nowrap">Temps réel</TabsTrigger>
          </TabsList>
        </div>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6 mt-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 min-[390px]:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <AnalyticsStatCard
              title="Pages Vues"
              value={data.totalPageViews}
              icon={<Eye className="h-5 w-5" />}
              trend={calculateTrend(data.totalPageViews, data.previousPageViews)}
              previousValue={data.previousPageViews}
              iconBgColor="bg-blue-500/10"
              iconColor="text-blue-500"
            />
            <AnalyticsStatCard
              title="Visiteurs Uniques"
              value={data.uniqueVisitors}
              icon={<Users className="h-5 w-5" />}
              trend={calculateTrend(data.uniqueVisitors, data.previousVisitors)}
              previousValue={data.previousVisitors}
              iconBgColor="bg-emerald-500/10"
              iconColor="text-emerald-500"
            />
            <AnalyticsStatCard
              title="Sessions"
              value={data.totalClicks}
              icon={<MousePointerClick className="h-5 w-5" />}
              trend={calculateTrend(data.totalClicks, data.previousClicks)}
              previousValue={data.previousClicks}
              iconBgColor="bg-amber-500/10"
              iconColor="text-amber-500"
            />
            <AnalyticsStatCard
              title="Taux de Rebond"
              value={`${data.bounceRate.toFixed(1)}%`}
              icon={<FileText className="h-5 w-5" />}
              iconBgColor="bg-purple-500/10"
              iconColor="text-purple-500"
            />
          </div>

          {/* Main Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
            <div className="lg:col-span-2 min-w-0">
              <VisitorActivityChart
                data={data.pageViewsByDay}
                period={period}
                onPeriodChange={setPeriod}
              />
            </div>
            <WeeklyActivityChart data={data.weeklyActivity} />
          </div>

          {/* Bottom Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            <TrafficSourcesChart data={data.trafficSources} />
            <GeographyMap data={data.countryStats} totalVisitors={data.uniqueVisitors} />
          </div>

          <HourlyHeatmap matrix={data.hourlyMatrix} />
        </TabsContent>

        {/* Audience Tab */}
        <TabsContent value="audience" className="space-y-6 mt-6">
          <div className="grid grid-cols-1 min-[390px]:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <AnalyticsStatCard
              title="Visiteurs Uniques"
              value={data.uniqueVisitors}
              icon={<Users className="h-5 w-5" />}
              trend={calculateTrend(data.uniqueVisitors, data.previousVisitors)}
              previousValue={data.previousVisitors}
              iconBgColor="bg-emerald-500/10"
              iconColor="text-emerald-500"
            />
            <AnalyticsStatCard
              title="Sessions"
              value={data.totalClicks}
              icon={<MousePointerClick className="h-5 w-5" />}
              trend={calculateTrend(data.totalClicks, data.previousClicks)}
              iconBgColor="bg-amber-500/10"
              iconColor="text-amber-500"
            />
            <AnalyticsStatCard
              title="Taux de Rebond"
              value={`${data.bounceRate.toFixed(1)}%`}
              icon={<FileText className="h-5 w-5" />}
              iconBgColor="bg-purple-500/10"
              iconColor="text-purple-500"
            />
            <AnalyticsStatCard
              title="Visiteurs Actifs"
              value={data.activeVisitors}
              icon={<Eye className="h-5 w-5" />}
              iconBgColor="bg-red-500/10"
              iconColor="text-red-500"
            />
          </div>

          <DeviceBrowserStats 
            deviceStats={data.deviceStats} 
            browserStats={data.browserStats} 
          />

          <GeographyMap data={data.countryStats} totalVisitors={data.uniqueVisitors} />

          <div className="grid grid-cols-1 min-[390px]:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <AnalyticsStatCard
              title="Nouveaux visiteurs"
              value={data.newVisitors}
              icon={<UserPlus className="h-5 w-5" />}
              iconBgColor="bg-blue-500/10"
              iconColor="text-blue-500"
            />
            <AnalyticsStatCard
              title="Visiteurs récurrents"
              value={data.returningVisitors}
              icon={<Repeat className="h-5 w-5" />}
              iconBgColor="bg-emerald-500/10"
              iconColor="text-emerald-500"
            />
            <AnalyticsStatCard
              title="Visiteurs connectés"
              value={data.loggedInVisitors}
              icon={<Users className="h-5 w-5" />}
              iconBgColor="bg-purple-500/10"
              iconColor="text-purple-500"
            />
            <AnalyticsStatCard
              title="Anonymes"
              value={Math.max(0, data.uniqueVisitors - data.loggedInVisitors)}
              icon={<Users className="h-5 w-5" />}
              iconBgColor="bg-amber-500/10"
              iconColor="text-amber-500"
            />
          </div>
        </TabsContent>

        {/* Content Tab */}
        <TabsContent value="content" className="space-y-6 mt-6">
          <div className="grid grid-cols-1 min-[390px]:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <AnalyticsStatCard
              title="Pages Vues"
              value={data.totalPageViews}
              icon={<Eye className="h-5 w-5" />}
              trend={calculateTrend(data.totalPageViews, data.previousPageViews)}
              iconBgColor="bg-blue-500/10"
              iconColor="text-blue-500"
            />
            <AnalyticsStatCard
              title="Articles Publiés"
              value={`${data.articlesInPeriod} / ${data.totalArticlesPublished}`}
              icon={<FileText className="h-5 w-5" />}
              iconBgColor="bg-emerald-500/10"
              iconColor="text-emerald-500"
              trendLabel="période / total"
            />
            <AnalyticsStatCard
              title="Vues Moyennes (période)"
              value={data.topArticles.length > 0 
                ? Math.round(data.articleAnalytics.reduce((sum, a) => sum + a.period_views, 0) / Math.max(1, data.articleAnalytics.length))
                : 0}
              icon={<BarChart3 className="h-5 w-5" />}
              iconBgColor="bg-amber-500/10"
              iconColor="text-amber-500"
            />
            <AnalyticsStatCard
              title="Meilleur Article"
              value={data.topArticles[0]?.period_views ?? 0}
              icon={<Eye className="h-5 w-5" />}
              iconBgColor="bg-purple-500/10"
              iconColor="text-purple-500"
            />
          </div>

          <TopContentTable 
            articles={data.topArticles.map(a => ({
              ...a,
              view_count: a.period_views ?? 0
            }))} 
            title="Articles Les Plus Lus (période)"
          />

          <ArticleAnalyticsTable articles={data.articleAnalytics} />
          <TopPagesTable pages={data.topPages} />
        </TabsContent>

        {/* Engagement Tab */}
        <TabsContent value="engagement" className="space-y-6 mt-6">
          <div className="grid grid-cols-1 min-[390px]:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <AnalyticsStatCard
              title="Pages / session"
              value={data.pagesPerSession.toFixed(2)}
              icon={<Layers className="h-5 w-5" />}
              iconBgColor="bg-blue-500/10"
              iconColor="text-blue-500"
            />
            <AnalyticsStatCard
              title="Durée moy. session"
              value={
                data.avgSessionDurationSec >= 60
                  ? `${Math.floor(data.avgSessionDurationSec / 60)}m ${Math.round(data.avgSessionDurationSec % 60)}s`
                  : `${Math.round(data.avgSessionDurationSec)}s`
              }
              icon={<Timer className="h-5 w-5" />}
              iconBgColor="bg-emerald-500/10"
              iconColor="text-emerald-500"
            />
            <AnalyticsStatCard
              title="Taux de rebond"
              value={`${data.bounceRate.toFixed(1)}%`}
              icon={<FileText className="h-5 w-5" />}
              iconBgColor="bg-purple-500/10"
              iconColor="text-purple-500"
            />
            <AnalyticsStatCard
              title="Sessions"
              value={data.totalClicks}
              icon={<MousePointerClick className="h-5 w-5" />}
              trend={calculateTrend(data.totalClicks, data.previousClicks)}
              previousValue={data.previousClicks}
              iconBgColor="bg-amber-500/10"
              iconColor="text-amber-500"
            />
          </div>

          <EngagementMetrics entryPages={data.entryPages} exitPages={data.exitPages} />

          <TopReferrersTable referrers={data.topReferrers} />

          <HourlyHeatmap matrix={data.hourlyMatrix} />
        </TabsContent>

        {/* Real-time Tab */}
        <TabsContent value="realtime" className="space-y-6 mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
            <div className="lg:col-span-2 min-w-0">
              <VisitorActivityChart
                data={data.pageViewsByDay}
                period={period}
                onPeriodChange={setPeriod}
              />
            </div>
            <RealTimeVisitors 
              activeVisitors={data.activeVisitors} 
              recentVisits={data.recentVisits}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            <WeeklyActivityChart data={data.weeklyActivity} />
            <TrafficSourcesChart data={data.trafficSources} />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AnalyticsDashboard;
