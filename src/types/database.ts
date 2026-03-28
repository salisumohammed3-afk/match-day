export interface User {
  id: string
  email: string
  created_at: string
}

export interface Checklist {
  id: string
  user_id: string
  fixture_id: string | null
  fixture_label: string
  match_date: string | null
  created_at: string
}

export interface Task {
  id: string
  checklist_id: string
  category: string
  name: string
  time_note: string | null
  is_completed: boolean
  sort_order: number
  created_at: string
}

export interface Template {
  id: string
  user_id: string
  name: string
  created_at: string
}

export interface TemplateTask {
  id: string
  template_id: string
  category: string
  name: string
  time_note: string | null
  sort_order: number
}

export interface Fixture {
  id: number
  competition: string
  homeTeam: string
  awayTeam: string
  utcDate: string
  venue: 'HOME' | 'AWAY'
  status: string
}

export const DEFAULT_CATEGORIES = [
  'Food Prep',
  'Drinks',
  'Setup',
  'House',
  'Guests',
] as const

export type DefaultCategory = typeof DEFAULT_CATEGORIES[number]

export const DEFAULT_TASKS: Record<DefaultCategory, { name: string; time_note: string | null }[]> = {
  'Food Prep': [
    { name: 'Marinate wings', time_note: '3 hours before KO' },
    { name: 'Order pizza', time_note: '1 hour before KO' },
    { name: 'Prep snacks', time_note: '2 hours before KO' },
    { name: 'Set out plates', time_note: '30 min before KO' },
  ],
  'Drinks': [
    { name: 'Stock fridge', time_note: 'Morning' },
    { name: 'Buy ice', time_note: 'Morning' },
    { name: 'Pick up beers', time_note: 'Morning' },
    { name: 'Set up drinks station', time_note: '1 hour before KO' },
  ],
  'Setup': [
    { name: 'Test stream/subscription', time_note: '2 hours before KO' },
    { name: 'Sort sound system', time_note: '1 hour before KO' },
    { name: 'Arrange seating', time_note: '1 hour before KO' },
    { name: 'Charge devices', time_note: 'Morning' },
  ],
  'House': [
    { name: 'Clean living room', time_note: '3 hours before KO' },
    { name: 'Set mood lighting', time_note: '30 min before KO' },
    { name: 'Get shirts out', time_note: '1 hour before KO' },
    { name: 'Clear table space', time_note: '1 hour before KO' },
  ],
  'Guests': [
    { name: 'Confirm numbers', time_note: 'Day before' },
    { name: 'Share kick-off time', time_note: 'Day before' },
    { name: 'Send address/parking info', time_note: 'Day before' },
  ],
}
