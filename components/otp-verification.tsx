"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import { Mail, ArrowLeft, RefreshCw } from "lucide-react"
import Link from "next/link"

interface OTPVerificationProps {
  email: string
  onVerify: (otp: string) => Promise<void>
  onResend: () => Promise<void>
  onBack: () => void
}

export default function OTPVerification({ email, onVerify, onResend, onBack }: OTPVerificationProps) {
  const [otp, setOtp] = useState("")
  const [loading, setLoading] = useState(false)
  const [resendLoading, setResendLoading] = useState(false)
  const [countdown, setCountdown] = useState(60)
  const [canResend, setCanResend] = useState(false)
  const { toast } = useToast()
  const router = useRouter()
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000)
      return () => clearTimeout(timer)
    } else {
      setCanResend(true)
    }
  }, [countdown])

  const handleOtpChange = (value: string, index: number) => {
    if (value.length > 1) return // Only allow single digit

    const newOtp = otp.split('')
    newOtp[index] = value
    setOtp(newOtp.join(''))

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (otp.length !== 6) {
      toast({
        title: "Invalid OTP",
        description: "Please enter a complete 6-digit code.",
        variant: "destructive",
      })
      return
    }

    setLoading(true)
    try {
      await onVerify(otp)
    } catch (error: any) {
      toast({
        title: "Verification Failed",
        description: error.message || "Invalid OTP code. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    setResendLoading(true)
    try {
      await onResend()
      setCountdown(60)
      setCanResend(false)
      toast({
        title: "OTP Resent",
        description: "A new verification code has been sent to your email.",
      })
    } catch (error: any) {
      toast({
        title: "Resend Failed",
        description: error.message || "Failed to resend OTP. Please try again.",
        variant: "destructive",
      })
    } finally {
      setResendLoading(false)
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

            <div className="mb-8">
              <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                <Mail className="w-8 h-8 text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-gray-900 mb-2">
                Verify Your Email
              </h2>
              <p className="text-gray-600 mb-4">
                We've sent a 6-digit verification code to
              </p>
              <p className="font-medium text-blue-600">{email}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-4 text-center">
                Enter verification code
              </label>
              <div className="flex gap-2 justify-center">
                {Array.from({ length: 6 }, (_, index) => (
                  <Input
                    key={index}
                    ref={(el) => (inputRefs.current[index] = el)}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={1}
                    value={otp[index] || ''}
                    onChange={(e) => handleOtpChange(e.target.value.replace(/\D/g, ''), index)}
                    onKeyDown={(e) => handleKeyDown(e, index)}
                    className="w-12 h-12 text-center text-xl font-bold border-2 focus:border-blue-500 focus:ring-blue-500"
                    disabled={loading}
                  />
                ))}
              </div>
            </div>

            <Button
              type="submit"
              className="w-full h-11 btn-primary"
              disabled={loading || otp.length !== 6}
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Verifying...
                </div>
              ) : (
                "Verify Code"
              )}
            </Button>
          </form>

          <div className="mt-6 space-y-4">
            <div className="text-center">
              <p className="text-sm text-gray-600">
                Didn't receive the code?{" "}
                {canResend ? (
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={resendLoading}
                    className="font-medium text-blue-600 hover:text-blue-500 hover:underline transition-colors disabled:opacity-50"
                  >
                    {resendLoading ? (
                      <>
                        <RefreshCw className="inline w-4 h-4 mr-1 animate-spin" />
                        Resending...
                      </>
                    ) : (
                      "Resend Code"
                    )}
                  </button>
                ) : (
                  <span className="font-medium text-gray-400">
                    Resend in {countdown}s
                  </span>
                )}
              </p>
            </div>

            <div className="text-center">
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
              >
                <ArrowLeft className="w-4 h-4 mr-1" />
                Back to Login
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}