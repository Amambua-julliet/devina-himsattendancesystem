// Firebase configuration and initialization
// This would contain your actual Firebase config in a real application

export const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "your-app-id",
}

// Mock Firebase functions for demo purposes
export const mockFirebaseAuth = {
  signIn: async (email: string, password: string, role: string) => {
    // Mock authentication logic
    return { success: true, user: { email, role } }
  },
  signOut: async () => {
    return { success: true }
  },
}

export const mockFirestore = {
  collection: (name: string) => ({
    add: async (data: any) => ({ id: Date.now().toString(), ...data }),
    get: async () => ({ docs: [] }),
    doc: (id: string) => ({
      update: async (data: any) => ({ success: true }),
      delete: async () => ({ success: true }),
    }),
  }),
}
