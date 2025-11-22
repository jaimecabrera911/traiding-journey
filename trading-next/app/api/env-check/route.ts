import { NextResponse } from 'next/server'
import { lookup } from 'dns/promises'

export async function GET() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
  const supabaseAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
  const derivWs = process.env.NEXT_PUBLIC_DERIV_WS_URL || ''
  const derivAppId = process.env.NEXT_PUBLIC_DERIV_APP_ID || ''
  const derivToken = process.env.NEXT_PUBLIC_DERIV_API_TOKEN || ''
  const nextauthUrl = process.env.NEXTAUTH_URL || ''

  let supabaseHostname = ''
  let supabaseDnsResolved = false
  try {
    const u = new URL(supabaseUrl)
    supabaseHostname = u.hostname
    const res = await lookup(supabaseHostname)
    supabaseDnsResolved = Boolean(res && res.address)
  } catch {
    supabaseDnsResolved = false
  }

  return NextResponse.json({
    supabaseUrlSet: Boolean(supabaseUrl),
    supabaseAnonSet: Boolean(supabaseAnon),
    supabaseHostname,
    supabaseDnsResolved,
    derivWsUrlSet: Boolean(derivWs),
    derivAppIdSet: Boolean(derivAppId),
    derivApiTokenSet: Boolean(derivToken),
    nextauthUrlSet: Boolean(nextauthUrl),
  })
}