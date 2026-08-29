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
              'You are a travel planner. First write a short 1-2 sentence summary of the ' +
              'trip as plain prose (no bullets, no heading) — mention things like the ' +
              'destination, dates/season, and number of travelers. ' +
              'Then, for each day, output a line reading exactly "Day N" (e.g. "Day 1"), ' +
              'followed by that day\'s activities as bullet lines each starting with "- ". ' +
              'No other headings, no extra commentary.',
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

    const days = []
    const summaryLines = []
    let current = null

    for (const rawLine of text.split('\n')) {
      const line = rawLine.trim()
      if (!line) continue

      const dayMatch = line.match(/^day\s*(\d+)\b/i)
      if (dayMatch) {
        current = { day: `Day ${dayMatch[1]}`, activities: [] }
        days.push(current)
        continue
      }

      if (line.startsWith('-')) {
        const activity = line.replace(/^-+\s*/, '')
        if (!current) {
          current = { day: 'Day 1', activities: [] }
          days.push(current)
        }
        current.activities.push(activity)
        continue
      }

      // Plain prose appearing before the first "Day N" line is the intro summary.
      if (!current) {
        summaryLines.push(line)
      }
    }

    const summary = summaryLines.join(' ')

    // Fallback: model didn't follow the format, just show the raw text as one block.
    if (days.length === 0 && text.trim()) {
      days.push({ day: null, activities: [text.trim()] })
    }

    response.status(200).json({ summary, days })
  } catch (error) {
    response.status(500).json({ error: error.message })
  }
}
