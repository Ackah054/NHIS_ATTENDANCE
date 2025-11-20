'use client'

import { useState } from 'react'

interface Staff {
  id: number
  name: string
  employeeId: string
}

interface Props {
  staffList: Staff[]
  onSuccess: () => void
}

export default function AttendanceForm({ staffList, onSuccess }: Props) {
  const [selectedStaff, setSelectedStaff] = useState<string>('')
  const [status, setStatus] = useState<string>('present')
  const [notes, setNotes] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedStaff) {
      setMessage({ type: 'error', text: 'Please select a staff member' })
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          staffId: parseInt(selectedStaff),
          status,
          notes,
          date: new Date().toISOString().split('T')[0],
        }),
      })

      if (response.ok) {
        setMessage({ type: 'success', text: 'Attendance recorded successfully!' })
        setSelectedStaff('')
        setNotes('')
        setStatus('present')
        onSuccess()
        setTimeout(() => setMessage(null), 3000)
      } else {
        setMessage({ type: 'error', text: 'Failed to record attendance' })
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Error recording attendance' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
      <h2 className="text-2xl font-bold mb-6 text-foreground">Record Attendance</h2>
      
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-semibold mb-2 text-foreground">
            Select Staff Member
          </label>
          <select
            value={selectedStaff}
            onChange={(e) => setSelectedStaff(e.target.value)}
            className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
          >
            <option value="">Choose staff...</option>
            {staffList.map((staff) => (
              <option key={staff.id} value={staff.id}>
                {staff.name} ({staff.employeeId})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2 text-foreground">
            Attendance Status
          </label>
          <div className="flex gap-3">
            {['present', 'absent', 'late', 'leave'].map((stat) => (
              <button
                key={stat}
                type="button"
                onClick={() => setStatus(stat)}
                className={`flex-1 py-2 rounded-lg font-semibold transition-all capitalize ${
                  status === stat
                    ? 'bg-primary text-primary-foreground shadow-md'
                    : 'bg-muted text-muted-foreground hover:bg-secondary'
                }`}
              >
                {stat === 'present' && '✓'} {stat === 'absent' && '✗'} {stat === 'late' && '⏱'} {stat === 'leave' && '📅'} {stat}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2 text-foreground">
            Notes (Optional)
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add any notes about attendance..."
            className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
            rows={3}
          />
        </div>

        {message && (
          <div className={`p-4 rounded-lg ${
            message.type === 'success' 
              ? 'bg-green-100 text-green-800 border border-green-300' 
              : 'bg-red-100 text-red-800 border border-red-300'
          }`}>
            {message.text}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-primary text-primary-foreground py-3 rounded-lg font-semibold hover:opacity-90 disabled:opacity-50 transition-all"
        >
          {loading ? 'Recording...' : 'Record Attendance'}
        </button>
      </form>
    </div>
  )
}
