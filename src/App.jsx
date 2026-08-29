import { Route, Routes } from 'react-router-dom'
import TravelForm from './components/TravelForm'
import ItineraryPage from './pages/ItineraryPage'

function App() {
  return (
    <Routes>
      <Route path="/" element={<TravelForm />} />
      <Route path="/itinerary/:id" element={<ItineraryPage />} />
      <Route path="/itinerary" element={<ItineraryPage />} />
    </Routes>
  )
}

export default App
