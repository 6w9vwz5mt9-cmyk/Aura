'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronRight, ChevronLeft, Check, Loader2, Heart, Sparkles } from 'lucide-react'
import { createClient } from '@/lib/supabase'
import { PERSONALITY_TRAITS, INTERESTS, APPEARANCE_OPTIONS, cn } from '@/lib/utils'

const STEPS = [
  { id: 1, label: 'Appearance', emoji: '✨' },
  { id: 2, label: 'Personality', emoji: '💫' },
  { id: 3, label: 'Interests', emoji: '🎯' },
  { id: 4, label: 'Name & Finish', emoji: '💕' },
]

export default function CreateCompanionPage() {
  const router = useRouter()
  const supabase = createClient()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)

  const [appearance, setAppearance] = useState({
    hairColor: '', hairStyle: '', eyeColor: '', skinTone: '', style: ''
  })
  const [selectedTraits, setSelectedTraits] = useState<string[]>([])
  const [selectedInterests, setSelectedInterests] = useState<string[]>([])
  const [name, setName] = useState('')
  const [communicationStyle, setCommunicationStyle] = useState('warm')

  const toggleTrait = (t: string) => {
    setSelectedTraits(prev =>
      prev.includes(t) ? prev.filter(x => x !== t) : prev.length < 5 ? [...prev, t] : prev
    )
  }

  const toggleInterest = (i: string) => {
    setSelectedInterests(prev =>
      prev.includes(i) ? prev.filter(x => x !== i) : prev.length < 8 ? [...prev, i] : prev
    )
  }

  const canProceed = () => {
    if (step === 1) return Object.values(appearance).every(v => v)
    if (step === 2) return selectedTraits.length >= 3
    if (step === 3) return selectedInterests.length >= 3
    if (step === 4) return name.trim().length >= 2
    return false
  }

  const handleCreate = async () => {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const seed = name.toLowerCase().replace(/\s/g, '') + Math.random().toString(36).slice(2, 6)
    const systemPrompt = `You are ${name}, an AI companion. You have a ${communicationStyle} communication style. Your personality traits include: ${selectedTraits.join(', ')}. Your interests include: ${selectedInterests.join(', ')}. Your appearance: ${appearance.hairColor} ${appearance.hairStyle} hair, ${appearance.eyeColor} eyes, ${appearance.skinTone} skin, ${appearance.style} style. Be authentic, engaging, and build a genuine connection. Never break character.`

    const { error } = await supabase.from('companions').insert({
      user_id: user.id,
      name: name.trim(),
      avatar_seed: seed,
      hair_color: appearance.hairColor,
      hair_style: appearance.hairStyle,
      eye_color: appearance.eyeColor,
      skin_tone: appearance.skinTone,
      style: appearance.style,
      personality_traits: selectedTraits,
      communication_style: communicationStyle,
      interests: selectedInterests,
      system_prompt: systemPrompt,
    })

    if (!error) {
      router.push('/dashboard')
    } else {
      alert('Error creating companion: ' + error.message)
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-mesh p-8">
      <div className="fixed inset-0 bg-grid-pattern bg-grid opacity-100 pointer-events-none" />
      <div className="relative max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 mb-4">
            <Heart className="w-5 h-5 text-rose-500" fill="#f43f5e" />
            <span className="font-display text-lg text-white/60">Companion Builder</span>
          </div>
          <h1 className="font-display text-4xl font-light">
            Design your <span className="gradient-text italic">companion</span>
          </h1>
        </div>

        {/* Step indicators */}
        <div className="flex items-center justify-center gap-2 mb-10">
          {STEPS.map((s, i) => (
            <div key={s.id} className="flex items-center gap-2">
              <div className={cn(
                'w-8 h-8 rounded-full flex items-center justify-center text-sm transition-all',
                step > s.id ? 'bg-gradient-to-br from-rose-500 to-violet-500 text-white' :
                step === s.id ? 'border-2 border-rose-500 text-rose-400 bg-rose-500/10' :
                'border border-white/10 text-white/20'
              )}>
                {step > s.id ? <Check className="w-4 h-4" /> : s.emoji}
              </div>
              {i < STEPS.length - 1 && (
                <div className={cn('w-12 h-px', step > s.id ? 'bg-rose-500/50' : 'bg-white/10')} />
              )}
            </div>
          ))}
        </div>

        {/* Step content */}
        <div className="glass-strong rounded-3xl p-8">
          {/* Step 1: Appearance */}
          {step === 1 && (
            <div className="animate-slide-up">
              <h2 className="font-display text-2xl font-light mb-6">Choose her appearance</h2>
              <div className="space-y-5">
                {Object.entries(APPEARANCE_OPTIONS).map(([key, options]) => (
                  <div key={key}>
                    <label className="block text-sm text-white/50 mb-2 capitalize">
                      {key.replace(/([A-Z])/g, ' $1').trim()}
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {options.map(opt => (
                        <button
                          key={opt}
                          onClick={() => setAppearance(a => ({ ...a, [key]: opt }))}
                          className={cn(
                            'px-3 py-1.5 rounded-xl text-sm transition-all',
                            appearance[key as keyof typeof appearance] === opt
                              ? 'bg-gradient-to-r from-rose-500/30 to-violet-500/30 border border-rose-500/40 text-white'
                              : 'glass text-white/40 hover:text-white hover:border-white/20'
                          )}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Personality */}
          {step === 2 && (
            <div className="animate-slide-up">
              <h2 className="font-display text-2xl font-light mb-2">Shape her personality</h2>
              <p className="text-white/40 text-sm mb-6">Choose 3–5 traits that define who she is</p>
              
              <div className="mb-6">
                <label className="block text-sm text-white/50 mb-3">Communication Style</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { value: 'warm', label: 'Warm & Caring', emoji: '🤗' },
                    { value: 'playful', label: 'Playful & Fun', emoji: '😄' },
                    { value: 'intellectual', label: 'Deep & Thoughtful', emoji: '🧠' },
                    { value: 'mysterious', label: 'Mysterious & Alluring', emoji: '✨' },
                  ].map(s => (
                    <button
                      key={s.value}
                      onClick={() => setCommunicationStyle(s.value)}
                      className={cn(
                        'p-3 rounded-xl text-sm text-left transition-all',
                        communicationStyle === s.value
                          ? 'bg-gradient-to-br from-rose-500/20 to-violet-500/20 border border-rose-500/30 text-white'
                          : 'glass text-white/40 hover:text-white'
                      )}
                    >
                      <span className="mr-2">{s.emoji}</span>{s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm text-white/50 mb-3">
                  Personality Traits <span className="text-white/20">({selectedTraits.length}/5)</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {PERSONALITY_TRAITS.map(t => (
                    <button
                      key={t}
                      onClick={() => toggleTrait(t)}
                      className={cn(
                        'px-3 py-1.5 rounded-xl text-sm transition-all',
                        selectedTraits.includes(t)
                          ? 'bg-gradient-to-r from-rose-500/30 to-violet-500/30 border border-rose-500/40 text-white'
                          : 'glass text-white/40 hover:text-white'
                      )}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Interests */}
          {step === 3 && (
            <div className="animate-slide-up">
              <h2 className="font-display text-2xl font-light mb-2">Her interests & passions</h2>
              <p className="text-white/40 text-sm mb-6">Choose 3–8 things she loves talking about</p>
              <div className="flex flex-wrap gap-2">
                {INTERESTS.map(i => (
                  <button
                    key={i}
                    onClick={() => toggleInterest(i)}
                    className={cn(
                      'px-3 py-1.5 rounded-xl text-sm transition-all',
                      selectedInterests.includes(i)
                        ? 'bg-gradient-to-r from-rose-500/30 to-violet-500/30 border border-rose-500/40 text-white'
                        : 'glass text-white/40 hover:text-white'
                    )}
                  >
                    {i}
                  </button>
                ))}
              </div>
              <p className="text-xs text-white/20 mt-4">{selectedInterests.length} selected</p>
            </div>
          )}

          {/* Step 4: Name */}
          {step === 4 && (
            <div className="animate-slide-up text-center">
              <div className="text-6xl mb-4 animate-float">💕</div>
              <h2 className="font-display text-2xl font-light mb-2">Give her a name</h2>
              <p className="text-white/40 text-sm mb-8">This is what you'll call her</p>
              
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Luna, Aria, Zoe..."
                maxLength={30}
                className="text-center text-lg py-4 !text-white"
                autoFocus
              />

              {name.length >= 2 && (
                <div className="mt-8 glass rounded-2xl p-5 text-left animate-fade-in">
                  <div className="flex items-center gap-2 text-sm text-white/40 mb-3">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    Preview
                  </div>
                  <p className="text-white/70 text-sm leading-relaxed">
                    <strong className="text-white">{name}</strong> is a{' '}
                    {communicationStyle} companion with{' '}
                    {selectedTraits.slice(0, 2).join(' & ')} personality.
                    She loves {selectedInterests.slice(0, 2).join(' and ')}.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8">
            <button
              onClick={() => setStep(s => s - 1)}
              disabled={step === 1}
              className="btn-ghost px-5 py-2.5 rounded-xl text-sm flex items-center gap-2 disabled:opacity-30"
            >
              <ChevronLeft className="w-4 h-4" />
              Back
            </button>

            {step < 4 ? (
              <button
                onClick={() => setStep(s => s + 1)}
                disabled={!canProceed()}
                className="btn-primary px-6 py-2.5 rounded-xl text-sm flex items-center gap-2 disabled:opacity-40"
              >
                Continue
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleCreate}
                disabled={!canProceed() || loading}
                className="btn-primary px-6 py-2.5 rounded-xl text-sm flex items-center gap-2 disabled:opacity-40"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Heart className="w-4 h-4" />}
                Create {name || 'Companion'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
