import { useEffect, useState } from 'react'
import { Calendar, MapPin, Trophy } from 'lucide-react'
import type { Fixture } from '../types/database'

interface FixtureBannerProps {
  fixture: Fixture | null
  loading: boolean
}

function formatCountdown(targetDate: string) {
  const diff = new Date(targetDate).getTime() - Date.now()
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, passed: true }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
  const seconds = Math.floor((diff % (1000 * 60)) / 1000)
  return { days, hours, minutes, seconds, passed: false }
}

export function FixtureBanner({ fixture, loading }: FixtureBannerProps) {
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0, passed: false })

  useEffect(() => {
    if (!fixture) return
    const update = () => setCountdown(formatCountdown(fixture.utcDate))
    update()
    const interval = setInterval(update, 1000)
    return () => clearInterval(interval)
  }, [fixture])

  if (loading) {
    return (
      <div className="mx-4 mt-4 rounded-2xl bg-gradient-to-br from-united-red/20 to-united-black p-6 border border-united-border animate-pulse">
        <div className="h-24" />
      </div>
    )
  }

  if (!fixture) {
    return (
      <div className="mx-4 mt-4 rounded-2xl bg-gradient-to-br from-united-red/10 to-united-black p-6 border border-united-border text-center">
        <div className="text-3xl mb-2">⚽</div>
        <p className="text-united-text-muted text-sm">No upcoming fixture scheduled</p>
        <p className="text-united-text-muted text-xs mt-1">Check back soon for the next match</p>
      </div>
    )
  }

  const isHome = fixture.venue === 'HOME'
  const kickoff = new Date(fixture.utcDate)

  return (
    <div className="mx-4 mt-4 rounded-2xl bg-gradient-to-br from-united-red/20 via-united-card to-united-black p-5 border border-united-red/30">
      {/* Competition badge */}
      <div className="flex items-center gap-1.5 mb-3">
        <Trophy size={12} className="text-united-gold" />
        <span className="text-xs font-medium text-united-gold uppercase tracking-wider">
          {fixture.competition}
        </span>
      </div>

      {/* Teams */}
      <div className="flex items-center justify-center gap-4 mb-4">
        <div className="text-center flex-1">
          <p className={`text-lg font-bold ${isHome ? 'text-united-red' : 'text-united-text'}`}>
            {fixture.homeTeam}
          </p>
        </div>
        <div className="text-united-text-muted text-xs font-medium px-3 py-1 bg-united-bg rounded-full">
          VS
        </div>
        <div className="text-center flex-1">
          <p className={`text-lg font-bold ${!isHome ? 'text-united-red' : 'text-united-text'}`}>
            {fixture.awayTeam}
          </p>
        </div>
      </div>

      {/* Match info */}
      <div className="flex items-center justify-center gap-4 mb-4 text-xs text-united-text-muted">
        <div className="flex items-center gap-1">
          <Calendar size={12} />
          <span>{kickoff.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
        </div>
        <div className="flex items-center gap-1">
          <span>{kickoff.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
        <div className="flex items-center gap-1">
          <MapPin size={12} />
          <span>{isHome ? 'Home' : 'Away'}</span>
        </div>
      </div>

      {/* Countdown */}
      {!countdown.passed ? (
        <div className="grid grid-cols-4 gap-2">
          {[
            { value: countdown.days, label: 'Days' },
            { value: countdown.hours, label: 'Hrs' },
            { value: countdown.minutes, label: 'Min' },
            { value: countdown.seconds, label: 'Sec' },
          ].map(({ value, label }) => (
            <div key={label} className="text-center bg-united-bg/60 rounded-xl py-2 border border-united-border">
              <div className="text-xl font-bold text-white tabular-nums">{String(value).padStart(2, '0')}</div>
              <div className="text-[10px] text-united-text-muted uppercase tracking-wider">{label}</div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-2">
          <span className="text-united-red font-bold text-sm animate-pulse">MATCH DAY! ⚽</span>
        </div>
      )}
    </div>
  )
}
