'use client'

import { useEffect, useState } from 'react'
import { Camera, Plus, Zap, Lock, Heart, Loader2, Star } from 'lucide-react'
import { createClient } from '@/lib/supabase'
import { cn } from '@/lib/utils'

const PHOTO_STYLES = [
  { id: 'casual', label: 'Casual Day', emoji: '☀️', cost: 5 },
  { id: 'romantic', label: 'Romantic', emoji: '🌹', cost: 5 },
  { id: 'adventure', label: 'Adventure', emoji: '🏔️', cost: 5 },
  { id: 'cozy', label: 'Cozy Night', emoji: '🕯️', cost: 5 },
  { id: 'elegant', label: 'Elegant', emoji: '✨', cost: 8 },
  { id: 'beach', label: 'Beach Vibes', emoji: '🏖️', cost: 5 },
]

const PLACEHOLDER_PHOTOS = [
  'https://source.unsplash.com/400x500/?portrait,woman,natural',
  'https://source.unsplash.com/400x500/?woman,lifestyle',
  'https://source.unsplash.com/400x500/?portrait,aesthetic',
]

export default function GalleryPage() {
  const supabase = createClient()
  const [photos, setPhotos] = useState<any[]>([])
  const [companion, setCompanion] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [selectedStyle, setSelectedStyle] = useState('casual')
  const [showGenerator, setShowGenerator] = useState(false)

  useEffect(() => { loadData() }, [])

  const loadData = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const [profileRes, companionRes, photosRes] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', user.id).single(),
      supabase.from('companions').select('*').eq('user_id', user.id).limit(1).single(),
      supabase.from('photos').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
    ])

    setProfile(profileRes.data)
    setCompanion(companionRes.data)
    setPhotos(photosRes.data || [])
    setLoading(false)
  }

  const generatePhoto = async () => {
    if (!companion || !profile) return
    const style = PHOTO_STYLES.find(s => s.id === selectedStyle)!
    
    if (profile.credits < style.cost) {
      alert('Not enough credits! Please purchase more credits.')
      return
    }

    setGenerating(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    // Spend credits
    const { data: success } = await supabase.rpc('spend_credits', {
      p_user_id: user.id,
      p_amount: style.cost,
      p_description: `Photo generation - ${style.label}`,
    })

    if (!success) {
      alert('Failed to spend credits')
      setGenerating(false)
      return
    }

    // Simulate AI generation (replace with real API call)
    await new Promise(r => setTimeout(r, 2000))

    const imageUrl = `https://api.dicebear.com/7.x/adventurer/svg?seed=${companion.avatar_seed}-${selectedStyle}-${Date.now()}`

    const { data: photo } = await supabase.from('photos').insert({
      user_id: user.id,
      companion_id: companion.id,
      image_url: imageUrl,
      style: selectedStyle,
      prompt: `${companion.name} in ${style.label} style`,
      credits_spent: style.cost,
    }).select().single()

    // Add relationship XP
    await supabase.rpc('add_relationship_xp', {
      p_companion_id: companion.id,
      p_user_id: user.id,
      p_xp: 15,
      p_event_type: 'photo_request',
    })

    setPhotos(prev => [photo, ...prev])
    setProfile(prev => ({ ...prev, credits: prev.credits - style.cost }))
    setGenerating(false)
    setShowGenerator(false)
  }

  const toggleFavorite = async (photoId: string, current: boolean) => {
    await supabase.from('photos').update({ is_favorite: !current }).eq('id', photoId)
    setPhotos(prev => prev.map(p => p.id === photoId ? { ...p, is_favorite: !current } : p))
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="w-8 h-8 border-2 border-rose-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-light">Photo Gallery</h1>
          <p className="text-white/40 mt-1">Generate & collect moments with {companion?.name}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="glass px-4 py-2 rounded-xl flex items-center gap-2 text-sm">
            <Zap className="w-4 h-4 text-amber-400" />
            <span className="font-semibold">{profile?.credits || 0}</span>
            <span className="text-white/40">credits</span>
          </div>
          <button
            onClick={() => setShowGenerator(!showGenerator)}
            className="btn-primary px-5 py-2.5 rounded-xl text-sm flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Generate Photo
          </button>
        </div>
      </div>

      {/* Generator panel */}
      {showGenerator && (
        <div className="glass-strong rounded-3xl p-6 mb-8 animate-slide-up">
          <h3 className="font-medium mb-4">Choose a style for {companion?.name}</h3>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-3 mb-6">
            {PHOTO_STYLES.map(style => (
              <button
                key={style.id}
                onClick={() => setSelectedStyle(style.id)}
                className={cn(
                  'p-3 rounded-2xl text-center transition-all',
                  selectedStyle === style.id
                    ? 'bg-gradient-to-br from-rose-500/30 to-violet-500/30 border border-rose-500/40'
                    : 'glass hover:border-white/20'
                )}
              >
                <div className="text-2xl mb-1">{style.emoji}</div>
                <div className="text-xs text-white/60">{style.label}</div>
                <div className="text-xs text-amber-400 flex items-center justify-center gap-0.5 mt-1">
                  <Zap className="w-2.5 h-2.5" />{style.cost}
                </div>
              </button>
            ))}
          </div>

          {profile?.plan !== 'premium' && (
            <div className="flex items-center gap-2 text-sm text-amber-400/80 bg-amber-400/5 border border-amber-400/10 rounded-xl p-3 mb-4">
              <Star className="w-4 h-4" />
              Free plan: 2 photos/month. Upgrade for 50+/month and higher quality.
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={generatePhoto}
              disabled={generating || (profile?.credits || 0) < 5}
              className="btn-primary px-6 py-3 rounded-xl text-sm flex items-center gap-2 disabled:opacity-40"
            >
              {generating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Camera className="w-4 h-4" />
                  Generate ({PHOTO_STYLES.find(s => s.id === selectedStyle)?.cost} credits)
                </>
              )}
            </button>
            <button onClick={() => setShowGenerator(false)} className="btn-ghost px-5 py-3 rounded-xl text-sm">
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Photo grid */}
      {photos.length === 0 ? (
        <div className="text-center py-24">
          <Camera className="w-12 h-12 text-white/10 mx-auto mb-4" />
          <h3 className="font-display text-2xl font-light mb-2">No photos yet</h3>
          <p className="text-white/30 text-sm mb-6">Generate your first photo with {companion?.name}</p>
          <button onClick={() => setShowGenerator(true)} className="btn-primary px-6 py-3 rounded-xl text-sm">
            Generate First Photo
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {photos.map((photo) => (
            <div key={photo.id} className="group relative glass rounded-2xl overflow-hidden aspect-[3/4]">
              <img
                src={photo.image_url}
                alt={photo.prompt}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                <div className="flex items-center justify-between w-full">
                  <span className="text-xs text-white/60 capitalize">{photo.style}</span>
                  <button
                    onClick={() => toggleFavorite(photo.id, photo.is_favorite)}
                    className={cn('transition-transform hover:scale-110', photo.is_favorite ? 'text-rose-400' : 'text-white/40')}
                  >
                    <Heart className="w-5 h-5" fill={photo.is_favorite ? 'currentColor' : 'none'} />
                  </button>
                </div>
              </div>
              {photo.is_favorite && (
                <div className="absolute top-2 right-2">
                  <Heart className="w-4 h-4 text-rose-400" fill="currentColor" />
                </div>
              )}
            </div>
          ))}
          
          {/* Add more */}
          <button
            onClick={() => setShowGenerator(true)}
            className="aspect-[3/4] glass rounded-2xl border-2 border-dashed border-white/10 hover:border-rose-500/30 flex flex-col items-center justify-center gap-2 text-white/20 hover:text-white/40 transition-all"
          >
            <Plus className="w-8 h-8" />
            <span className="text-xs">New Photo</span>
          </button>
        </div>
      )}
    </div>
  )
}
