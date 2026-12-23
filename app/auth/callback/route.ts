import { createClient } from '@/utils/supabase/server'
import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  console.log('Received auth callback with params:', Object.fromEntries(searchParams.entries()))
  const code = searchParams.get('code')
  // if "next" is in param, use it as the redirect address
  const next = searchParams.get('next') ?? '/'

  if (code) {
    const supabase = await createClient(await cookies())
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    
    if (!error) {
      // Once the session is exchanged, send them to the homepage 
      // (The middleware will then take over and send them to /dashboard or /portal)
      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  // Return the user to an error page with instructions if exchange fails
  return NextResponse.redirect(`${origin}/auth/auth-code-error`)
}