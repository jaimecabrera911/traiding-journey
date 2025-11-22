import { redirect } from 'next/navigation'
import { createServerComponentClient } from '@/lib/supabase'
import { cookies } from 'next/headers'

export default async function Page() {
  const supabase = await createServerComponentClient()
  const { data: { session } } = await supabase.auth.getSession()

  if (!session) {
    redirect('/login')
  }

  // For now, redirect to dashboard; later check userType server-side if stored in profile
  redirect('/dashboard')
}