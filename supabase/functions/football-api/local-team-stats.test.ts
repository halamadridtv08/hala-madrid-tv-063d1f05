import { expect, test } from 'bun:test'
import { localTeamStatistics } from './local-team-stats'

test('public local stats count only completed Real Madrid league matches', () => {
  const stats = localTeamStatistics([
    { home_team: 'Real Madrid', away_team: 'Team A', home_score: 3, away_score: 0, competition: 'LaLiga', status: 'finished' },
    { home_team: 'Team B', away_team: 'Real Madrid', home_score: 1, away_score: 1, competition: 'Liga', status: 'finished' },
    { home_team: 'Real Madrid', away_team: 'Team C', home_score: 7, away_score: 0, competition: 'Champions League', status: 'finished' },
    { home_team: 'Real Madrid', away_team: 'Team D', home_score: 2, away_score: 0, competition: 'LaLiga', status: 'live' },
  ])
  expect(stats?.fixtures.played.total).toBe(2)
  expect(stats?.fixtures.wins.total).toBe(1)
  expect(stats?.fixtures.draws.total).toBe(1)
  expect(stats?.goals.for.total.total).toBe(4)
  expect(stats?.clean_sheet.total).toBe(1)
})