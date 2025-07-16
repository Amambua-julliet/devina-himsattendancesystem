import type { Timestamp } from "firebase/firestore"

export function formatTimestampToDate(timestamp: Timestamp): Date {
  return timestamp.toDate()
}

export function formatDateToYYYYMMDD(date: Date): string {
  const year = date.getFullYear()
  const month = (date.getMonth() + 1).toString().padStart(2, "0")
  const day = date.getDate().toString().padStart(2, "0")
  return `${year}-${month}-${day}`
}

export function calculateAttendancePercentage(attendedClasses: number, totalClasses: number): number {
  if (totalClasses === 0) {
    return 0
  }
  return (attendedClasses / totalClasses) * 100
}

export function getDayOfWeek(date: Date): string {
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
  return days[date.getDay()]
}

export function isToday(date: Date): boolean {
  const today = new Date()
  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  )
}
