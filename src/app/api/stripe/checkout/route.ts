import { NextRequest, NextResponse } from 'next/server'
import { stripe, PLANS, CREDIT_PACKS } from '@/lib/stripe'

export async function POST(req: NextRequest) {
  try {
    const { type, packId, userId, userEmail } = await req.json()
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

    let session

    if (type === 'subscription') {
      session = await stripe.checkout.sessions.create({
        customer_email: userEmail,
        mode: 'subscription',
        payment_method_types: ['card'],
        line_items: [{
          price: process.env.STRIPE_PREMIUM_MONTHLY_PRICE_ID,
          quantity: 1,
        }],
        success_url: `${baseUrl}/dashboard?upgraded=true`,
        cancel_url: `${baseUrl}/subscription`,
        metadata: { userId, type: 'subscription' },
        allow_promotion_codes: true,
      })
    } else if (type === 'credits') {
      const pack = CREDIT_PACKS.find(p => p.id === packId)
      if (!pack) return NextResponse.json({ error: 'Pack not found' }, { status: 404 })

      session = await stripe.checkout.sessions.create({
        customer_email: userEmail,
        mode: 'payment',
        payment_method_types: ['card'],
        line_items: [{
          price: pack.priceId,
          quantity: 1,
        }],
        success_url: `${baseUrl}/dashboard?credits=purchased`,
        cancel_url: `${baseUrl}/subscription`,
        metadata: { userId, type: 'credits', packId, credits: pack.credits.toString() },
      })
    } else {
      return NextResponse.json({ error: 'Invalid type' }, { status: 400 })
    }

    return NextResponse.json({ url: session.url })
  } catch (error) {
    console.error('Stripe checkout error:', error)
    return NextResponse.json({ error: 'Failed to create checkout session' }, { status: 500 })
  }
}
