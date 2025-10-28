"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import OTPVerification from "@/components/otp-verification"
import { verifyOTP, resendOTP } from "@/lib/firebase-auth"
import { useToast } from "@/hooks/use-toast"

export default function VerifyOTPPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { toast } = useToast()
  const [email, setEmail] = useState("")

  useEffect(() => {
    const emailParam = searchParams.get('email')
    if (!emailParam) {
      router.push('/login')
      return
    }
    setEmail(emailParam)
  }, [searchParams, router])

  const handleVerify = async (otp: string) => {
    try {
      await verifyOTP(email, otp)
      toast({
        title: "Verification Successful",
        description: "Your email has been verified. Redirecting to dashboard...",
      })
      // Redirect to dashboard after successful verification
      router.push('/dashboard')
    } catch (error: any) {
      throw error // Re-throw to be handled by the component
    }
  }

  const handleResend = async () => {
    try {
      await resendOTP(email)
    } catch (error: any) {
      throw error // Re-throw to be handled by the component
    }
  }

  const handleBack = () => {
    router.push('/login')
  }

  if (!email) {
    return null // Loading state while checking email param
  }

  return (
    <OTPVerification
      email={email}
      onVerify={handleVerify}
      onResend={handleResend}
      onBack={handleBack}
    />
  )
}