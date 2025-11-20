'use client'

import { useState } from 'react'

interface Staff {
  id: number
  name: string
  employeeId: string
  department: string
  position: string
}

interface Props {
  staffList: Staff[]
  onUpdate: () => void
}

export default function StaffManagement({ staffList, onUpdate }: Props) {
  const [name, setName] = useState('')
  const [employeeId, setEmployeeId] = useState('')
  const [department, setDepartment] = useState('')
  const [position, setPosition] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !employeeId) {
      setMessage({ type: 'error', text: 'Name and Employee ID are required' })
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/staff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, employeeId, department, position }),
      })

      if (response.ok) {
        setMessage({ type: 'success', text: 'Staff member added successfully!' })
        setName('')
        setEmployeeId('')
        setDepartment('')
        setPosition('')
        onUpdate()
        setTimeout(() => setMessage(null), 3000)
      } else {
        setMessage({ type: 'error', text: 'Failed to add staff member' })
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Error adding staff member' })
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this staff member?')) return

    try {
      const response = await fetch(`/api/staff/${id}`, { method: 'DELETE' })
      if (response.ok) {
        setMessage({ type: 'success', text: 'Staff member deleted successfully!' })
        onUpdate()
        setTimeout(() => setMessage(null), 3000)
      } else {
        setMessage({ type: 'error', text: 'Failed to delete staff member' })
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Error deleting staff member' })
    }
  }

  return (
    <div className="grid md:grid-cols-2 gap-8">
      {/* Add Staff Form */}
      <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
        <h2 className="text-2xl font-bold mb-6 text-foreground">Add New Staff</h2>
        
        <form onSubmit={handleAddStaff} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-2 text-foreground">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder="John Doe"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2 text-foreground">Employee ID</label>
            <input
              type="text"
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder="EMP-001"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2 text-foreground">Department</label>
            <input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder="e.g., Nursing"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2 text-foreground">Position</label>
            <input
              type="text"
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder="e.g., Nurse"
            />
          </div>

          {message && (
            <div className={`p-3 rounded-lg text-sm ${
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
            className="w-full bg-primary text-primary-foreground py-2 rounded-lg font-semibold hover:opacity-90 disabled:opacity-50"
          >
            {loading ? 'Adding...' : 'Add Staff Member'}
          </button>
        </form>
      </div>

      {/* Staff List */}
      <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
        <h2 className="text-2xl font-bold mb-6 text-foreground">Staff Members ({staffList.length})</h2>
        
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {staffList.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No staff members added yet</p>
          ) : (
            staffList.map((staff) => (
              <div key={staff.id} className="flex items-center justify-between p-3 bg-muted rounded-lg hover:bg-muted/80 transition-colors">
                <div className="flex-1">
                  <p className="font-semibold text-foreground">{staff.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {staff.employeeId} • {staff.department}
                  </p>
                </div>
                <button
                  onClick={() => handleDelete(staff.id)}
                  className="ml-2 px-3 py-1 bg-destructive text-destructive-foreground rounded text-xs font-semibold hover:opacity-90"
                >
                  Remove
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
