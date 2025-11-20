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

    // Create table if missing
    await db.exec(`
      CREATE TABLE IF NOT EXISTS attendance (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        staffId INTEGER NOT NULL,
        status TEXT NOT NULL,
        date DATE NOT NULL,
        time TEXT NOT NULL,
        notes TEXT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (staffId) REFERENCES staff(id)
      )
    `)
  }
  return db
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const days = parseInt(searchParams.get('days') || '1')

    const db = await getDb()
    const date = new Date()
    date.setDate(date.getDate() - days)
    const fromDate = date.toISOString().split('T')[0]

    const attendance = await db.all(
      `SELECT a.id, s.name AS staffName, s.employeeId, 
              a.status, a.date, a.time, a.notes
       FROM attendance a
       JOIN staff s ON a.staffId = s.id
       WHERE a.date >= ?
       ORDER BY a.date DESC, s.name`,
      [fromDate]
    )

    return NextResponse.json(attendance)
  } catch (error) {
    console.error('Database error:', error)
    return NextResponse.json({ error: 'Failed to fetch attendance' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { staffId, status, notes } = await request.json()
    const db = await getDb()

    // Get Ghana time (UTC+0)
    const now = new Date()
    const date = now.toISOString().split('T')[0]
    const time = now.toTimeString().substring(0, 5)  // HH:MM

    const result = await db.run(
      'INSERT INTO attendance (staffId, status, date, time, notes) VALUES (?, ?, ?, ?, ?)',
      [staffId, status, date, time, notes]
    )

    return NextResponse.json({
      id: result.lastID,
      staffId,
      status,
      date,
      time,
      notes
    })
  } catch (error) {
    console.error('Database error:', error)
    return NextResponse.json({ error: 'Failed to record attendance' }, { status: 500 })
  }
}
