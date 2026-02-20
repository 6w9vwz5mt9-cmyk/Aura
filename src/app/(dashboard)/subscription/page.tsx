'use client'

import { useEffect, useState } from 'react'
import { Check, Star, Zap, Loader2, Crown } from 'lucide-react'
import { createClient } from '@/lib/supabase'
import { CREDIT_PACKS } from '@/lib/stripe'
import { cn } from '@/lib/utils'
import { loadStripe } from '@stripe/stripe-js'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

const PREMIUM_FEATURES = [
  'Unlimited daily messages',
  '50 AI photo generations/month',
  'Up to 5 companions',
  'AI memory & long-term context',
  'Priority response speed',
  'Exclusive relationship events',
  'Early access to new features',
  'Remove daily limits',
]

const FREE_FEATURES = [
  '50 messages per day',
  '2 photo generations/month',
  '1 companion',
  '10 welcome credits',
]

export default function SubscriptionPage() {
  const supabase = createClient()
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [checkoutLoading, setCheckoutLoading] = useState<string | null>(null)

  useEffect(() => { loadProfile() }, [])

  const loadProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
    setProfile(data)
    setLoading(false)
  }

  const handleUpgrade = async () => {
    setCheckoutLoading('premium')
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const res = await fetch('/api/stripe/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'subscription', userId: user.id, userEmail: user.email }),
    })
    const { url } = await res.json()
    if (url) window.location.href = url
    setCheckoutLoading(null)
  }

  const handleBuyCredits = async (packId: string) => {
    setCheckoutLoading(packId)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const res = await fetch('/api/stripe/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'credits', packId, userId: user.id, userEmail: user.email }),
    })
    const { url } = await res.json()
    if (url) window.location.href = url
    setCheckoutLoading(null)
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="w-8 h-8 border-2 border-rose-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="p-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-light">Subscription & Credits</h1>
        <p className="text-white/40 mt-1">Unlock the full potential of your companion</p>
      </div>

      {/* Current plan badge */}
      <div className="glass rounded-2xl p-4 mb-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {profile?.plan === 'premium' ? (
            <Crown className="w-5 h-5 text-amber-400" />
          ) : (
            <Star className="w-5 h-5 text-white/30" />
          )}
          <div>
            <div className="text-sm font-medium">
              {profile?.plan === 'premium' ? 'Premium Plan' : 'Free Plan'}
            </div>
            <div className="text-xs text-white/30">
              {profile?.plan === 'premium' ? 'All features unlocked' : 'Limited features'}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Zap className="w-4 h-4 text-amber-400" />
          <span className="font-bold">{profile?.credits || 0}</span>
          <span className="text-white/30">credits</span>
        </div>
      </div>

      {/* Plans */}
      <div className="grid md:grid-cols-2 gap-5 mb-10">
        {/* Free */}
        <div className={cn('glass rounded-3xl p-7', profile?.plan === 'free' ? 'border border-white/10' : '')}>
          <div className="flex items-center justify-between mb-1">
            <span className="text-white/40 text-sm font-medium">FREE</span>
            {profile?.plan === 'free' && (
              <span className="text-xs text-white/30 glass px-2 py-1 rounded-full">Current plan</span>
            )}
          </div>
          <div className="font-display text-4xl font-light mb-5">$0</div>
          <ul className="space-y-2.5 mb-7">
            {FREE_FEATURES.map(f => (
              <li key={f} className="flex items-center gap-2.5 text-sm text-white/50">
                <Check className="w-4 h-4 text-white/20 flex-shrink-0" />
                {f}
              </li>
            ))}
          </ul>
          <button disabled className="btn-ghost w-full py-3 rounded-xl text-sm opacity-40 cursor-default">
            Current Plan
          </button>
        </div>

        {/* Premium */}
        <div className="relative rounded-3xl p-7 bg-gradient-to-br from-rose-500/10 to-violet-500/10 border border-rose-500/25">
          <div className="absolute -top-3 right-6 bg-gradient-to-r from-rose-500 to-violet-600 text-white text-xs px-3 py-1 rounded-full font-medium">
            RECOMMENDED
          </div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-rose-400 text-sm font-medium flex items-center gap-1.5">
              <Crown className="w-4 h-4" /> PREMIUM
            </span>
            {profile?.plan === 'premium' && (
              <span className="text-xs text-rose-400/60 glass px-2 py-1 rounded-full border border-rose-400/20">Active</span>
            )}
          </div>
          <div className="font-display text-4xl font-light mb-1">$19.99</div>
          <div className="text-white/30 text-xs mb-5">per month · cancel anytime</div>
          <ul className="space-y-2.5 mb-7">
            {PREMIUM_FEATURES.map(f => (
              <li key={f} className="flex items-center gap-2.5 text-sm text-white/70">
                <Check className="w-4 h-4 text-rose-400 flex-shrink-0" />
                {f}
              </li>
            ))}
          </ul>
          {profile?.plan !== 'premium' ? (
            <button
              onClick={handleUpgrade}
              disabled={checkoutLoading === 'premium'}
              className="btn-primary w-full py-3 rounded-xl text-sm flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {checkoutLoading === 'premium' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Crown className="w-4 h-4" />}
              Upgrade to Premium
            </button>
          ) : (
            <button className="btn-ghost w-full py-3 rounded-xl text-sm text-rose-400/60 cursor-default" disabled>
              ✓ Active Subscription
            </button>
          )}
        </div>
      </div>

      {/* Credit packs */}
      <div>
        <h2 className="font-display text-2xl font-light mb-2">Buy Credits</h2>
        <p className="text-white/30 text-sm mb-6">Use credits for photo generation and special interactions</p>
        <div className="grid grid-cols-3 gap-4">
          {CREDIT_PACKS.map(pack => (
            <div
              key={pack.id}
              className={cn(
                'glass rounded-2xl p-5 text-center relative',
                pack.popular ? 'border border-violet-500/30' : ''
              )}
            >
              {pack.popular && (
                <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 text-xs bg-violet-600 text-white px-3 py-0.5 rounded-full whitespace-nowrap">
                  Best Value
                </div>
              )}
              <div className="flex items-center justify-center gap-1 mb-1">
                <Zap className="w-4 h-4 text-amber-400" />
                <span className="text-2xl font-bold">{pack.credits}</span>
              </div>
              {pack.bonus && (
                <div className="text-xs text-amber-400 mb-1">{pack.bonus}</div>
              )}
              <div className="text-sm text-white/40 mb-4">{pack.name}</div>
              <div className="font-display text-2xl font-light mb-4">${pack.price}</div>
              <button
                onClick={() => handleBuyCredits(pack.id)}
                disabled={checkoutLoading === pack.id}
                className="btn-primary w-full py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {checkoutLoading === pack.id ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                Buy
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
