import { NextResponse } from 'next/server'
import { lookup } from 'dns/promises'

export async function GET() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
  const supabaseAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

  let supabaseHostname = ''
  let dnsResolved = false
  try {
    const u = new URL(supabaseUrl)
    supabaseHostname = u.hostname
    const res = await lookup(supabaseHostname)
    dnsResolved = Boolean(res && res.address)
  } catch {}

  let authReachable = false
  let authStatus: number | null = null
  let authError: string | null = null
  try {
    const resp = await fetch(`${supabaseUrl}/auth/v1/signup`, { method: 'GET' })
    authReachable = true
    authStatus = resp.status
  } catch (e: any) {
    authError = e?.message || String(e)
  }

  let restReachable = false
  let restStatus: number | null = null
  let restError: string | null = null
  try {
    const resp = await fetch(`${supabaseUrl}/rest/v1/`, {
      method: 'OPTIONS',
      headers: {
        apikey: supabaseAnon,
        Authorization: `Bearer ${supabaseAnon}`,
      },
    })
    restReachable = true
    restStatus = resp.status
  } catch (e: any) {
    restError = e?.message || String(e)
  }

  return NextResponse.json({
    supabaseUrlSet: Boolean(supabaseUrl),
    supabaseAnonSet: Boolean(supabaseAnon),
    supabaseHostname,
    dnsResolved,
    authEndpoint: {
      reachable: authReachable,
      status: authStatus,
      error: authError,
    },
    restEndpoint: {
      reachable: restReachable,
      status: restStatus,
      error: restError,
    },
  })
}