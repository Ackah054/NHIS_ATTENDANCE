import { NextRequest, NextResponse } from 'next/server'
import sqlite3 from 'sqlite3'
import { open } from 'sqlite'

let db: any

async function getDb() {
  if (!db) {
    db = await open({
      filename: './attendance.db',
      driver: sqlite3.Database,
    })
  }
  return db
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const days = parseInt(searchParams.get('days') || '7')
    
    const db = await getDb()
    const date = new Date()
    date.setDate(date.getDate() - days)
    const fromDate = date.toISOString().split('T')[0]
    
    // Get summary totals
    const summary = await db.get(
      `SELECT 
        SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) as totalPresent,
        SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END) as totalAbsent,
        SUM(CASE WHEN status = 'late' THEN 1 ELSE 0 END) as totalLate,
        SUM(CASE WHEN status = 'leave' THEN 1 ELSE 0 END) as totalLeave
       FROM attendance WHERE date >= ?`,
      [fromDate]
    )
    
    // Get per-staff breakdown
    const staffAttendance = await db.all(
      `SELECT 
        s.id as staffId,
        s.name,
        SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) as present,
        SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) as absent,
        SUM(CASE WHEN a.status = 'late' THEN 1 ELSE 0 END) as late,
        SUM(CASE WHEN a.status = 'leave' THEN 1 ELSE 0 END) as leave
       FROM staff s
       LEFT JOIN attendance a ON s.id = a.staffId AND a.date >= ?
       GROUP BY s.id, s.name
       ORDER BY s.name`,
      [fromDate]
    )
    
    return NextResponse.json({
      totalPresent: summary?.totalPresent || 0,
      totalAbsent: summary?.totalAbsent || 0,
      totalLate: summary?.totalLate || 0,
      totalLeave: summary?.totalLeave || 0,
      staffAttendance,
    })
  } catch (error) {
    console.error('Database error:', error)
    return NextResponse.json({ error: 'Failed to fetch reports' }, { status: 500 })
  }
}
