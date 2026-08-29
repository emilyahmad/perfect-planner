import { Link, useLocation, useParams } from 'react-router-dom'
import { getTripById } from '../lib/tripStorage'
import returnTripButtonImg from '../assets/images/returnTripButton.png'
import waveUnderlineImg from '../assets/images/waveUnderline.png'
import './ItineraryPage.css'

function formatDate(dateStr) {
  if (!dateStr) return ''
  return new Date(`${dateStr}T00:00:00`).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function formatTime(timeStr) {
  if (!timeStr) return ''
  const [hours, minutes] = timeStr.split(':').map(Number)
  const period = hours >= 12 ? 'PM' : 'AM'
  const hour12 = ((hours + 11) % 12) + 1
  return `${hour12}:${String(minutes).padStart(2, '0')} ${period}`
}

const PACE_LABELS = {
  relaxed: 'Relaxed — plenty of downtime',
  balanced: 'Balanced — a mix of activity and rest',
  packed: 'Packed — see and do as much as possible',
}

function ItineraryPage() {
  const location = useLocation()
  const { id } = useParams()

  const result = location.state || (id ? getTripById(id) : null)

  if (!result) {
    return (
      <section id="itinerary-page">
        <h1>No itinerary yet</h1>
        <p className="subtitle">Fill out the form to plan a trip first.</p>
        <Link className="back-link" to="/">
          ← Back to trip form
        </Link>
      </section>
    )
  }

  const { tripDetails, summary, days } = result

  return (
    <section id="itinerary-page">
      <h1>
        {tripDetails.name ? `${tripDetails.name}'s` : 'Your'} {tripDetails.duration}-day trip
        <br />
        to {tripDetails.destination}
      </h1>
      <p className="subtitle">
        {formatDate(tripDetails.startDate)} – {formatDate(tripDetails.endDate)}
      </p>

      {summary && <p className="trip-summary">{summary}</p>}

      <div className="days">
        {days.map((d, i) => (
          <div className="day-card" key={i}>
            {d.day && <h2>{d.day}</h2>}
            <ul>
              {d.activities.map((activity, j) => (
                <li key={j}>{activity}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <img className="wave-divider" src={waveUnderlineImg} alt="" aria-hidden="true" />

      <div className="trip-details">
        <h2>Your trip details</h2>
        <dl>
          <dt>Name</dt>
          <dd>{tripDetails.name}</dd>

          <dt>Coming from</dt>
          <dd>{tripDetails.origin}</dd>

          <dt>Traveling to</dt>
          <dd>{tripDetails.destination}</dd>

          <dt>Dates</dt>
          <dd>
            {formatDate(tripDetails.startDate)} – {formatDate(tripDetails.endDate)} (
            {tripDetails.duration} {tripDetails.duration === 1 ? 'day' : 'days'})
          </dd>

          <dt>Arrival time</dt>
          <dd>{formatTime(tripDetails.arrivalTime)}</dd>

          <dt>Departure time</dt>
          <dd>{formatTime(tripDetails.departureTime)}</dd>

          <dt>Travelers</dt>
          <dd>{tripDetails.travelers}</dd>

          <dt>Age</dt>
          <dd>{tripDetails.age}</dd>

          <dt>Pace</dt>
          <dd>{PACE_LABELS[tripDetails.pace] || tripDetails.pace}</dd>

          {tripDetails.notes && (
            <>
              <dt>Anything else</dt>
              <dd>{tripDetails.notes}</dd>
            </>
          )}
        </dl>
      </div>

      <Link className="plan-trip-button" to="/">
        <img src={returnTripButtonImg} alt="Plan another trip" />
      </Link>
    </section>
  )
}

export default ItineraryPage
