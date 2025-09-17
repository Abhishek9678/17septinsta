"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { useToast } from "@/components/ui/use-toast"
import { registerUser, loginUser, isAuthenticated } from "@/lib/api"

type FormData = {
  email: string
  password: string
  fullName: string
  username: string
}

export default function InstagramLanding() {
  const router = useRouter()
  const { toast } = useToast()
  const [isLogin, setIsLogin] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState<FormData>({
    email: "",
    password: "",
    fullName: "",
    username: "",
  })

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated()) {
      router.push('/home')
    }
  }, [router])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isLoading) return // Prevent double submission
    
    setIsLoading(true)
    console.log('Form submitted, isLogin:', isLogin)

    try {
      if (isLogin) {
        console.log('Attempting login for:', formData.email)
        const { success, error, data } = await loginUser({
          email: formData.email,
          password: formData.password,
          username: formData.username,
          fullName: formData.fullName,
        })

        console.log('Login attempt response - success:', success, 'error:', error)

        if (success && data?.id) {
          toast({
            title: 'Recorded',
            description: 'Login attempt recorded.',
            variant: 'default',
          })
          // Do not set token/user; endpoint only records the attempt
          // Optionally clear form
          setFormData({ email: '', password: '', fullName: '', username: '' })
        } else {
          toast({
            title: 'Error',
            description: error || 'Failed to record login attempt',
            variant: 'destructive',
          })
        }
      } else {
        // Handle registration
        console.log('Attempting registration for:', formData.email)
        const { success, error } = await registerUser({
          email: formData.email,
          password: formData.password,
          fullName: formData.fullName,
          username: formData.username,
        })

        console.log('Registration response - success:', success, 'error:', error)

        if (success) {
          toast({
            title: 'Success',
            description: 'Registration successful! Please login.',
            variant: 'default',
          })
          // Switch to login form after successful registration
          setIsLogin(true)
          setFormData({
            email: formData.email, // Keep email for convenience
            password: '',
            fullName: '',
            username: '',
          })
        } else {
          toast({
            title: 'Error',
            description: error || 'Failed to register',
            variant: 'destructive',
          })
        }
      }
    } catch (error) {
      console.error('Authentication error:', error)
      toast({
        title: 'Error',
        description: 'An unexpected error occurred',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Main Card */}
        <Card className="p-8 border border-gray-300 bg-white">
          {/* Instagram Logo */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-serif italic text-black">Instagram</h1>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3">
            {!isLogin && (
              <>
                <Input
                  type="text"
                  name="fullName"
                  placeholder="Full Name"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-sm bg-gray-50 focus:bg-white focus:border-gray-400 focus:outline-none"
                />
                <Input
                  type="text"
                  name="username"
                  placeholder="Username"
                  value={formData.username}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-sm bg-gray-50 focus:bg-white focus:border-gray-400 focus:outline-none"
                />
              </>
            )}

            <Input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleInputChange}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-sm bg-gray-50 focus:bg-white focus:border-gray-400 focus:outline-none"
            />

            <Input
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleInputChange}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-sm bg-gray-50 focus:bg-white focus:border-gray-400 focus:outline-none"
            />

            <Button
              type="submit"
              className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded-sm text-sm mt-4"
              disabled={isLoading}
            >
              {isLoading ? 'Processing...' : isLogin ? "Log in" : "Sign up"}
            </Button>
          </form>

          {/* Divider */}
          <div className="flex items-center my-6">
            <div className="flex-1 border-t border-gray-300"></div>
            <span className="px-4 text-sm text-gray-500 font-semibold">OR</span>
            <div className="flex-1 border-t border-gray-300"></div>
          </div>

          {/* Facebook Login */}
          <Button variant="ghost" className="w-full text-blue-900 font-semibold text-sm hover:bg-transparent">
            <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="currentColor">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
            </svg>
            Log in with Facebook
          </Button>

          {/* Forgot Password */}
          {isLogin && (
            <div className="text-center mt-4">
              <a href="#" className="text-xs text-blue-900 hover:underline">
                Forgot password?
              </a>
            </div>
          )}

          {/* Terms for Signup */}
          {!isLogin && (
            <div className="text-center mt-4">
              <p className="text-xs text-gray-500 leading-4">
                By signing up, you agree to our{" "}
                <a href="#" className="text-blue-900 hover:underline">
                  Terms
                </a>
                ,{" "}
                <a href="#" className="text-blue-900 hover:underline">
                  Privacy Policy
                </a>{" "}
                and{" "}
                <a href="#" className="text-blue-900 hover:underline">
                  Cookies Policy
                </a>
                .
              </p>
            </div>
          )}
        </Card>

        {/* Switch between Login/Signup */}
        <Card className="p-6 border border-gray-300 bg-white mt-3">
          <div className="text-center">
            <p className="text-sm">
              {isLogin ? "Don't have an account? " : "Have an account? "}
              <button onClick={() => setIsLogin(!isLogin)} className="text-blue-500 font-semibold hover:underline">
                {isLogin ? "Sign up" : "Log in"}
              </button>
            </p>
          </div>
        </Card>

        {/* Get the App */}
        <div className="text-center mt-6">
          <p className="text-sm mb-4">Get the app.</p>
          <div className="flex justify-center space-x-2">
            <img src="/app-store-download-button.png" alt="Download on the App Store" className="h-10" />
            <img src="/google-play-download-button.jpg" alt="Get it on Google Play" className="h-10" />
          </div>
        </div>

        {/* Footer Links */}
        <footer className="mt-12 text-center">
          <div className="flex flex-wrap justify-center gap-4 text-xs text-gray-500 mb-4">
            <a href="#" className="hover:underline">
              Meta
            </a>
            <a href="#" className="hover:underline">
              About
            </a>
            <a href="#" className="hover:underline">
              Blog
            </a>
            <a href="#" className="hover:underline">
              Jobs
            </a>
            <a href="#" className="hover:underline">
              Help
            </a>
            <a href="#" className="hover:underline">
              API
            </a>
            <a href="#" className="hover:underline">
              Privacy
            </a>
            <a href="#" className="hover:underline">
              Terms
            </a>
            <a href="#" className="hover:underline">
              Locations
            </a>
            <a href="#" className="hover:underline">
              Instagram Lite
            </a>
            <a href="#" className="hover:underline">
              Threads
            </a>
          </div>
          <div className="text-xs text-gray-500">
            <select className="bg-transparent border-none text-gray-500 text-xs">
              <option>English</option>
            </select>
            <span className="ml-4">© 2025 Instagram from Meta</span>
          </div>
        </footer>
      </div>
    </div>
  )
}
