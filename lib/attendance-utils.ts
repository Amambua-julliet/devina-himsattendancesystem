import type { AttendanceRecord } from "@/types/user"

export interface AttendanceSummary {
  present: number
  absent: number
  late: number
  excused: number
  total: number
}

export function getAttendanceSummary(records: AttendanceRecord[]): AttendanceSummary {
  const summary: AttendanceSummary = {
    present: 0,
    absent: 0,
    late: 0,
    excused: 0,
    total: records.length,
  }

  records.forEach(record => {
    switch (record.status) {
      case 'present':
        summary.present++
        break
      case 'absent':
        summary.absent++
        break
      case 'late':
        summary.late++
        break
      case 'excused':
        summary.excused++
        break
    }
  })

  return summary
}

export function calculateAttendancePercentage(summary: AttendanceSummary): number {
  if (summary.total === 0) return 0
  return Math.round((summary.present / summary.total) * 100)
}

export function formatAttendanceStatus(status: string): string {
  return status.charAt(0).toUpperCase() + status.slice(1)
}
