import { useState } from 'react'
import './TravelForm.css'

const today = new Date().toISOString().slice(0, 10)

function tripLength(startDate, endDate) {
  if (!startDate || !endDate) return ''
  const start = new Date(startDate).getTime()
  const end = new Date(endDate).getTime()
  if (Number.isNaN(start) || Number.isNaN(end) || end < start) return ''
  return Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1
}

function TravelForm() {
  const [name, setName] = useState('')
  const [origin, setOrigin] = useState('')
  const [destination, setDestination] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [arrivalTime, setArrivalTime] = useState('')
  const [departureTime, setDepartureTime] = useState('')
  const [travelers, setTravelers] = useState('')
  const [age, setAge] = useState('')
  const [pace, setPace] = useState('balanced')
  const [notes, setNotes] = useState('')
  const [itinerary, setItinerary] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const duration = tripLength(startDate, endDate)

  async function handleSubmit(event) {
    event.preventDefault()

    if (!duration) {
      setError('Please choose a valid departure date on or after your arrival date.')
      return
    }

    setLoading(true)
    setError(null)
    setItinerary(null)

    try {
      const res = await fetch('/api/itinerary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          origin,
          destination,
          startDate,
          endDate,
          duration,
          arrivalTime,
          departureTime,
          travelers,
          age,
          pace,
          notes,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Something went wrong')
      }

      setItinerary(data.items)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section id="travel-form">
      <h1>Let's plan your perfect day</h1>
      <p className="subtitle">Tell us a bit about your trip to get started.</p>

      <form onSubmit={handleSubmit}>
        <label htmlFor="name">What should we call you?</label>
        <input
          id="name"
          type="text"
          placeholder="First name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <label htmlFor="origin">Where are you coming from?</label>
        <input
          id="origin"
          type="text"
          placeholder="e.g. NYC"
          value={origin}
          onChange={(e) => setOrigin(e.target.value)}
          required
        />

        <label htmlFor="destination">Where are you traveling to?</label>
        <input
          id="destination"
          type="text"
          placeholder="e.g. Boston, MA"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          required
        />

        <label htmlFor="start-date">How long are you staying?</label>
        <div className="date-range-field">
          <input
            id="start-date"
            type="date"
            min={today}
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            required
          />
          <span>to</span>
          <input
            id="end-date"
            type="date"
            min={startDate || today}
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            required
          />
        </div>
        {duration !== '' && (
          <p className="derived-duration">
            {duration} {duration === 1 ? 'day' : 'days'}
          </p>
        )}

        <div className="time-fields">
          <div>
            <label htmlFor="arrival-time">What time do you arrive?</label>
            <input
              id="arrival-time"
              type="time"
              value={arrivalTime}
              onChange={(e) => setArrivalTime(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="departure-time">What time do you leave?</label>
            <input
              id="departure-time"
              type="time"
              value={departureTime}
              onChange={(e) => setDepartureTime(e.target.value)}
              required
            />
          </div>
        </div>

        <label htmlFor="travelers">How many people are coming?</label>
        <input
          id="travelers"
          type="number"
          min="1"
          placeholder="2"
          value={travelers}
          onChange={(e) => setTravelers(e.target.value)}
          required
        />

        <label htmlFor="age">How old are you?</label>
        <input
          id="age"
          type="number"
          min="0"
          placeholder="30"
          value={age}
          onChange={(e) => setAge(e.target.value)}
          required
        />

        <label htmlFor="pace">Choose a pace</label>
        <select id="pace" value={pace} onChange={(e) => setPace(e.target.value)}>
          <option value="relaxed">Relaxed — plenty of downtime</option>
          <option value="balanced">Balanced — a mix of activity and rest</option>
          <option value="packed">Packed — see and do as much as possible</option>
        </select>

        <label htmlFor="notes">Anything else?</label>
        <textarea
          id="notes"
          rows="3"
          placeholder="Dietary restrictions, must-see spots, budget, interests..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        <button type="submit" disabled={loading}>
          {loading ? 'Planning your trip…' : 'Plan my trip'}
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      {itinerary && (
        <div className="itinerary">
          <h2>
            Your {duration}-day trip to {destination}
          </h2>
          <ul>
            {itinerary.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

export default TravelForm
