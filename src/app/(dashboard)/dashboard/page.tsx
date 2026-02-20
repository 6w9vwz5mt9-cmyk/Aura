'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { MessageCircle, Camera, Star, Zap, Heart, TrendingUp, ChevronRight, Plus } from 'lucide-react'
import { createClient } from '@/lib/supabase'
import { RELATIONSHIP_LEVELS, getRelationshipProgress, getAvatarUrl } from '@/lib/utils'

export default function DashboardPage() {
  const supabase = createClient()
  const [profile, setProfile] = useState<any>(null)
  const [companion, setCompanion] = useState<any>(null)
  const [recentMessages, setRecentMessages] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const [profileRes, companionRes] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', user.id).single(),
      supabase.from('companions').select('*').eq('user_id', user.id).eq('is_active', true).limit(1).single(),
    ])

    setProfile(profileRes.data)
    setCompanion(companionRes.data)

    if (companionRes.data) {
      const { data: msgs } = await supabase
        .from('messages')
        .select('*')
        .eq('companion_id', companionRes.data.id)
        .order('created_at', { ascending: false })
        .limit(3)
      setRecentMessages(msgs || [])
    }

    setLoading(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-rose-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const levelData = companion ? RELATIONSHIP_LEVELS[companion.relationship_level as keyof typeof RELATIONSHIP_LEVELS] : null
  const progress = companion ? getRelationshipProgress(companion.relationship_xp, companion.relationship_level) : null

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-light">
            Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'} 
            <span className="gradient-text"> ✨</span>
          </h1>
          <p className="text-white/40 mt-1">Here's what's happening with your companion</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="glass px-4 py-2 rounded-xl flex items-center gap-2 text-sm">
            <Zap className="w-4 h-4 text-amber-400" />
            <span className="font-semibold">{profile?.credits || 0}</span>
            <span className="text-white/40">credits</span>
          </div>
          {profile?.plan === 'premium' && (
            <div className="glass px-3 py-2 rounded-xl flex items-center gap-1.5 text-xs text-amber-400 border border-amber-400/20">
              <Star className="w-3.5 h-3.5" fill="currentColor" />
              Premium
            </div>
          )}
        </div>
      </div>

      {companion ? (
        <div className="grid grid-cols-12 gap-6">
          {/* Companion Card */}
          <div className="col-span-5 glass rounded-3xl p-8 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-rose-500/5 to-violet-500/5" />
            <div className="relative">
              <div className="w-32 h-32 mx-auto rounded-full bg-gradient-to-br from-rose-500/20 to-violet-500/20 flex items-center justify-center text-6xl mb-4 animate-float border-2 border-white/10">
                {companion.relationship_level === 'partner' ? '💝' :
                 companion.relationship_level === 'girlfriend' ? '💖' :
                 companion.relationship_level === 'crush' ? '💕' :
                 companion.relationship_level === 'friend' ? '😊' : '👋'}
              </div>
              
              <h2 className="font-display text-3xl font-semibold mb-1">{companion.name}</h2>
              <div className={`text-sm font-medium mb-4 ${levelData?.color}`}>
                {levelData?.emoji} {levelData?.label}
              </div>

              {/* XP Progress */}
              <div className="mb-6">
                <div className="flex justify-between text-xs text-white/30 mb-1.5">
                  <span>{companion.relationship_xp} XP</span>
                  <span>{progress?.xpNeeded ? `${progress.xpNeeded} to ${progress.nextLevelName}` : 'Max level!'}</span>
                </div>
                <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-rose-500 to-violet-500 rounded-full transition-all"
                    style={{ width: `${progress?.percent || 0}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-center gap-2 flex-wrap mb-6">
                {companion.personality_traits?.slice(0, 3).map((t: string) => (
                  <span key={t} className="glass px-3 py-1 rounded-full text-xs text-white/50">{t}</span>
                ))}
              </div>

              <div className="flex gap-3">
                <Link href="/chat" className="btn-primary flex-1 py-3 rounded-xl text-sm flex items-center justify-center gap-2">
                  <MessageCircle className="w-4 h-4" />
                  Chat
                </Link>
                <Link href="/gallery" className="btn-ghost flex-1 py-3 rounded-xl text-sm flex items-center justify-center gap-2">
                  <Camera className="w-4 h-4" />
                  Photos
                </Link>
              </div>
            </div>
          </div>

          {/* Right column */}
          <div className="col-span-7 space-y-5">
            {/* Stats */}
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: 'Messages', value: profile?.total_messages_sent || 0, icon: MessageCircle, color: 'text-blue-400' },
                { label: 'Day Streak', value: profile?.streak_days || 1, icon: TrendingUp, color: 'text-green-400', suffix: '🔥' },
                { label: 'Photos', value: '—', icon: Camera, color: 'text-violet-400' },
              ].map(s => (
                <div key={s.label} className="glass rounded-2xl p-5">
                  <s.icon className={`w-5 h-5 ${s.color} mb-3`} />
                  <div className="text-2xl font-bold mb-0.5">
                    {s.value}{s.suffix}
                  </div>
                  <div className="text-xs text-white/30">{s.label}</div>
                </div>
              ))}
            </div>

            {/* Recent chat */}
            <div className="glass rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-medium text-sm">Recent Conversation</h3>
                <Link href="/chat" className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1">
                  Continue <ChevronRight className="w-3 h-3" />
                </Link>
              </div>
              {recentMessages.length > 0 ? (
                <div className="space-y-2">
                  {recentMessages.reverse().map((msg) => (
                    <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-xs px-3 py-2 rounded-xl text-sm ${
                        msg.role === 'user'
                          ? 'bg-rose-500/20 text-white'
                          : 'bg-white/5 text-white/70'
                      }`}>
                        {msg.content.length > 80 ? msg.content.slice(0, 80) + '...' : msg.content}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 text-white/20">
                  <MessageCircle className="w-8 h-8 mx-auto mb-2" />
                  <p className="text-sm">Start your first conversation</p>
                  <Link href="/chat" className="btn-primary mt-3 px-5 py-2 rounded-xl text-xs inline-block">
                    Say hello 👋
                  </Link>
                </div>
              )}
            </div>

            {/* Quick actions */}
            <div className="glass rounded-2xl p-5">
              <h3 className="font-medium text-sm mb-4">Quick Actions</h3>
              <div className="grid grid-cols-2 gap-3">
                <Link href="/chat" className="btn-ghost p-3 rounded-xl text-sm flex items-center gap-2 hover:border-rose-500/20">
                  <MessageCircle className="w-4 h-4 text-rose-400" />
                  Send a message
                </Link>
                <button className="btn-ghost p-3 rounded-xl text-sm flex items-center gap-2 hover:border-violet-500/20 text-left">
                  <Camera className="w-4 h-4 text-violet-400" />
                  Request a photo
                </button>
                <Link href="/subscription" className="btn-ghost p-3 rounded-xl text-sm flex items-center gap-2 hover:border-amber-400/20">
                  <Star className="w-4 h-4 text-amber-400" />
                  Go Premium
                </Link>
                <Link href="/create-companion" className="btn-ghost p-3 rounded-xl text-sm flex items-center gap-2 hover:border-blue-500/20">
                  <Heart className="w-4 h-4 text-blue-400" />
                  Edit companion
                </Link>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* No companion yet */
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center max-w-md">
            <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-rose-500/20 to-violet-500/20 flex items-center justify-center text-4xl mb-6 animate-pulse-glow">
              💫
            </div>
            <h2 className="font-display text-4xl font-light mb-3">No companion yet</h2>
            <p className="text-white/40 mb-8">Create your ideal AI companion and start building a meaningful connection</p>
            <Link href="/create-companion" className="btn-primary px-8 py-4 rounded-2xl inline-flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Create Your Companion
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
