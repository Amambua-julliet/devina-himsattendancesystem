"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"

import { loginUserWithOTP } from "@/lib/firebase-auth"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"

interface FormData {
  email: string
  password: string
}

export default function LoginForm() {
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)

  const form = useForm<FormData>({
    defaultValues: {
      email: "",
      password: "",
    },
  })

  const validateForm = (data: FormData) => {
    const errors: Record<string, string> = {}

    if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      errors.email = "Please enter a valid email address."
    }

    if (!data.password || data.password.length < 6) {
      errors.password = "Password must be at least 6 characters."
    }

    return errors
  }

  async function onSubmit(values: FormData) {
    const errors = validateForm(values)

    if (Object.keys(errors).length > 0) {
      // Set form errors
      Object.entries(errors).forEach(([field, message]) => {
        form.setError(field as keyof FormData, { message })
      })
      return
    }

    setLoading(true)
    try {
      const result = await loginUserWithOTP(values.email, values.password)
      if (result.requiresOTP) {
        // Redirect to OTP verification page
        router.push(`/verify-otp?email=${encodeURIComponent(values.email)}`)
      }
    } catch (error: any) {
      toast({
        title: "Login Failed",
        description: error.message || "An unexpected error occurred.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center gradient-bg px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        <div className="rounded-xl bg-white p-8 card-shadow">
          <div className="text-center">
            <div className="mb-6">
              <h1 className="text-4xl font-bold tracking-tight text-blue-600 mb-2">
                HIMS Attendance Management System
              </h1>
              <p className="text-lg text-gray-600">Comprehensive attendance tracking for educational institutions</p>
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 mb-2">
              Sign in to your account
            </h2>
            <p className="text-gray-600">Welcome back to the attendance system</p>
          </div>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="mt-8 space-y-6">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-gray-700">Email</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="email@example.com" 
                        {...field} 
                        className="form-input"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-gray-700">Password</FormLabel>
                    <FormControl>
                      <Input 
                        type="password" 
                        placeholder="********" 
                        {...field} 
                        className="form-input"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div>
                <Button 
                  type="submit" 
                  className="w-full h-11 btn-primary" 
                  disabled={loading}
                >
                  {loading ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Signing in...
                    </div>
                  ) : (
                    "Sign In"
                  )}
                </Button>
              </div>
            </form>
          </Form>
          
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Don&apos;t have an account?{" "}
              <Link 
                href="/signup" 
                className="font-medium text-blue-600 hover:text-blue-500 hover:underline transition-colors"
              >
                Sign Up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}