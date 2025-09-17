"use client"

import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { isAuthenticated } from "@/lib/api"

export default function AuthRoute({ children }: { children: React.ReactNode }) {
  const router = useRouter()

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/')
    }
  }, [router])

  if (!isAuthenticated()) {
    return null // or a loading spinner
  }

  return <>{children}</>
}
