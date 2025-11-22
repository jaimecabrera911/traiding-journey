import {
  createBrowserClient,
  createServerClient,
  type CookieOptions
} from '@supabase/ssr'
import { cookies } from 'next/headers'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

// Client-side Supabase client
export const createClientComponentClient = () => createBrowserClient(supabaseUrl, supabaseAnonKey)

// Server-side Supabase client for Server Components
export const createServerComponentClient = async () => {
  const cookieStore = await cookies()

  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      get(name: string) {
        return cookieStore.get(name)?.value
      }
    },
  })
}

// Server-side Supabase client for Server Actions / Route Handlers
export const createRouteHandlerClient = async () => {
  const cookieStore = (await cookies()) as any

  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      get(name: string) {
        return cookieStore.get(name)?.value
      },
      set(name: string, value: string, options?: CookieOptions) {
        cookieStore.set(name, value, options)
      },
      remove(name: string, options?: CookieOptions) {
        cookieStore.delete(name)
      },
    },
  })
}

// Backward compatibility with current mock structure (temporary)
export const supabase = {
  auth: {
    getSession: async () => {
      const supabaseClient = createClientComponentClient()
      return supabaseClient.auth.getSession()
    },
    // Add other methods as needed
  },
  from: (table: string) => ({
    select: () => ({ data: [], error: null }), // Mock for now
  })
}