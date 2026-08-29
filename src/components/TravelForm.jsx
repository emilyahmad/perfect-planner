import { useState } from 'react'
import './TravelForm.css'

function TravelForm() {
  const [destination, setDestination] = useState('')
  const [duration, setDuration] = useState('')
  const [itinerary, setItinerary] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function handleSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setError(null)
    setItinerary(null)

    try {
      const res = await fetch('/api/itinerary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ destination, duration }),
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
        <label htmlFor="destination">What should we call you?</label>
        <input
          id="destination"
          type="text"
          placeholder="First name"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          required
        />

        <label htmlFor="destination">Where are you traveling to?</label>
        <input
          id="destination"
          type="text"
          placeholder="e.g. Lisbon, Portugal"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          required
        />

        <label htmlFor="duration">How long are you staying?</label>
        <div className="duration-field">
          <input
            id="duration"
            type="number"
            min="1"
            placeholder="3"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            required
          />
          <span>days</span>
        </div>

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
