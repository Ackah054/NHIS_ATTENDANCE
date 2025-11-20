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
    await db.exec(`
      CREATE TABLE IF NOT EXISTS staff (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        employeeId TEXT UNIQUE NOT NULL,
        department TEXT,
        position TEXT,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `)
  }
  return db
}

export async function GET() {
  try {
    const db = await getDb()
    const staff = await db.all('SELECT * FROM staff ORDER BY name')
    return NextResponse.json(staff)
  } catch (error) {
    console.error('Database error:', error)
    return NextResponse.json({ error: 'Failed to fetch staff' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { name, employeeId, department, position } = await request.json()
    const db = await getDb()
    
    const result = await db.run(
      'INSERT INTO staff (name, employeeId, department, position) VALUES (?, ?, ?, ?)',
      [name, employeeId, department, position]
    )
    
    return NextResponse.json({ id: result.lastID, name, employeeId, department, position })
  } catch (error: any) {
    if (error.message.includes('UNIQUE constraint failed')) {
      return NextResponse.json({ error: 'Employee ID already exists' }, { status: 400 })
    }
    return NextResponse.json({ error: 'Failed to add staff' }, { status: 500 })
  }
}
