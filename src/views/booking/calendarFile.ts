type CalendarEvent = { id: string; title: string; place: string; startsAt: string; minutes: number };

const stamp = (date: Date) => date.toISOString().replace(/[-:]|\.\d{3}/g, '');
const escape = (text: string) => text.replace(/([,;\\])/g, '\\$1');

/** The appointment as a file any calendar opens, with a reminder two hours before. */
export function downloadCalendarFile({ id, title, place, startsAt, minutes }: CalendarEvent): void {
  const start = new Date(startsAt);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Pearl Dental//Booking//EN',
    'BEGIN:VEVENT',
    `UID:${id}`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(new Date(start.getTime() + minutes * 60_000))}`,
    `SUMMARY:${escape(title)}`,
    `LOCATION:${escape(place)}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT2H',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escape(title)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  const url = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' }));
  const link = Object.assign(document.createElement('a'), { href: url, download: 'pearl-dental.ics' });
  link.click();
  URL.revokeObjectURL(url);
}
