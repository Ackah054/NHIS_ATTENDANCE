'use client'

import { useState, useEffect } from 'react'
import AttendanceForm from '@/components/attendance-form'
import AttendanceList from '@/components/attendance-list'
import StaffManagement from '@/components/staff-management'
import Reports from '@/components/reports'
import Header from '@/components/header'

type TabType = 'attendance' | 'staff' | 'reports'

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabType>('attendance')
  const [staffList, setStaffList] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStaff()
  }, [])

  const fetchStaff = async () => {
    try {
      const response = await fetch('/api/staff')
      const data = await response.json()
      setStaffList(data)
    } catch (error) {
      console.error('Error fetching staff:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-background to-muted">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Tab Navigation */}
        <div className="flex gap-4 mb-8 flex-wrap">
          <button
            onClick={() => setActiveTab('attendance')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              activeTab === 'attendance'
                ? 'bg-primary text-primary-foreground shadow-lg'
                : 'bg-card text-foreground border border-border hover:border-primary'
            }`}
          >
            📋 Record Attendance
          </button>
          <button
            onClick={() => setActiveTab('staff')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              activeTab === 'staff'
                ? 'bg-primary text-primary-foreground shadow-lg'
                : 'bg-card text-foreground border border-border hover:border-primary'
            }`}
          >
            👥 Manage Staff
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              activeTab === 'reports'
                ? 'bg-primary text-primary-foreground shadow-lg'
                : 'bg-card text-foreground border border-border hover:border-primary'
            }`}
          >
            📊 Reports
          </button>
        </div>

        {/* Tab Content */}
        <div className="animate-in fade-in-50 duration-300">
          {activeTab === 'attendance' && (
            <div className="grid md:grid-cols-2 gap-8">
              <AttendanceForm staffList={staffList} onSuccess={fetchStaff} />
              <AttendanceList />
            </div>
          )}
          
          {activeTab === 'staff' && (
            <StaffManagement staffList={staffList} onUpdate={fetchStaff} />
          )}
          
          {activeTab === 'reports' && (
            <Reports staffList={staffList} />
          )}
        </div>
      </div>
    </main>
  )
}
