import { useEffect, useState } from 'react'
import type { Fixture } from '../types/database'
import { supabase } from '../lib/supabase'

export function useFixture() {
  const [fixture, setFixture] = useState<Fixture | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchFixture() {
      setLoading(true)
      try {
        const { data, error: fnError } = await supabase.functions.invoke('get-next-fixture')
        if (fnError) throw fnError
        if (data?.fixture) {
          setFixture(data.fixture)
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch fixture')
      } finally {
        setLoading(false)
      }
    }
    fetchFixture()
  }, [])

  return { fixture, loading, error }
}
