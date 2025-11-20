import sqlite3 from 'sqlite3'
import { open } from 'sqlite'

async function migrate() {
  try {
    const db = await open({
      filename: './attendance.db',
      driver: sqlite3.Database,
    })

    // Check if time column exists
    const columns = await db.all(
      `PRAGMA table_info(attendance)`
    )
    
    const hasTimeColumn = columns.some((col: any) => col.name === 'a.time')
    
    if (!hasTimeColumn) {
      console.log('Adding time column to attendance table...')
      await db.exec('ALTER TABLE attendance ADD COLUMN time TEXT DEFAULT "1:00"')
      console.log('Migration successful! Time column added.')
    } else {
      console.log('Time column already exists.')
    }
    
    await db.close()
  } catch (error) {
    console.error('Migration error:', error)
    process.exit(1)
  }
}

migrate()
