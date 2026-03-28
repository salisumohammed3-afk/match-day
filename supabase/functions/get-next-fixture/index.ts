// Supabase Edge Function: Fetches next Manchester United fixture from Football-Data.org
// Man United team ID in Football-Data.org: 66

const FOOTBALL_DATA_BASE = 'https://api.football-data.org/v4'
const MAN_UNITED_ID = 66
const CACHE_TTL_MS = 60 * 60 * 1000 // 1 hour

let cachedFixture: { data: unknown; timestamp: number } | null = null

Deno.serve(async (req) => {
  // CORS headers
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  }

  if (req.method === 'OPTIONS') {
    return new Response(null, { headers })
  }

  try {
    // Check cache
    if (cachedFixture && Date.now() - cachedFixture.timestamp < CACHE_TTL_MS) {
      return new Response(JSON.stringify(cachedFixture.data), { headers })
    }

    const apiKey = Deno.env.get('FOOTBALL_DATA_API_KEY')
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: 'Football API key not configured', fixture: null }),
        { headers, status: 200 }
      )
    }

    // Fetch next matches for Man United
    const res = await fetch(
      `${FOOTBALL_DATA_BASE}/teams/${MAN_UNITED_ID}/matches?status=SCHEDULED&limit=1`,
      { headers: { 'X-Auth-Token': apiKey } }
    )

    if (!res.ok) {
      const errorText = await res.text()
      console.error('Football API error:', res.status, errorText)
      return new Response(
        JSON.stringify({ error: 'Failed to fetch fixture data', fixture: null }),
        { headers, status: 200 }
      )
    }

    const data = await res.json()
    const match = data.matches?.[0]

    if (!match) {
      const result = { fixture: null }
      cachedFixture = { data: result, timestamp: Date.now() }
      return new Response(JSON.stringify(result), { headers })
    }

    const fixture = {
      id: match.id,
      competition: match.competition?.name ?? 'Unknown',
      homeTeam: match.homeTeam?.shortName ?? match.homeTeam?.name ?? 'Unknown',
      awayTeam: match.awayTeam?.shortName ?? match.awayTeam?.name ?? 'Unknown',
      utcDate: match.utcDate,
      venue: match.homeTeam?.id === MAN_UNITED_ID ? 'HOME' : 'AWAY',
      status: match.status,
    }

    const result = { fixture }
    cachedFixture = { data: result, timestamp: Date.now() }

    return new Response(JSON.stringify(result), { headers })
  } catch (error) {
    console.error('Edge function error:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error', fixture: null }),
      { headers, status: 200 }
    )
  }
})
