'use client'

import { useState, useEffect } from 'react'

interface Staff {
  id: number
  name: string
}

interface Props {
  staffList: Staff[]
}

export default function Reports({ staffList }: Props) {
  const [reportData, setReportData] = useState<any>({})
  const [loading, setLoading] = useState(true)
  const [days, setDays] = useState(7)

  useEffect(() => {
    fetchReports()
  }, [days])

  const fetchReports = async () => {
    try {
      const response = await fetch(`/api/reports?days=${days}`)
      const data = await response.json()
      setReportData(data)
    } catch (error) {
      console.error('Error fetching reports:', error)
    } finally {
      setLoading(false)
    }
  }

  const getAttendancePercentage = (id: number) => {
    const staffData = reportData.staffAttendance?.find((s: any) => s.staffId === id)
    if (!staffData) return 0
    const total = staffData.present + staffData.absent + staffData.late + staffData.leave
    return total === 0 ? 0 : Math.round((staffData.present / total) * 100)
  }

  return (
    <div className="space-y-6">
      <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-foreground">Attendance Reports</h2>
          <select
            value={days}
            onChange={(e) => setDays(parseInt(e.target.value))}
            className="px-4 py-2 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
          >
            <option value={1}>Last 1 day</option>
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
          </select>
        </div>

        {loading ? (
          <div className="text-center py-8 text-muted-foreground">Loading reports...</div>
        ) : (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="p-4 bg-gradient-to-br from-green-100 to-green-50 border border-green-200 rounded-lg">
                <p className="text-sm text-green-700 font-medium">Total Present</p>
                <p className="text-2xl font-bold text-green-900">{reportData.totalPresent || 0}</p>
              </div>
              <div className="p-4 bg-gradient-to-br from-red-100 to-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-700 font-medium">Total Absent</p>
                <p className="text-2xl font-bold text-red-900">{reportData.totalAbsent || 0}</p>
              </div>
              <div className="p-4 bg-gradient-to-br from-yellow-100 to-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-sm text-yellow-700 font-medium">Total Late</p>
                <p className="text-2xl font-bold text-yellow-900">{reportData.totalLate || 0}</p>
              </div>
              <div className="p-4 bg-gradient-to-br from-blue-100 to-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-700 font-medium">Total Leave</p>
                <p className="text-2xl font-bold text-blue-900">{reportData.totalLeave || 0}</p>
              </div>
            </div>

            {/* Staff Attendance Breakdown */}
            <div>
              <h3 className="text-lg font-bold mb-4 text-foreground">Staff Attendance Breakdown</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-3 font-semibold">Staff Name</th>
                      <th className="text-center py-3 px-3 font-semibold text-green-700">Present</th>
                      <th className="text-center py-3 px-3 font-semibold text-red-700">Absent</th>
                      <th className="text-center py-3 px-3 font-semibold text-yellow-700">Late</th>
                      <th className="text-center py-3 px-3 font-semibold text-blue-700">Leave</th>
                      <th className="text-center py-3 px-3 font-semibold">Attendance %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {staffList.map((staff) => {
                      const staffData = reportData.staffAttendance?.find((s: any) => s.staffId === staff.id) || {
                        present: 0,
                        absent: 0,
                        late: 0,
                        leave: 0,
                      }
                      const percentage = getAttendancePercentage(staff.id)
                      return (
                        <tr key={staff.id} className="border-b border-border hover:bg-muted/50">
                          <td className="py-3 px-3 font-medium">{staff.name}</td>
                          <td className="text-center py-3 px-3 text-green-700 font-semibold">{staffData.present}</td>
                          <td className="text-center py-3 px-3 text-red-700 font-semibold">{staffData.absent}</td>
                          <td className="text-center py-3 px-3 text-yellow-700 font-semibold">{staffData.late}</td>
                          <td className="text-center py-3 px-3 text-blue-700 font-semibold">{staffData.leave}</td>
                          <td className="text-center py-3 px-3">
                            <div className="w-16 h-2 bg-border rounded-full mx-auto overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-primary to-primary/60"
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                            <p className="text-xs mt-1 font-semibold">{percentage}%</p>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
