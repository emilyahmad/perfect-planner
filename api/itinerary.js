// Vercel serverless function — runs server-side only.
// The OpenAI API key never reaches the browser.
export default async function handler(request, response) {
  if (request.method !== 'POST') {
    response.status(405).json({ error: 'Method not allowed' })
    return
  }

  const {
    name,
    origin,
    destination,
    duration,
    arrivalTime,
    departureTime,
    travelers,
    age,
    pace,
    notes,
  } = request.body || {}

  if (!destination || !duration) {
    response.status(400).json({ error: 'destination and duration are required' })
    return
  }

  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) {
    response.status(500).json({ error: 'Server is missing OPENAI_API_KEY' })
    return
  }

  try {
    const openaiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        temperature: 0.7,
        messages: [
          {
            role: 'system',
            content:
              'You are a travel planner. Respond only with a bulleted itinerary, one item per line, each line starting with "- ". No headings, no intro, no extra commentary.',
          },
          {
            role: 'user',
            content: [
              `Plan a ${duration}-day trip to ${destination}${origin ? ` traveling from ${origin}` : ''}.`,
              arrivalTime ? `They arrive on day 1 at ${arrivalTime}.` : null,
              departureTime ? `They depart on the last day at ${departureTime}.` : null,
              travelers ? `Group size: ${travelers} people.` : null,
              age ? `Traveler age: ${age}.` : null,
              pace ? `Preferred pace: ${pace}.` : null,
              notes ? `Additional notes: ${notes}` : null,
              name ? `Address the itinerary to ${name}.` : null,
            ]
              .filter(Boolean)
              .join(' '),
          },
        ],
      }),
    })

    if (!openaiResponse.ok) {
      const errorText = await openaiResponse.text()
      response.status(openaiResponse.status).json({ error: `OpenAI error: ${errorText}` })
      return
    }

    const data = await openaiResponse.json()
    const text = data.choices?.[0]?.message?.content ?? ''

    const items = text
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.startsWith('-'))
      .map((line) => line.replace(/^-+\s*/, ''))

    response.status(200).json({ items: items.length ? items : [text] })
  } catch (error) {
    response.status(500).json({ error: error.message })
  }
}
