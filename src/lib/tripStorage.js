const TRIPS_KEY = 'sunbeam-trips'

export function loadTrips() {
  try {
    const raw = localStorage.getItem(TRIPS_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function addTrip(tripDetails, summary, days) {
  const id =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`

  const trip = { id, tripDetails, summary, days, createdAt: Date.now() }
  const trips = [trip, ...loadTrips()]

  try {
    localStorage.setItem(TRIPS_KEY, JSON.stringify(trips))
  } catch {
    // localStorage unavailable (private browsing, quota, etc.) — trip still
    // gets passed via router state, it just won't show up in the history table.
  }

  return trip
}

export function getTripById(id) {
  return loadTrips().find((trip) => trip.id === id) || null
}
