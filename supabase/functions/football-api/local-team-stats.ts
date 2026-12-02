type Match = { home_team: string; away_team: string; home_score: number | null; away_score: number | null; competition: string | null; status: string; home_team_logo?: string | null; away_team_logo?: string | null }
const madrid = (name: string) => name.trim().toLowerCase() === 'real madrid'
const totals = () => ({ home: 0, away: 0, total: 0 })

export function localTeamStatistics(matches: Match[]) {
  const games = matches.filter((m) => m.status === 'finished' && /^(la\s?liga|liga)$/i.test(m.competition?.trim() ?? '') &&
    (madrid(m.home_team) || madrid(m.away_team)) && m.home_score !== null && m.away_score !== null)
  if (!games.length) return null
  const fixtures = { played: totals(), wins: totals(), draws: totals(), loses: totals() }
  const scored = totals(), conceded = totals(), clean_sheet = totals(), failed_to_score = totals()
  let form = ''
  for (const game of games) {
    const home = madrid(game.home_team)
    const side = home ? 'home' : 'away'
    const gf = (home ? game.home_score : game.away_score) ?? 0
    const ga = (home ? game.away_score : game.home_score) ?? 0
    const outcome = gf > ga ? 'wins' : gf === ga ? 'draws' : 'loses'
    for (const key of ['played', outcome] as const) { fixtures[key][side]++; fixtures[key].total++ }
    scored[side] += gf; scored.total += gf; conceded[side] += ga; conceded.total += ga
    if (ga === 0) { clean_sheet[side]++; clean_sheet.total++ }
    if (gf === 0) { failed_to_score[side]++; failed_to_score.total++ }
    form += outcome === 'wins' ? 'W' : outcome === 'draws' ? 'D' : 'L'
  }
  const average = (goals: ReturnType<typeof totals>) => Object.fromEntries(
    (['home', 'away', 'total'] as const).map((key) => [key, fixtures.played[key] ? (goals[key] / fixtures.played[key]).toFixed(2) : '0.00']),
  )
  const first = games[0]
  return {
    team: { id: 541, name: 'Real Madrid', logo: madrid(first.home_team) ? first.home_team_logo ?? '' : first.away_team_logo ?? '' },
    fixtures, form, goals: { for: { total: scored, average: average(scored) }, against: { total: conceded, average: average(conceded) } },
    clean_sheet, failed_to_score,
  }
}