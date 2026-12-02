// Real Madrid data sync via Flashscore (Apify actor extractify-labs~flashscore-extractor)
// + FotMob match details (events, scorer names). Function name kept for backward compatibility.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { canSwitchAccount, flashscoreEnabled, isProtectedSquad, matchAccounts } from './sync-policy.ts';
import { hasCronAuthorization } from './automation-auth.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-cron-secret',
};

const GATEWAY_URL = 'https://connector-gateway.lovable.dev/apify';
const ACTOR = 'extractify-labs~flashscore-extractor';
const FOTMOB_DETAILS_ACTOR = 'incognito_mode~fotmob-match-details-scraper';
const FOTMOB_ACTOR = 'crawloop~fotmob-scraper';
const FOTMOB_LALIGA_ID = 87;
const FOTMOB_RM_TEAM_ID = 8633;
const RM_NAME = 'real madrid';
const DEFAULT_LEAGUES = ['LaLiga', 'Champions League', 'Copa del Rey', 'Super Cup', 'Club World Cup'];
const LIVE_MIN_INTERVAL_MS = 90_000;

type Json = Record<string, any>;

// Two Apify accounts: if the main one runs out of credits (or its key is
// rejected), the same run is retried once with the backup account.
async function runActorRaw(actorId: string, input: Json): Promise<Json[]> {
  const lovableKey = Deno.env.get('LOVABLE_API_KEY');
  if (!lovableKey) throw new Error('LOVABLE_API_KEY manquant');
  const accounts = matchAccounts((name) => Deno.env.get(name));
  if (!accounts.length) throw new Error('APIFY_API_KEY manquant (connecteur Apify non lié)');
  let lastError: Error | null = null;
  for (const account of accounts) {
    try {
      return await runActorWithKey(actorId, input, lovableKey, account.key, account.gateway);
    } catch (e) {
      lastError = e as Error;
      // Switch account only on credit/auth/quota problems; other errors would fail identically.
      if (!canSwitchAccount(lastError.message)) throw lastError;
      console.error(`Compte Apify ${account.name} indisponible: ${lastError.message.slice(0, 150)} — essai du compte suivant`);
    }
  }
  throw lastError ?? new Error('Apify: aucun compte disponible');
}

async function runActorWithKey(actorId: string, input: Json, lovableKey: string, apifyKey: string, gateway: boolean): Promise<Json[]> {
  // The primary credential is a gateway connection key. The existing articles
  // credential is an unmanaged provider token: keep its established transport.
  const baseUrl = gateway ? GATEWAY_URL : 'https://api.apify.com/v2';
  const headers: Record<string, string> = {
    Authorization: `Bearer ${gateway ? lovableKey : apifyKey}`,
    'Content-Type': 'application/json',
  };
  if (gateway) headers['X-Connection-Api-Key'] = apifyKey;
  const call = async (path: string, init: RequestInit = {}) => {
    const r = await fetch(`${baseUrl}${path}`, { ...init, headers });
    if (!r.ok) {
      const details = await r.text();
      console.error(`Apify gateway error [${r.status}] ${path}: ${details}`);
      throw new Error(`Apify [${r.status}]: ${details.slice(0, 500)}`);
    }
    return r.json();
  };
  const started = await call(`/acts/${actorId}/runs?waitForFinish=30`, {
    method: 'POST',
    body: JSON.stringify(input),
  });
  let run = started?.data;
  const deadline = Date.now() + 130_000;
  while (run && ['READY', 'RUNNING'].includes(run.status) && Date.now() < deadline) {
    run = (await call(`/actor-runs/${run.id}?waitForFinish=30`))?.data;
  }
  if (!run) throw new Error('Apify: exécution introuvable');
  if (run.status !== 'SUCCEEDED') throw new Error(`Apify: exécution ${run.status}`);
  const data = await call(`/datasets/${run.defaultDatasetId}/items?clean=true&limit=1000`);
  return Array.isArray(data) ? data : [];
}

function runActor(input: Json): Promise<Json[]> {
  return runActorRaw(ACTOR, { mode: 'score_mode', sports: ['football'], ...input });
}

function runFotMobDetails(matchIds: number[]): Promise<Json[]> {
  return runActorRaw(FOTMOB_DETAILS_ACTOR, { matchIds });
}

const isRM = (name?: string) => (name ?? '').trim().toLowerCase() === RM_NAME;
const isRealMadrid = (m: Json) => isRM(m.home_team_name) || isRM(m.away_team_name);

function mapStatus(s?: string): string {
  const v = (s ?? '').toLowerCase();
  if (v === 'finished') return 'finished';
  if (v === 'live' || v.includes('half') || v.includes('progress')) return 'live';
  if (v.includes('postpon') || v.includes('cancel')) return 'postponed';
  return 'upcoming';
}

const num = (v: any) => (v === undefined || v === null || v === '' ? null : Number(v));
const toIso = (d: string) => new Date(d.replace(' ', 'T') + (d.endsWith('Z') ? '' : 'Z')).toISOString();

function matchPayload(m: Json) {
  return {
    home_team: isRM(m.home_team_name) ? 'Real Madrid' : m.home_team_name,
    away_team: isRM(m.away_team_name) ? 'Real Madrid' : m.away_team_name,
    match_date: toIso(m.match_date),
    competition: m.tournament_name ?? null,
    status: mapStatus(m.match_status),
    home_score: num(m.match_score_home_goals),
    away_score: num(m.match_score_away_goals),
    match_details: {
      flashscore_match_id: m.match_id,
      flashscore_url: m.match_url ?? null,
      flashscore_tournament: m.tournament_name ?? null,
      flashscore_status: m.match_status ?? null,
      synced_at: new Date().toISOString(),
    },
  };
}

function dayOffsets(back: number, ahead: number): string[] {
  const out: string[] = [];
  for (let d = -back; d <= ahead; d++) out.push(String(d));
  return out;
}

async function findExisting(admin: any, payload: ReturnType<typeof matchPayload>) {
  const { data: rows } = await admin
    .from('matches')
    .select('id, home_team, away_team, match_date, match_details, status, home_score, away_score');
  const fid = payload.match_details.flashscore_match_id;
  const byId = (rows ?? []).find((r: any) => r.match_details?.flashscore_match_id === fid);
  if (byId) return byId;
  const STOP = new Set(['fc', 'cf', 'club', 'de', 'del', 'la', 'real', 'madrid', 'cd', 'sc', 'ud', 'rc', 'ac']);
  const tokens = (s: string) => (s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z ]/g, ' ').split(/\s+/).filter((w) => w && !STOP.has(w));
  const similar = (x: string, y: string) => {
    const a = tokens(x), b = tokens(y);
    if (!a.length || !b.length) return (x ?? '').toLowerCase().trim() === (y ?? '').toLowerCase().trim();
    return a.some((p) => b.some((q) => p.startsWith(q.slice(0, 3)) || q.startsWith(p.slice(0, 3))));
  };
  const t = new Date(payload.match_date).getTime();
  const other = isRM(payload.home_team) ? payload.away_team : payload.home_team;
  return (rows ?? []).find((r: any) => {
    if (Math.abs(new Date(r.match_date).getTime() - t) > 2 * 86400000) return false;
    const rOther = isRM(r.home_team) ? r.away_team : r.home_team;
    return similar(other, rOther);
  });
}

// ---- fixtures -----------------------------------------------------------

async function fixturesAction(admin: any, body: Json) {
  const back = Math.min(Math.max(Number(body.daysBack ?? 3), 0), 7);
  const ahead = Math.min(Math.max(Number(body.daysAhead ?? 7), 0), 7);
  const leagues: string[] = Array.isArray(body.leagues) && body.leagues.length ? body.leagues.map(String) : DEFAULT_LEAGUES;

  const items = await runActor({ matchStatuses: ['all'], leagues, dayOffsets: dayOffsets(back, ahead) });
  const madrid = items.filter(isRealMadrid);

  const preview: Json[] = [];
  let created = 0, updated = 0;
  for (const m of madrid) {
    const payload = matchPayload(m);
    const current = await findExisting(admin, payload);
    preview.push({ flashscore_match_id: m.match_id, existing_id: current?.id ?? null, action: current ? 'update' : 'create', ...payload });
    if (!body.apply) continue;
    if (current) {
      // Existing match: keep your names/date/venue, only complete score, status and Flashscore link.
      const { error } = await admin.from('matches').update({
        status: payload.status === 'upcoming' ? current.status : payload.status,
        home_score: payload.home_score ?? current.home_score,
        away_score: payload.away_score ?? current.away_score,
        match_details: { ...(current.match_details ?? {}), ...payload.match_details },
      }).eq('id', current.id);
      if (error) throw new Error(`Mise à jour match: ${error.message}`);
      updated++;
    } else {
      const { error } = await admin.from('matches').insert(payload);
      if (error) throw new Error(`Création match: ${error.message}`);
      created++;
    }
  }
  return { scanned: items.length, found: madrid.length, created, updated, preview };
}

// ---- live ---------------------------------------------------------------

function currentMinute(timer: any): number {
  if (!timer?.half_started_at) return 0;
  const elapsed = Math.floor((Date.now() - new Date(timer.half_started_at).getTime()) / 60000);
  return (timer.current_half === 2 ? 45 : 0) + Math.max(elapsed, 0) + 1;
}

async function applyLive(admin: any, match: any, fs: Json) {
  const payload = matchPayload(fs);
  const newStatus = payload.status;
  const rawStatus = String(fs.match_status ?? fs.status ?? fs.match_stage ?? '').toLowerCase();
  // "1st half" / "2nd half" are play phases; only "half time"/"HT"/"break" is the pause.
  const isHalfTime = /half[\s_-]?time|^ht$|break|pause|mi-temps/.test(rawStatus);
  const now = new Date().toISOString();
  const log: string[] = [];

  const { data: timer } = await admin.from('match_timer_settings').select('*').eq('match_id', match.id).maybeSingle();

  // Timer + status
  if (newStatus === 'live' && !isHalfTime) {
    if (!timer || !timer.timer_started_at) {
      const row = { match_id: match.id, timer_started_at: now, half_started_at: now, current_half: 1, is_timer_running: true, is_paused: false };
      if (timer) await admin.from('match_timer_settings').update(row).eq('id', timer.id);
      else await admin.from('match_timer_settings').insert(row);
      await admin.from('live_blog_entries').insert({ match_id: match.id, minute: 0, entry_type: 'kickoff', title: "Coup d'envoi !", content: 'Le match commence.', is_important: true });
      log.push('kickoff');
    } else if (
      timer.is_paused && timer.current_half === 1 &&
      // Flashscore lags: only resume if it explicitly reports the 2nd half
      /2nd|second|2e|2ème|2\s*half/.test(rawStatus) &&
      // and the break (manual or auto) has lasted at least 12 minutes
      timer.updated_at && Date.now() - new Date(timer.updated_at).getTime() >= 12 * 60000
    ) {
      await admin.from('match_timer_settings').update({ current_half: 2, half_started_at: now, is_paused: false, is_timer_running: true }).eq('id', timer.id);
      await admin.from('live_blog_entries').insert({ match_id: match.id, minute: 46, entry_type: 'kickoff', title: 'Reprise !', content: 'La seconde période commence.', is_important: true });
      log.push('second_half');
    }
  } else if (isHalfTime && timer && !timer.is_paused && (timer.current_half ?? 1) === 1) {
    await admin.from('match_timer_settings').update({ is_paused: true, paused_at_minute: 45, is_timer_running: false }).eq('id', timer.id);
    await admin.from('live_blog_entries').insert({ match_id: match.id, minute: 45, entry_type: 'halftime', title: 'Mi-temps', content: `Mi-temps : ${payload.home_score ?? 0} - ${payload.away_score ?? 0}`, is_important: true });
    log.push('halftime');
  } else if (newStatus === 'finished' && match.status !== 'finished') {
    if (timer) await admin.from('match_timer_settings').update({ is_timer_running: false, is_paused: true, paused_at_minute: 90 }).eq('id', timer.id);
    await admin.from('live_blog_entries').insert({ match_id: match.id, minute: 90, entry_type: 'fulltime', title: 'Fin du match', content: `Score final : ${payload.home_team} ${payload.home_score ?? 0} - ${payload.away_score ?? 0} ${payload.away_team}`, is_important: true });
    log.push('fulltime');
  }

  // Goals: compare scores
  const minute = currentMinute(timer);
  const sides: Array<['home' | 'away', number | null, number | null, string]> = [
    ['home', match.home_score, payload.home_score, match.home_team],
    ['away', match.away_score, payload.away_score, match.away_team],
  ];
  const goals: Json[] = [];
  for (const [side, before, after, team] of sides) {
    const diff = (after ?? 0) - (before ?? 0);
    for (let i = 0; i < diff; i++) goals.push({ side, team });
  }
  if (goals.length) {
    log.push(`${goals.length} but(s)`);
    // Use the site's own goal template (scorer photo/number) via FotMob when linked.
    let nativeGoals = 0;
    const fotmobId = match.match_details?.fotmob_match_id;
    if (fotmobId) {
      try {
        await admin.from('matches').update({ home_score: payload.home_score ?? match.home_score, away_score: payload.away_score ?? match.away_score }).eq('id', match.id);
        const r: Json = await fotmobDetailsAction(admin, { matchId: match.id, apply: true });
        nativeGoals = (r.events_to_add ?? []).filter((e: Json) => ['goal', 'penalty_goal'].includes(e.entry_type)).length;
      } catch (e) {
        console.error('FotMob live goal import failed:', e);
      }
    }
    // Scorer not known yet: site-format placeholder, completed later by FotMob import.
    const missing = goals.slice(nativeGoals);
    if (missing.length) {
      await admin.from('live_blog_entries').insert(missing.map((g) => ({
        match_id: match.id,
        minute,
        entry_type: 'goal',
        title: `⚽ BUT! (${g.team})`,
        content: `${g.team} trouve la faille ! Score : ${match.home_team} ${payload.home_score ?? 0} - ${payload.away_score ?? 0} ${match.away_team}. Buteur à confirmer.`,
        team_side: g.side,
        is_important: true,
      })));
    }
  }

  await admin.from('matches').update({
    status: newStatus === 'upcoming' ? match.status : newStatus,
    home_score: payload.home_score ?? match.home_score,
    away_score: payload.away_score ?? match.away_score,
    match_details: { ...(match.match_details ?? {}), ...payload.match_details, last_live_sync: now },
  }).eq('id', match.id);

  return { matchId: match.id, status: fs.match_status, score: `${payload.home_score ?? '-'}-${payload.away_score ?? '-'}`, changes: log };
}

async function liveAction(admin: any, body: Json) {
  const now = Date.now();
  const from = new Date(now - 4 * 3600_000).toISOString();
  const to = new Date(now + 10 * 60_000).toISOString();

  let q = admin.from('matches').select('*');
  if (body.matchId) q = q.eq('id', body.matchId);
  else q = q.or(`status.eq.live,and(match_date.gte.${from},match_date.lte.${to},status.neq.finished)`);
  const { data: candidates } = await q;

  const due = (candidates ?? []).filter((m: any) => {
    if (body.force) return true;
    const last = m.match_details?.last_live_sync ? new Date(m.match_details.last_live_sync).getTime() : 0;
    return now - last >= LIVE_MIN_INTERVAL_MS;
  });
  if (!due.length) return { checked: candidates?.length ?? 0, synced: 0, results: [] };

  const unlinked = due.some((m: any) => !m.match_details?.flashscore_match_id);
  const leagues = unlinked ? [] : [...new Set(due.map((m: any) => m.match_details?.flashscore_tournament).filter(Boolean))] as string[];
  const items = await runActor({ matchStatuses: ['all'], leagues: leagues.length ? leagues : DEFAULT_LEAGUES, dayOffsets: ['-1', '0'] });

  const results: Json[] = [];
  for (const m of due) {
    let fs = items.find((i) => m.match_details?.flashscore_match_id && i.match_id === m.match_details.flashscore_match_id);
    if (!fs) {
      // Auto-link matches created manually: same opponent, kickoff within 3h.
      const opp = isRM(m.home_team) || m.home_team === 'Real Madrid' ? m.away_team : m.home_team;
      fs = items.find((i) => isRealMadrid(i) && i.match_date &&
        Math.abs(new Date(toIso(i.match_date)).getTime() - new Date(m.match_date).getTime()) <= 3 * 3600_000 &&
        (similarName(i.home_team_name, opp) || similarName(i.away_team_name, opp)));
      if (fs) m.match_details = { ...(m.match_details ?? {}), flashscore_match_id: fs.match_id };
    }
    if (!fs) { results.push({ matchId: m.id, error: 'Match introuvable sur Flashscore' }); continue; }
    results.push(await applyLive(admin, m, fs));
  }
  return { checked: candidates?.length ?? 0, synced: results.length, results };
}

// ---- FotMob match details (missing events, scorer names) ----------------

function parseFotMobId(raw: unknown): number | null {
  if (raw === undefined || raw === null) return null;
  const s = String(raw).trim();
  const m = s.match(/fotmob\.com\/match(?:es)?\/(\d+)/i) || s.match(/(\d{5,})/);
  return m ? Number(m[1]) : null;
}

// Tolerant mapping of FotMob events to live_blog_entries rows.
function mapFotMobEvents(detail: Json | undefined, homeTeam: string, awayTeam: string): Json[] {
  const rawEvents: Json[] = Array.isArray(detail?.events) ? detail.events : [];
  const out: Json[] = [];
  for (const e of rawEvents) {
    const goalType = String(e.goalType ?? '').toLowerCase();
    const type = `${String(e.type ?? e.eventType ?? '').toLowerCase()} ${goalType}`.trim();
    const minute = num(e.minute ?? e.time ?? e.min);
    const involved: string[] = Array.isArray(e.playersInvolved) ? e.playersInvolved.map(String) : [];
    const player = e.player?.name ?? e.playerName ?? (typeof e.player === 'string' ? e.player : null) ?? null;
    const assistRaw = e.assist?.name ?? e.assistName ?? (typeof e.assist === 'string' ? e.assist : null);
    const assist = assistRaw ? String(assistRaw).replace(/^assist by\s+/i, '') : null;
    const teamName = e.team?.name ?? e.teamName ?? null;
    const sideRaw = String(e.homeAway ?? e.side ?? '').toLowerCase();
    let side: 'home' | 'away' | null = sideRaw === 'home' || sideRaw === 'away' ? sideRaw
      : typeof e.isHome === 'boolean' ? (e.isHome ? 'home' : 'away') : null;
    if (!side && teamName) {
      side = similarName(teamName, homeTeam) ? 'home' : similarName(teamName, awayTeam) ? 'away' : null;
    }
    if (!side) continue;

    if (type.includes('goal') && !type.includes('miss')) {
      const isPen = type.includes('pen');
      const isOwn = type.includes('own') || e.ownGoal === true;
      out.push({
        entry_type: isPen ? 'penalty_goal' : 'goal',
        minute,
        team_side: side,
        player_name: player,
        assist_name: assist,
        title: isOwn ? `But contre son camp (${player ?? '?'})` : side === (isRM(homeTeam) ? 'home' : 'away') && isRM(side === 'home' ? homeTeam : awayTeam)
          ? `BUUUT du Real Madrid ! — ${player ?? ''}`.trim()
          : `But de ${side === 'home' ? homeTeam : awayTeam} — ${player ?? ''}`.trim(),
        content: [player ? `Buteur : ${player}` : null, assist ? `Passe : ${assist}` : null].filter(Boolean).join(' · ') || 'But',
        is_important: true,
      });
    } else if (type.includes('card') || type.includes('yellow') || type.includes('red')) {
      const card = String(e.card ?? '').toLowerCase();
      const isSecondYellow = type.includes('second') || card.includes('second') || card.includes('yellowred');
      const isRed = !isSecondYellow && (type.includes('red') || card.includes('red'));
      out.push({
        entry_type: isSecondYellow ? 'second_yellow_card' : isRed ? 'red_card' : 'yellow_card',
        minute,
        team_side: side,
        player_name: player,
        title: `${isRed || isSecondYellow ? 'Carton rouge' : 'Carton jaune'} — ${player ?? (side === 'home' ? homeTeam : awayTeam)}`,
        content: player ?? '',
        is_important: isRed || isSecondYellow,
      });
    } else if (type.includes('sub')) {
      const starters = (side === 'home' ? detail?.lineups?.home : detail?.lineups?.away)?.starters ?? [];
      const firstStarts = starters.some((p: Json) => normalizePlayer(p.name) === normalizePlayer(involved[0] ?? ''));
      const secondStarts = starters.some((p: Json) => normalizePlayer(p.name) === normalizePlayer(involved[1] ?? ''));
      // FotMob's playersInvolved order varies: use the lineup when it identifies who left.
      const firstIsOut = firstStarts && !secondStarts;
      const playerIn = e.playerIn?.name ?? e.playerIn ?? involved[firstIsOut ? 1 : 0] ?? null;
      const playerOut = e.playerOut?.name ?? e.playerOut ?? involved[firstIsOut ? 0 : 1] ?? player;
      out.push({
        entry_type: 'substitution',
        minute,
        team_side: side,
        player_name: playerIn ?? playerOut,
        player_out_name: playerOut,
        title: `Changement — ${side === 'home' ? homeTeam : awayTeam}`,
        content: [playerIn ? `Entrée : ${playerIn}` : null, playerOut ? `Sortie : ${playerOut}` : null].filter(Boolean).join(' · '),
        is_important: false,
      });
    } else if (type.includes('pen') && type.includes('miss')) {
      out.push({
        entry_type: 'penalty_missed', minute, team_side: side, player_name: player,
        title: `Penalty manqué — ${player ?? (side === 'home' ? homeTeam : awayTeam)}`,
        content: player ?? '', is_important: true,
      });
    }
  }
  return out;
}

function similarName(a: string, b: string): boolean {
  const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z ]/g, ' ').trim();
  const x = norm(a), y = norm(b);
  return Boolean(x && y) && (x === y || x.includes(y) || y.includes(x));
}

// Convert supplier values into the site's own match_details format. Never replace
// editorial fields already present on the match.
function fotmobMatchDetails(detail: Json, match: Json): Json {
  const homeKey = match.home_team.toLowerCase().replace(/\s+/g, '_');
  const awayKey = match.away_team.toLowerCase().replace(/\s+/g, '_');
  const existing: Json = match.match_details ?? {};
  const statistics: Json = { ...(existing.statistics ?? {}) };
  const field = (path: string[], home: number | null, away: number | null) => {
    if (home === null && away === null) return;
    let node = statistics;
    for (const part of path.slice(0, -1)) node = node[part] ??= {};
    const leaf = path[path.length - 1];
    const old = node[leaf] ?? {};
    node[leaf] = { ...old, ...(home !== null && old[homeKey] == null ? { [homeKey]: home } : {}),
      ...(away !== null && old[awayKey] == null ? { [awayKey]: away } : {}) };
  };
  const stats = Array.isArray(detail.teamStats) ? detail.teamStats : [];
  const get = (key: string) => stats.find((s: Json) => s.key === key && s.home != null && s.away != null);
  const values = (key: string): [number | null, number | null] => {
    const row = get(key);
    const parse = (v: unknown) => v == null ? null : Number.parseInt(String(v), 10);
    return row ? [parse(row.home), parse(row.away)] : [null, null];
  };
  const keys: Array<[string, string[]]> = [
    ['total_shots', ['shots', 'total']], ['ShotsOnTarget', ['shots', 'on_target']],
    ['ShotsOffTarget', ['shots', 'off_target']], ['keeper_saves', ['goalkeeper_saves']],
    ['matchstats.headers.tackles', ['tackles']], ['fouls', ['fouls']],
  ];
  for (const [source, target] of keys) field(target, ...values(source));
  for (const [source, part] of [['passes', 'total'], ['accurate_passes', 'completed']] as const) {
    const [home, away] = values(source);
    const passes = statistics.passes ?? {};
    if (home !== null) passes[homeKey] = { ...(passes[homeKey] ?? {}), [part]: passes[homeKey]?.[part] ?? home };
    if (away !== null) passes[awayKey] = { ...(passes[awayKey] ?? {}), [part]: passes[awayKey]?.[part] ?? away };
    statistics.passes = passes;
  }
  const possession = { ...(existing.possession ?? {}) };
  const [homePossession, awayPossession] = values('BallPossesion');
  if (homePossession !== null && possession[homeKey] == null) possession[homeKey] = `${homePossession}%`;
  if (awayPossession !== null && possession[awayKey] == null) possession[awayKey] = `${awayPossession}%`;

  const sourcedGoals = (Array.isArray(detail.events) ? detail.events : [])
    .filter((e: Json) => String(e.type).toLowerCase() === 'goal')
    .map((e: Json) => ({ minute: num(e.minute), scorer: String(e.playerName ?? '').trim(),
      assist: String(e.assist?.name ?? e.assist ?? '').replace(/^assist by\s+/i, '').trim(),
      team: e.isHome ? homeKey : awayKey,
      type: String(e.goalType ?? '').toLowerCase() === 'penalty' ? 'penalty' :
        String(e.goalType ?? '').toLowerCase().includes('own') ? 'own_goal' : 'goal' }))
    .filter((g: Json) => g.scorer);
  const oldGoals: Json[] = Array.isArray(existing.goals) ? existing.goals : [];
  const goals = [...oldGoals];
  for (const goal of sourcedGoals) {
    if (!goals.some((g) => Math.abs(Number(g.minute) - Number(goal.minute)) <= 1 &&
      similarName(String(g.scorer ?? g.player ?? ''), goal.scorer))) goals.push(goal);
  }
  // Site-native event lists used by the « Événements » tab (merged, never replaced).
  const mapped = mapFotMobEvents(detail, match.home_team, match.away_team);
  const teamKey = (side: string) => side === 'home' ? homeKey : awayKey;
  const merge = (old: Json[], items: Json[], nameOf: (x: Json) => string) => {
    const out = [...old];
    for (const it of items) {
      if (!out.some((o) => Math.abs(Number(o.minute) - Number(it.minute)) <= 2 && similarName(nameOf(o), nameOf(it)))) out.push(it);
    }
    return out;
  };
  const substitutions = merge(Array.isArray(existing.substitutions) ? existing.substitutions : [],
    mapped.filter((e) => e.entry_type === 'substitution').map((e) => ({
      minute: e.minute, team: teamKey(e.team_side), in: e.player_name ?? '', out: e.player_out_name ?? '',
      player_in: e.player_name ?? '', player_out: e.player_out_name ?? '' })),
    (x) => String(x.in ?? x.player_in ?? ''));
  const ev: Json = { ...(existing.events ?? {}) };
  const cardList = (type: string) => mapped.filter((e) => e.entry_type === type && e.player_name)
    .map((e) => ({ player: e.player_name, minute: e.minute, team: teamKey(e.team_side) }));
  ev.yellow_cards = merge(Array.isArray(ev.yellow_cards) ? ev.yellow_cards : [], cardList('yellow_card'), (x) => String(x.player ?? ''));
  ev.red_cards = merge(Array.isArray(ev.red_cards) ? ev.red_cards : [], cardList('red_card'), (x) => String(x.player ?? ''));
  ev.second_yellow_cards = merge(Array.isArray(ev.second_yellow_cards) ? ev.second_yellow_cards : [], cardList('second_yellow_card'), (x) => String(x.player ?? ''));
  return { ...existing, statistics, possession, goals, substitutions, events: ev };
}

const normalizePlayer = (s: string) => s.toLowerCase().normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

async function linkFotmobPlayers(admin: any, match: Json, events: Json[]): Promise<Json[]> {
  const [squadResult, opposingResult] = await Promise.all([
    admin.from('players').select('id,name'),
    match.opposing_team_id
      ? admin.from('opposing_players').select('id,name').eq('team_id', match.opposing_team_id)
      : Promise.resolve({ data: [] }),
  ]);
  const resolve = (name: unknown, side: string) => {
    if (typeof name !== 'string' || !name.trim()) return null;
    // live_blog_entries player columns reference public.players only: never link opponents.
    if (!isRM(side === 'home' ? match.home_team : match.away_team)) return null;
    const roster = squadResult.data ?? [];
    const normalized = normalizePlayer(name);
    const exact = roster.filter((p: Json) => normalizePlayer(p.name) === normalized);
    if (exact.length === 1) return exact[0].id;
    const surname = normalized.split(' ').at(-1);
    const candidates = roster.filter((p: Json) => normalizePlayer(p.name).split(' ').at(-1) === surname);
    return candidates.length === 1 ? candidates[0].id : null;
  };
  return events.map((e) => ({ ...e,
    player_id: resolve(e.player_name, e.team_side),
    ...(e.assist_name ? { assist_player_id: resolve(e.assist_name, e.team_side) } : {}),
    ...(e.player_out_name ? { substituted_player_id: resolve(e.player_out_name, e.team_side) } : {}),
  }));
}

async function fotmobDetailsAction(admin: any, body: Json) {
  const matchId = String(body.matchId ?? '');
  if (!matchId) throw new Error('matchId requis');
  const { data: match, error } = await admin.from('matches').select('*').eq('id', matchId).maybeSingle();
  if (error || !match) throw new Error('Match introuvable dans la base');

  const fotmobId = parseFotMobId(body.fotmobMatchId ?? body.fotmobUrl) ?? parseFotMobId(match.match_details?.fotmob_match_id);
  if (!fotmobId) throw new Error('Fournissez l’ID ou l’URL FotMob du match (ex. https://www.fotmob.com/match/1234567)');

  const details = await runFotMobDetails([fotmobId]);
  const detail = details[0];
  if (!detail) throw new Error('Match introuvable sur FotMob');

  const events = await linkFotmobPlayers(admin, match, mapFotMobEvents(detail, match.home_team, match.away_team));
  const { data: existing } = await admin.from('live_blog_entries')
    .select('id, minute, entry_type, team_side, player_id, assist_player_id, substituted_player_id, title, content').eq('match_id', match.id);

  // Site-native formatting: same titles/content as the admin live-blog modals.
  const ids = events.flatMap((e) => [e.player_id, e.assist_player_id, e.substituted_player_id]).filter(Boolean);
  const people: Record<string, Json> = {};
  if (ids.length) {
    const [{ data: a }, { data: b }] = await Promise.all([
      admin.from('players').select('id, name, jersey_number').in('id', ids),
      admin.from('opposing_players').select('id, name, jersey_number').in('id', ids),
    ]);
    for (const p of [...(a ?? []), ...(b ?? [])]) people[p.id] = p;
  }
  const label = (id: string | null | undefined, fallback: string | null | undefined) => {
    const p = id ? people[id] : null;
    const name = p?.name ?? fallback ?? '?';
    return p?.jersey_number ? `${name} (#${p.jersey_number})` : name;
  };
  const teamOf = (side: string) => (side === 'home' ? match.home_team : match.away_team);
  for (const e of events) {
    const who = label(e.player_id, e.player_name);
    if (e.entry_type === 'goal' || e.entry_type === 'penalty_goal') {
      const assist = e.assist_name ? label(e.assist_player_id, e.assist_name) : null;
      e.title = `⚽ BUT! ${who} (${teamOf(e.team_side)})${e.entry_type === 'penalty_goal' ? ' • Penalty' : ''}`;
      e.content = `${who} trouve la faille pour ${teamOf(e.team_side)}!${assist ? ` Passe décisive : ${assist}.` : ''}`;
    } else if (e.entry_type === 'substitution') {
      const out = label(e.substituted_player_id, e.player_out_name);
      e.title = `🔄 Changement — ${who}`;
      e.content = `🔄 Remplacement : ${out} ↔ ${who}`;
    } else if (e.entry_type === 'yellow_card') {
      e.title = `🟨 Carton jaune — ${who}`; e.content = who;
    } else if (e.entry_type === 'red_card' || e.entry_type === 'second_yellow_card') {
      e.title = `🟥 Carton rouge — ${who}`; e.content = who;
    } else if (e.entry_type === 'penalty_missed') {
      e.title = `❌ Penalty manqué — ${who}`; e.content = who;
    }
  }

  const family = (t: string) => (['goal', 'penalty_goal', 'penalty'].includes(t) ? 'goal'
    : ['red_card', 'second_yellow_card'].includes(t) ? 'red' : t);
  const surname = (n: string | null | undefined) => (n ? normalizePlayer(n).split(' ').at(-1) ?? '' : '');
  const text = (b: Json) => normalizePlayer(`${b.title ?? ''} ${b.content ?? ''}`);
  const isPlaceholder = (b: Json) => text(b).includes('buteur a confirmer');
  const sameEvent = (a: Json, b: Json) => {
    if (family(a.entry_type) !== family(b.entry_type)) return false;
    if (a.team_side && b.team_side && a.team_side !== b.team_side) return false;
    if (isPlaceholder(b) && Math.abs((a.minute ?? -100) - (b.minute ?? -200)) <= 6) return true;
    if (Math.abs((a.minute ?? -100) - (b.minute ?? -200)) > 3) return false;
    if (a.player_id && (a.player_id === b.player_id || a.player_id === b.substituted_player_id)) return true;
    if (a.substituted_player_id && (a.substituted_player_id === b.substituted_player_id || a.substituted_player_id === b.player_id)) return true;
    const s1 = surname(a.player_name), s2 = surname(a.player_out_name);
    if (s1.length > 2 && text(b).includes(s1)) return true;
    if (s2.length > 2 && text(b).includes(s2)) return true;
    return false;
  };
  // Chronological timestamp so imported entries slot in at their minute, not on top.
  const kickoff = new Date(match.match_date).getTime();
  const at = (m: number | null) => new Date(kickoff + ((m ?? 0) + ((m ?? 0) > 45 ? 15 : 0)) * 60000 + 30000).toISOString();
  const toAdd = events.filter((e) => !(existing ?? []).some((row: Json) => sameEvent(e, row)));
  const enriched = events.filter((e) => (existing ?? []).some((row: Json) => sameEvent(e, row) &&
    (isPlaceholder(row) || (!row.player_id && e.player_id) || (!row.assist_player_id && e.assist_player_id) ||
     (!row.substituted_player_id && e.substituted_player_id))));

  const homeScore = num(detail.homeTeam?.score ?? detail.homeScore);
  const awayScore = num(detail.awayTeam?.score ?? detail.awayScore);
  const status = detail.finished ? 'finished' : detail.started ? 'live' : match.status;

  const preview = {
    fotmob_match_id: fotmobId,
    match_name: detail.matchName ?? `${match.home_team} – ${match.away_team}`,
    score: `${homeScore ?? '-'}-${awayScore ?? '-'}`,
    status,
    events_found: events.length,
    events_existing: events.length - toAdd.length,
    events_to_add: toAdd,
    events_to_enrich: enriched.length,
    statistics_found: Array.isArray(detail.teamStats) ? detail.teamStats.filter((s: Json) => s.home != null).length : 0,
  };
  if (!body.apply) return preview;

  if (toAdd.length) {
    const rows = toAdd.map(({ player_name: _p, assist_name: _a, player_out_name: _o, ...e }) => ({ ...e, match_id: match.id, created_at: at(e.minute) }));
    const { error: insErr } = await admin.from('live_blog_entries').insert(rows);
    if (insErr) throw new Error(`Insertion événements: ${insErr.message}`);
  }
  for (const e of enriched) {
    const row = (existing ?? []).find((r: Json) => sameEvent(e, r));
    if (!row) continue;
    const update: Json = {};
    if (!row.player_id && e.player_id) update.player_id = e.player_id;
    if (!row.assist_player_id && e.assist_player_id) update.assist_player_id = e.assist_player_id;
    if (!row.substituted_player_id && e.substituted_player_id) update.substituted_player_id = e.substituted_player_id;
    if (isPlaceholder(row)) { update.title = e.title; update.content = e.content; update.entry_type = e.entry_type; update.minute = e.minute; }
    if (Object.keys(update).length) await admin.from('live_blog_entries').update(update).eq('id', row.id);
  }
  const { error: updateError } = await admin.from('matches').update({
    status: status === 'upcoming' ? match.status : status,
    home_score: homeScore ?? match.home_score,
    away_score: awayScore ?? match.away_score,
    match_details: { ...fotmobMatchDetails(detail, match), fotmob_match_id: fotmobId, fotmob_url: detail.matchUrl ?? null, fotmob_synced_at: new Date().toISOString() },
  }).eq('id', match.id);
  if (updateError) throw new Error(`Mise à jour match: ${updateError.message}`);

  return { ...preview, applied: true, inserted: toAdd.length };
}

// ---- FotMob: opponent squads + LaLiga standings --------------------------

function parseFotMobTeamId(raw: unknown): number | null {
  if (raw === undefined || raw === null) return null;
  const s = String(raw).trim();
  const m = s.match(/fotmob\.com\/teams\/(\d+)/i) || s.match(/^(\d{3,})$/);
  return m ? Number(m[1]) : null;
}

const SQUAD_POSITIONS: Record<string, string> = {
  keepers: 'GK', defenders: 'DF', midfielders: 'MF', attackers: 'FW',
};

// Imports an OPPONENT team's squad into opposing_teams/opposing_players.
// The Real Madrid squad is managed manually by the admin and is never touched.
async function fotmobSquadAction(admin: any, body: Json) {
  const teamId = parseFotMobTeamId(body.teamId ?? body.teamUrl);
  if (!teamId) throw new Error("Fournissez l'ID ou l'URL FotMob de l'équipe (ex. https://www.fotmob.com/teams/9906/overview/atletico-madrid)");
  if (isProtectedSquad({ teamId })) throw new Error("L'effectif du Real Madrid est géré manuellement — import bloqué.");

  const items = await runActorRaw(FOTMOB_ACTOR, {
    mode: 'team', teamIds: [String(teamId)],
    includeSquad: true, includeFixtures: false, includeStandings: false, maxItems: 5,
  });
  const team = items.find((i) => i.recordType === 'team') ?? items[0];
  if (!team?.name) throw new Error('Équipe introuvable sur FotMob');
  if (isProtectedSquad({ name: team.name, teamId: team.teamId })) throw new Error("L'effectif du Real Madrid est géré manuellement — import bloqué.");

  const members = (Array.isArray(team.squad) ? team.squad : [])
    .filter((g: Json) => g.group !== 'coach')
    .flatMap((g: Json) => (Array.isArray(g.members) ? g.members : []).map((p: Json) => ({
      name: String(p.name ?? '').trim(),
      position: SQUAD_POSITIONS[String(g.group)] ?? String(p.position ?? ''),
      jersey_number: num(p.shirtNumber),
    })))
    .filter((p: Json) => p.name);

  let teamRow: any = null;
  if (body.opposingTeamId) {
    const { data } = await admin.from('opposing_teams').select('*').eq('id', String(body.opposingTeamId)).maybeSingle();
    teamRow = data;
  }
  if (!teamRow) {
    const { data: candidates } = await admin.from('opposing_teams').select('*');
    teamRow = (candidates ?? []).find((t: any) => similarName(t.name, String(team.name)));
  }

  if (teamRow && (isProtectedSquad(teamRow) || !similarName(teamRow.name, String(team.name)))) {
    throw new Error("Équipe cible incompatible : l'effectif du Real Madrid ne peut pas être modifié.");
  }

  const preview = {
    fotmob_team_id: teamId,
    team_name: team.name,
    players_found: members.length,
    existing_team_id: teamRow?.id ?? null,
    action: teamRow ? 'update' : 'create',
    players: members,
  };
  if (!body.apply) return preview;

  if (!teamRow) {
    const { data, error } = await admin.from('opposing_teams').insert({
      name: team.name,
      short_name: team.name,
      logo_url: `https://images.fotmob.com/image_resources/logo/teamlogo/${teamId}.png`,
      is_own_team: false,
    }).select().single();
    if (error) throw new Error(`Création équipe: ${error.message}`);
    teamRow = data;
  }

  const { data: existingPlayers } = await admin.from('opposing_players').select('id, name').eq('team_id', teamRow.id);
  let added = 0, updated = 0;
  for (const p of members) {
    const current = (existingPlayers ?? []).find((e: any) => normalizePlayer(e.name) === normalizePlayer(p.name));
    if (current) {
      const update: Json = { updated_at: new Date().toISOString() };
      if (p.position) update.position = p.position;
      if (p.jersey_number !== null) update.jersey_number = p.jersey_number;
      const { error } = await admin.from('opposing_players').update(update).eq('id', current.id);
      if (error) throw new Error(`Mise à jour joueur: ${error.message}`);
      updated++;
    } else {
      const { error } = await admin.from('opposing_players').insert({
        team_id: teamRow.id, name: p.name, position: p.position, jersey_number: p.jersey_number,
      });
      if (error) throw new Error(`Ajout joueur: ${error.message}`);
      added++;
    }
  }
  return { ...preview, applied: true, team_id: teamRow.id, players_added: added, players_updated: updated };
}

// LaLiga standings from FotMob into the local laliga_standings table.
async function fotmobStandingsAction(admin: any, body: Json) {
  const leagueId = Number(body.leagueId ?? FOTMOB_LALIGA_ID);
  const items = await runActorRaw(FOTMOB_ACTOR, {
    mode: 'league', leagueIds: [String(leagueId)],
    includeStandings: true, includeFixtures: false, includeTopPlayers: false, maxItems: 3,
  });
  const league = items.find((i) => i.recordType === 'league');
  const table = (Array.isArray(league?.standings) ? league.standings : []).filter((s: Json) => s.tableKey === 'all');
  if (!table.length) throw new Error('Classement introuvable sur FotMob');

  // The season column follows the site's own setting, not the supplier's label.
  const { data: seasonRow } = await admin.from('site_content').select('content_value').eq('content_key', 'current_season').maybeSingle();
  const season = parseInt(String(seasonRow?.content_value ?? '').split('/')[0]) || new Date().getFullYear();

  const { data: existing } = await admin.from('laliga_standings').select('*').eq('season', season);
  const rows = table.map((s: Json) => {
    const [gf, ga] = String(s.scoresStr ?? '0-0').split('-').map((v) => parseInt(v) || 0);
    const previous = (existing ?? []).find((e: any) => similarName(e.team_name, String(s.teamName)));
    return {
      team_api_id: previous?.team_api_id ?? Number(s.teamId),
      team_name: previous?.team_name ?? String(s.teamName),
      team_logo: previous?.team_logo ?? `https://images.fotmob.com/image_resources/logo/teamlogo/${s.teamId}.png`,
      rank: num(s.rank) ?? 0,
      points: num(s.pts) ?? 0,
      played: num(s.played) ?? 0,
      won: num(s.wins) ?? 0,
      drawn: num(s.draws) ?? 0,
      lost: num(s.losses) ?? 0,
      goals_for: gf,
      goals_against: ga,
      goal_difference: num(s.goalConDiff) ?? 0,
      season,
      league_id: 140,
      updated_at: new Date().toISOString(),
    };
  });

  const preview = { season, teams: rows.map((r: Json) => `${r.rank}. ${r.team_name} — ${r.points} pts`) };
  if (!body.apply) return preview;
  const { error } = await admin.from('laliga_standings').upsert(rows, { onConflict: 'team_api_id,season' });
  if (error) throw new Error(`Classement: ${error.message}`);
  return { ...preview, applied: true, teams_updated: rows.length };
}

// ---- server -------------------------------------------------------------

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });
  const json = (payload: Json, status = 200) =>
    new Response(JSON.stringify(payload), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const admin = createClient(supabaseUrl, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '');
    const body: Json = req.method === 'POST' ? await req.json().catch(() => ({})) : {};
    const action = String(body.action ?? 'fixtures');

    let isCron = action === 'live-auto' && hasCronAuthorization(req.headers, Deno.env.get('CRON_SECRET'));
    const scheduledToken = req.headers.get('x-cron-token');
    if (action === 'live-auto' && !isCron && scheduledToken) {
      const { data: valid, error } = await admin.rpc('verify_auto_articles_cron_token', { p_token: scheduledToken });
      isCron = !error && valid === true;
    }
    if (!isCron) {
      const token = req.headers.get('Authorization')?.replace('Bearer ', '');
      if (!token) return json({ error: 'Authentification requise' }, 401);
      const userClient = createClient(supabaseUrl, Deno.env.get('SUPABASE_ANON_KEY') ?? '', {
        global: { headers: { Authorization: `Bearer ${token}` } },
      });
      const { data: { user }, error: authError } = await userClient.auth.getUser();
      if (authError || !user) return json({ error: 'Session invalide' }, 401);
      const { data: roles } = await admin.from('user_roles').select('role').eq('user_id', user.id).in('role', ['admin', 'moderator']);
      if (!roles?.length) return json({ error: 'Accès administrateur requis' }, 403);
    }

    // Scheduled or authenticated staff only: never spend credits from a public call.
    if (action === 'live-auto') {
      // Admin kill switch: when disabled, skip before any Apify call (zero credits spent).
      const { data: flag, error: flagError } = await admin.from('site_content').select('content_value').eq('content_key', 'flashscore_live_enabled').maybeSingle();
      if (flagError || !flashscoreEnabled(flag?.content_value)) {
        return json({ success: true, action, skipped: 'flashscore_live_disabled', synced: 0, results: [] });
      }
      return json({ success: true, action, ...(await liveAction(admin, {})) });
    }

    let result: Json;
    if (action === 'fixtures') result = await fixturesAction(admin, body);
    else if (action === 'live') result = await liveAction(admin, { matchId: body.matchId, force: true });
    else if (action === 'fotmob-details') result = await fotmobDetailsAction(admin, body);
    else if (action === 'fotmob-squad') result = await fotmobSquadAction(admin, body);
    else if (action === 'fotmob-standings') result = await fotmobStandingsAction(admin, body);
    else return json({ error: `Action inconnue: ${action}` }, 400);

    return json({ success: true, action, ...result });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erreur inconnue';
    console.error('sofascore-sync error:', message);
    return json({ success: false, error: message }, 200);
  }
});
