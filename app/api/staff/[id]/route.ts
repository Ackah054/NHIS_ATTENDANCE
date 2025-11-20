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

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const database = await getDb()
    
    await database.run('DELETE FROM staff WHERE id = ?', [id])
    
    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete staff' }, { status: 500 })
  }
}
