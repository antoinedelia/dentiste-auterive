/**
 * Opening hours (app.config.ts) converted for schema.org structured data
 * and for the footer summary.
 */

interface DayHours {
  day: string
  morning: string
  afternoon: string
}

// French day names used in app.config.ts -> schema.org days
const schemaOrgDays: Record<string, string> = {
  Lundi: 'Monday',
  Mardi: 'Tuesday',
  Mercredi: 'Wednesday',
  Jeudi: 'Thursday',
  Vendredi: 'Friday',
  Samedi: 'Saturday',
  Dimanche: 'Sunday',
}

// "9h" -> "09:00", "18h30" -> "18:30"
function toTime(text: string) {
  const [h, m] = text.trim().split('h')
  return `${h!.padStart(2, '0')}:${(m || '00').padStart(2, '0')}`
}

// "9h-12h" -> ["09:00", "12:00"], "Fermé" or "" -> null
function toRange(text: string): [string, string] | null {
  const [start, end] = text.split('-')
  if (!start || !end) return null
  return [toTime(start), toTime(end)]
}

/** schema.org openingHoursSpecification: one entry per time range, listing every day that has it */
export function openingHoursSchemaOrg(days: DayHours[]) {
  const ranges = new Map<string, string[]>()
  for (const day of days) {
    for (const text of [day.morning, day.afternoon]) {
      const range = toRange(text)
      if (!range) continue
      const key = range.join('-')
      ranges.set(key, [...(ranges.get(key) || []), schemaOrgDays[day.day]!])
    }
  }
  return [...ranges].map(([key, dayOfWeek]) => {
    const [opens, closes] = key.split('-')
    return { '@type': 'OpeningHoursSpecification', dayOfWeek, opens, closes }
  })
}

/** Readable summary: consecutive days with the same hours are grouped ("Lundi – Vendredi") */
export function openingHoursSummary(days: DayHours[]) {
  const groups: { first: string, last: string, lastIndex: number, hours: string }[] = []
  days.forEach((day, index) => {
    const hours = [day.morning, day.afternoon].filter(text => toRange(text)).join(', ')
    if (!hours) return
    const previous = groups.at(-1)
    if (previous && previous.hours === hours && previous.lastIndex === index - 1) {
      previous.last = day.day
      previous.lastIndex = index
    }
    else {
      groups.push({ first: day.day, last: day.day, lastIndex: index, hours })
    }
  })
  return groups.map(group => ({
    days: group.first === group.last ? group.first : `${group.first} – ${group.last}`,
    hours: group.hours,
  }))
}
