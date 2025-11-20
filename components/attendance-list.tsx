'use client'

import { useState, useEffect } from 'react'

interface Attendance {
  id: number
  staffName: string
  employeeId: string
  status: string
  date: string
  notes: string
}

export default function AttendanceList() {
  const [attendance, setAttendance] = useState<Attendance[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<string>('')

  useEffect(() => {
    fetchAttendance()
    const interval = setInterval(fetchAttendance, 30000) // Refresh every 30 seconds
    return () => clearInterval(interval)
  }, [])

  const fetchAttendance = async () => {
    try {
      const response = await fetch('/api/attendance?days=1')
      const data = await response.json()
      setAttendance(data)
    } catch (error) {
      console.error('Error fetching attendance:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'present':
        return 'bg-green-100 text-green-800 border-green-300'
      case 'absent':
        return 'bg-red-100 text-red-800 border-red-300'
      case 'late':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300'
      case 'leave':
        return 'bg-blue-100 text-blue-800 border-blue-300'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'present':
        return '✓'
      case 'absent':
        return '✗'
      case 'late':
        return '⏱'
      case 'leave':
        return '📅'
      default:
        return '-'
    }
  }

  const filteredAttendance = attendance.filter((item) =>
    item.staffName.toLowerCase().includes(filter.toLowerCase()) ||
    item.employeeId.includes(filter)
  )

  return (
    <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
      <h2 className="text-2xl font-bold mb-6 text-foreground">Today's Attendance</h2>

      <div className="mb-4">
        <input
          type="text"
          placeholder="Search by name or employee ID..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
        />
      </div>

      {loading ? (
        <div className="text-center py-8 text-muted-foreground">Loading...</div>
      ) : filteredAttendance.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          No attendance records for today
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-3 font-semibold text-sm text-foreground">Staff Name</th>
                <th className="text-left py-3 px-3 font-semibold text-sm text-foreground">ID</th>
                <th className="text-left py-3 px-3 font-semibold text-sm text-foreground">Status</th>
                <th className="text-left py-3 px-3 font-semibold text-sm text-foreground">Time</th>
              </tr>
            </thead>
            <tbody>
              {filteredAttendance.map((item) => (
                <tr key={item.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                  <td className="py-3 px-3 font-medium text-foreground">{item.staffName}</td>
                  <td className="py-3 px-3 text-sm text-muted-foreground">{item.employeeId}</td>
                  <td className="py-3 px-3">
                    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(item.status)}`}>
                      {getStatusIcon(item.status)} {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-sm text-muted-foreground">
                    {new Date(item.date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-6 pt-4 border-t border-border text-sm text-muted-foreground">
        <p>Total records: <span className="font-semibold text-foreground">{filteredAttendance.length}</span></p>
      </div>
    </div>
  )
}
