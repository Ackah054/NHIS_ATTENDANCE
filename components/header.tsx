'use client'

export default function Header() {
  return (
    <header className="bg-primary text-primary-foreground shadow-lg">
      <div className="max-w-7xl mx-auto px-4 py-6 sm:py-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
              NHIS Attendance System
            </h1>
            <p className="text-primary-foreground/80 mt-1 text-sm sm:text-base">
              Asante Akim Central - Professional Staff Tracking
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm opacity-80">
              {new Date().toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
          </div>
        </div>
      </div>
    </header>
  )
}
