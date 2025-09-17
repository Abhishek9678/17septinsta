"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { getCurrentUser, logout } from "@/lib/api"
import { Button } from "@/components/ui/button"

export default function HomePage() {
  const router = useRouter()
  const user = getCurrentUser()

  useEffect(() => {
    if (!user) {
      router.push('/')
    }
  }, [user, router])

  const handleLogout = () => {
    logout()
    router.push('/')
  }

  if (!user) {
    return null // or a loading spinner
  }

  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-gray-200 bg-white">
        <div className="max-w-5xl mx-auto px-4 py-3 flex justify-between items-center">
          <h1 className="text-xl font-semibold">Instagram</h1>
          <div className="flex items-center space-x-4">
            <span className="text-sm">Welcome, {user.fullName || user.username}</span>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        </div>
      </header>
      
      <main className="max-w-5xl mx-auto p-4">
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-medium mb-4">Welcome to your dashboard</h2>
          <p className="text-gray-600">
            You're now logged in as {user.email}.
          </p>
        </div>
      </main>
    </div>
  )
}
