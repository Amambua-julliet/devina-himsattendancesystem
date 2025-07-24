"use client"

import { useState, useEffect, createContext, useContext } from "react"
import { 
  User, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  sendPasswordResetEmail
} from "firebase/auth"
import { doc, setDoc, getDoc } from "firebase/firestore"
import { auth, db as firestore } from "@/lib/firebase-config"
import type { UserProfile } from "@/types/user"

interface AuthContextType {
  user: User | null
  userProfile: UserProfile | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string, displayName: string, role: UserProfile["role"], schoolId: string, departmentId: string) => Promise<void>
  logout: () => Promise<void>
  resetPassword: (email: string) => Promise<void>
  updateUserProfile: (updates: Partial<UserProfile>) => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  // Fetch user profile from Firestore
  const fetchUserProfile = async (uid: string): Promise<UserProfile | null> => {
    try {
      const userDoc = await getDoc(doc(firestore, "users", uid))
      if (userDoc.exists()) {
        const data = userDoc.data()
        return {
          uid,
          email: data.email,
          displayName: data.displayName,
          photoURL: data.photoURL,
          role: data.role,
          schoolId: data.schoolId,
          departmentId: data.departmentId,
          courseIds: data.courseIds || [],
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
        } as UserProfile
      }
      return null
    } catch (error) {
      console.error("Error fetching user profile:", error)
      return null
    }
  }

  // Sign in with email and password
  const signIn = async (email: string, password: string) => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password)
      const profile = await fetchUserProfile(userCredential.user.uid)
      setUserProfile(profile)
    } catch (error: any) {
      console.error("Sign in error:", error)
      throw new Error(error.message || "Failed to sign in")
    }
  }

  // Sign up with email and password
  const signUp = async (
    email: string, 
    password: string, 
    displayName: string, 
    role: UserProfile["role"],
    schoolId: string,
    departmentId: string
  ) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password)
      
      // Update display name
      await updateProfile(userCredential.user, { displayName })
      
      // Create user profile in Firestore
      const userProfile: Omit<UserProfile, "uid"> = {
        email,
        displayName,
        photoURL: null,
        role,
        schoolId,
        departmentId,
        courseIds: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      }
      
      await setDoc(doc(firestore, "users", userCredential.user.uid), userProfile)
      
      // Set the user profile in state
      setUserProfile({ uid: userCredential.user.uid, ...userProfile })
    } catch (error: any) {
      console.error("Sign up error:", error)
      throw new Error(error.message || "Failed to sign up")
    }
  }

  // Sign out
  const logout = async () => {
    try {
      await signOut(auth)
      setUserProfile(null)
    } catch (error: any) {
      console.error("Sign out error:", error)
      throw new Error(error.message || "Failed to sign out")
    }
  }

  // Reset password
  const resetPassword = async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email)
    } catch (error: any) {
      console.error("Password reset error:", error)
      throw new Error(error.message || "Failed to send password reset email")
    }
  }

  // Update user profile
  const updateUserProfile = async (updates: Partial<UserProfile>) => {
    if (!user) {
      throw new Error("No user logged in")
    }

    try {
      const userRef = doc(firestore, "users", user.uid)
      await setDoc(userRef, { ...updates, updatedAt: new Date() }, { merge: true })
      
      // Update local state
      if (userProfile) {
        setUserProfile({ ...userProfile, ...updates, updatedAt: new Date() })
      }
    } catch (error: any) {
      console.error("Update profile error:", error)
      throw new Error(error.message || "Failed to update profile")
    }
  }

  // Listen for auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user)
      
      if (user) {
        const profile = await fetchUserProfile(user.uid)
        setUserProfile(profile)
      } else {
        setUserProfile(null)
      }
      
      setLoading(false)
    })

    return unsubscribe
  }, [])

  const value: AuthContextType = {
    user,
    userProfile,
    loading,
    signIn,
    signUp,
    logout,
    resetPassword,
    updateUserProfile,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
