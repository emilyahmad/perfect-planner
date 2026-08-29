import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { addTrip, loadTrips } from '../lib/tripStorage'
import planTripButtonImg from '../assets/images/planTripButton.png'
import waveImg from '../assets/images/Wave.png'
import turtleImg from '../assets/images/Sides/turtle.png'
import crabImg from '../assets/images/Sides/crab.png'
import leafImg from '../assets/images/Sides/leaf.png'
import mangoImg from '../assets/images/Sides/mango.png'
import sunImg from '../assets/images/Sides/sun.png'
import flowerImg from '../assets/images/Sides/flower.png'
import stampImg from '../assets/images/Sides/stamp.png'
import blueberriesImg from '../assets/images/Sides/blueberries.png'
// import conchImg from '../assets/images/Sides/conch.png'
import greenCoralImg from '../assets/images/Sides/greenCoral.png'
import jellyfishImg from '../assets/images/Sides/jellyfish.png'
import pinkCoralImg from '../assets/images/Sides/pinkCoral.png'
import './TravelForm.css'

const today = new Date().toISOString().slice(0, 10)
const MAX_NOTES_LENGTH = 500

// Decorative icons scattered along the edges of the form. Positioned to
// bleed slightly off-canvas so they stay visible even at iPhone widths,
// where there's no real gutter beside the form itself.
const SIDE_DECOR = [
  { img: turtleImg, className: 'decor-turtle' },
  { img: sunImg, className: 'decor-sun' },
  { img: crabImg, className: 'decor-crab' },
  { img: flowerImg, className: 'decor-flower' },
  { img: leafImg, className: 'decor-leaf' },
  { img: stampImg, className: 'decor-stamp' },
  { img: mangoImg, className: 'decor-mango' },
  { img: blueberriesImg, className: 'decor-blueberries' },
  // { img: conchImg, className: 'decor-conch' },
  { img: greenCoralImg, className: 'decor-green-coral' },
  { img: jellyfishImg, className: 'decor-jellyfish' },
  { img: pinkCoralImg, className: 'decor-pink-coral' },
]


// Dev/design convenience: lets you preview the itinerary page's layout
// without filling out the form or spending an OpenAI call every time.
const SAMPLE_PREVIEW = {
  tripDetails: {
    name: 'Sam',
    origin: 'NYC',
    destination: 'Lisbon, Portugal',
    startDate: today,
    endDate: today,
    duration: 3,
    arrivalTime: '15:00',
    departureTime: '11:00',
    travelers: '2',
    age: '29',
    pace: 'balanced',
    notes: 'Loves seafood, would rather walk than take taxis.',
  },
  summary:
    "A relaxed 3-day spring getaway to Lisbon for Sam and one travel companion, soaking up " +
    'the old town, coastal views, and plenty of fresh seafood along the way.',
  days: [
    {
      day: 'Day 1',
      activities: [
        'Check in and drop off bags near Alfama',
        'Wander the Alfama district and catch sunset at Miradouro das Portas do Sol',
        'Dinner of grilled sardines at a family-run tasca',
      ],
    },
    {
      day: 'Day 2',
      activities: [
        'Pastel de nata and coffee at Manteigaria',
        'Tram 28 ride through the old town',
        'Afternoon at Jerónimos Monastery and Belém Tower',
        'Sunset drinks at a rooftop bar in Bairro Alto',
      ],
    },
    {
      day: 'Day 3',
      activities: [
        'Day trip to Sintra to see Pena Palace',
        'Explore the Quinta da Regaleira gardens',
        'Farewell dinner back in Lisbon',
      ],
    },
  ],
}

function tripLength(startDate, endDate) {
  if (!startDate || !endDate) return ''
  const start = new Date(startDate).getTime()
  const end = new Date(endDate).getTime()
  if (Number.isNaN(start) || Number.isNaN(end) || end < start) return ''
  return Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1
}

function validate({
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
  notes,
}) {
  const errors = {}

  if (!name.trim()) errors.name = 'Please tell us what to call you.'
  if (!origin.trim()) errors.origin = "Please tell us where you're coming from."
  if (!destination.trim()) errors.destination = "Please tell us where you're traveling to."

  if (!startDate) {
    errors.startDate = 'Please choose an arrival date.'
  } else if (startDate < today) {
    errors.startDate = "Arrival date can't be in the past."
  }

  if (!endDate) {
    errors.endDate = 'Please choose a departure date.'
  } else if (startDate && endDate < startDate) {
    errors.endDate = 'Departure date must be on or after your arrival date.'
  }

  if (!arrivalTime) {
    errors.arrivalTime = 'Please choose an arrival time.'
  }

  if (!departureTime) {
    errors.departureTime = 'Please choose a departure time.'
  } else if (arrivalTime && duration === 1 && departureTime <= arrivalTime) {
    errors.departureTime = 'On a single-day trip, departure must be after arrival.'
  }

  if (!travelers) {
    errors.travelers = 'Please enter how many people are coming.'
  } else if (!Number.isInteger(Number(travelers)) || Number(travelers) < 1) {
    errors.travelers = 'Enter a whole number of at least 1.'
  }

  if (!age) {
    errors.age = 'Please enter a valid age.'
  } else if (!Number.isInteger(Number(age)) || Number(age) < 3 || Number(age) > 120) {
    errors.age = 'Enter a valid age.'
  }

  if (notes.length > MAX_NOTES_LENGTH) {
    errors.notes = `Keep this under ${MAX_NOTES_LENGTH} characters (currently ${notes.length}).`
  }

  return errors
}

function FieldError({ id, message }) {
  if (!message) return null
  return (
    <span id={id} className="field-error">
      {message}
    </span>
  )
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
  const [fieldErrors, setFieldErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [trips, setTrips] = useState(() => loadTrips())
  const navigate = useNavigate()

  const duration = tripLength(startDate, endDate)

  function clearFieldError(field) {
    setFieldErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev))
  }

  function onChangeField(setter, field) {
    return (e) => {
      setter(e.target.value)
      clearFieldError(field)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const tripDetails = {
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
    }

    const errors = validate(tripDetails)
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) {
      setError(null)
      return
    }

    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/itinerary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(tripDetails),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Something went wrong')
      }

      const trip = addTrip(tripDetails, data.summary, data.days)
      setTrips((prev) => [trip, ...prev])
      navigate(`/itinerary/${trip.id}`, {
        state: { tripDetails, summary: data.summary, days: data.days },
      })
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  return (
    <section id="travel-form">
      {SIDE_DECOR.map(({ img, className }) => (
        <img key={className} src={img} alt="" aria-hidden="true" className={`side-decor ${className}`} />
      ))}

      <div className="wave-wrap">
        <img src={waveImg} alt="" />
      </div>

      <h1>Your Perfect Day</h1>
      <p className="subtitle">Enter your travel details to get started</p>

      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="name">What should we call you?</label>
        <input
          id="name"
          type="text"
          placeholder="First name"
          value={name}
          onChange={onChangeField(setName, 'name')}
          aria-invalid={Boolean(fieldErrors.name)}
          aria-describedby={fieldErrors.name ? 'name-error' : undefined}
          className={fieldErrors.name ? 'has-error' : undefined}
        />
        <FieldError id="name-error" message={fieldErrors.name} />

        <label htmlFor="origin">Where are you coming from?</label>
        <input
          id="origin"
          type="text"
          placeholder="e.g. NYC"
          value={origin}
          onChange={onChangeField(setOrigin, 'origin')}
          aria-invalid={Boolean(fieldErrors.origin)}
          aria-describedby={fieldErrors.origin ? 'origin-error' : undefined}
          className={fieldErrors.origin ? 'has-error' : undefined}
        />
        <FieldError id="origin-error" message={fieldErrors.origin} />

        <label htmlFor="destination">Where are you traveling to?</label>
        <input
          id="destination"
          type="text"
          placeholder="Separate multiple cities with a comma"
          value={destination}
          onChange={onChangeField(setDestination, 'destination')}
          aria-invalid={Boolean(fieldErrors.destination)}
          aria-describedby={fieldErrors.destination ? 'destination-error' : undefined}
          className={fieldErrors.destination ? 'has-error' : undefined}
        />

        <FieldError id="destination-error" message={fieldErrors.destination} />

        <label htmlFor="start-date">How long are you staying?</label>
        <div className="date-range-field">
          <input
            id="start-date"
            type="date"
            min={today}
            value={startDate}
            onChange={onChangeField(setStartDate, 'startDate')}
            aria-invalid={Boolean(fieldErrors.startDate)}
            aria-describedby={fieldErrors.startDate ? 'start-date-error' : undefined}
            className={fieldErrors.startDate ? 'has-error' : undefined}
          />
          <span>to</span>
          <input
            id="end-date"
            type="date"
            min={startDate || today}
            value={endDate}
            onChange={onChangeField(setEndDate, 'endDate')}
            aria-invalid={Boolean(fieldErrors.endDate)}
            aria-describedby={fieldErrors.endDate ? 'end-date-error' : undefined}
            className={fieldErrors.endDate ? 'has-error' : undefined}
          />
        </div>
        <FieldError id="start-date-error" message={fieldErrors.startDate} />
        <FieldError id="end-date-error" message={fieldErrors.endDate} />
        {duration !== '' && !fieldErrors.startDate && !fieldErrors.endDate && (
          <p className="derived-duration">
            {duration} {duration === 1 ? 'day' : 'days'}
          </p>
        )}

        <div className="time-fields">
          <div>
            <label htmlFor="arrival-time">Arrival time</label>
            <input
              id="arrival-time"
              type="time"
              value={arrivalTime}
              onChange={onChangeField(setArrivalTime, 'arrivalTime')}
              aria-invalid={Boolean(fieldErrors.arrivalTime)}
              aria-describedby={fieldErrors.arrivalTime ? 'arrival-time-error' : undefined}
              className={fieldErrors.arrivalTime ? 'has-error' : undefined}
            />
            <FieldError id="arrival-time-error" message={fieldErrors.arrivalTime} />
          </div>
          <div>
            <label htmlFor="departure-time">Departure time</label>
            <input
              id="departure-time"
              type="time"
              value={departureTime}
              onChange={onChangeField(setDepartureTime, 'departureTime')}
              aria-invalid={Boolean(fieldErrors.departureTime)}
              aria-describedby={fieldErrors.departureTime ? 'departure-time-error' : undefined}
              className={fieldErrors.departureTime ? 'has-error' : undefined}
            />
            <FieldError id="departure-time-error" message={fieldErrors.departureTime} />
          </div>
        </div>

        <label htmlFor="travelers">How many people are coming?</label>
        <input
          id="travelers"
          type="number"
          min="1"
          placeholder="2"
          value={travelers}
          onChange={onChangeField(setTravelers, 'travelers')}
          aria-invalid={Boolean(fieldErrors.travelers)}
          aria-describedby={fieldErrors.travelers ? 'travelers-error' : undefined}
          className={fieldErrors.travelers ? 'has-error' : undefined}
        />
        <FieldError id="travelers-error" message={fieldErrors.travelers} />

        <label htmlFor="age">How old are you?</label>
        <input
          id="age"
          type="number"
          min="0"
          placeholder="18"
          value={age}
          onChange={onChangeField(setAge, 'age')}
          aria-invalid={Boolean(fieldErrors.age)}
          aria-describedby={fieldErrors.age ? 'age-error' : undefined}
          className={fieldErrors.age ? 'has-error' : undefined}
        />
        <FieldError id="age-error" message={fieldErrors.age} />

        <label htmlFor="pace">Select a pace</label>
        <select id="pace" value={pace} onChange={(e) => setPace(e.target.value)}>
          <option value="relaxed">Relaxed</option>
          <option value="balanced">Balanced</option>
          <option value="packed">Packed</option>
        </select>

        <label htmlFor="notes">Additional information</label>
        <textarea
          id="notes"
          rows="3"
          placeholder="Budget range, dietary restrictions, interests"
          value={notes}
          onChange={onChangeField(setNotes, 'notes')}
          aria-invalid={Boolean(fieldErrors.notes)}
          aria-describedby={fieldErrors.notes ? 'notes-error' : undefined}
          className={fieldErrors.notes ? 'has-error' : undefined}
        />
        <FieldError id="notes-error" message={fieldErrors.notes} />

        <button
          type="submit"
          className="plan-trip-button"
          disabled={loading}
          aria-label={loading ? 'Planning your trip…' : 'Plan my trip'}
        >
          <img src={planTripButtonImg} alt="Plan my trip" />
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      <Link
        className="preview-link"
        to="/itinerary/preview"
        state={SAMPLE_PREVIEW}
      >
        Preview sample itinerary layout →
      </Link>

      {trips.length > 0 && (
        <div className="trip-history">
          <h2>Your trips</h2>
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Destination</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {trips.map((trip) => (
                <tr key={trip.id}>
                  <td>{trip.tripDetails.name}</td>
                  <td>{trip.tripDetails.destination}</td>
                  <td>
                    <Link to={`/itinerary/${trip.id}`}>View itinerary →</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

export default TravelForm
