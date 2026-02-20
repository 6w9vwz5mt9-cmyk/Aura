'use client'

import { useEffect, useRef, useState } from 'react'
import { Send, Sparkles, Heart, MoreVertical } from 'lucide-react'
import { createClient } from '@/lib/supabase'
import { RELATIONSHIP_LEVELS, formatDate } from '@/lib/utils'

type Message = {
  id: string
  role: 'user' | 'assistant'
  content: string
  created_at: string
}

function TypingIndicator() {
  return (
    <div className="flex items-end gap-2">
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-rose-500/30 to-violet-500/30 flex items-center justify-center text-sm">
        💕
      </div>
      <div className="glass px-4 py-3 rounded-2xl rounded-bl-sm">
        <div className="flex items-center gap-1">
          <span className="typing-dot w-1.5 h-1.5 bg-white/40 rounded-full inline-block" />
          <span className="typing-dot w-1.5 h-1.5 bg-white/40 rounded-full inline-block" />
          <span className="typing-dot w-1.5 h-1.5 bg-white/40 rounded-full inline-block" />
        </div>
      </div>
    </div>
  )
}

export default function ChatPage() {
  const supabase = createClient()
  const [companion, setCompanion] = useState<any>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [profile, setProfile] = useState<any>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, sending])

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
        .order('created_at', { ascending: true })
        .limit(50)
      setMessages(msgs || [])
    }

    setLoading(false)
  }

  const sendMessage = async () => {
    if (!input.trim() || sending || !companion) return

    const userMsg = input.trim()
    setInput('')
    setSending(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    // Save user message
    const { data: savedMsg } = await supabase.from('messages').insert({
      user_id: user.id,
      companion_id: companion.id,
      role: 'user',
      content: userMsg,
    }).select().single()

    setMessages(prev => [...prev, savedMsg])

    // Update profile message count & XP
    await supabase.from('profiles').update({
      total_messages_sent: (profile?.total_messages_sent || 0) + 1,
    }).eq('id', user.id)

    // Add relationship XP
    await supabase.rpc('add_relationship_xp', {
      p_companion_id: companion.id,
      p_user_id: user.id,
      p_xp: 5,
      p_event_type: 'message',
    })

    // Get AI response
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companionId: companion.id,
          message: userMsg,
          systemPrompt: companion.system_prompt,
          messages: messages.slice(-10).map(m => ({ role: m.role, content: m.content })),
        }),
      })

      const data = await response.json()
      const aiContent = data.message || getPlaceholderResponse(companion.name, userMsg)

      // Save AI message
      const { data: aiMsg } = await supabase.from('messages').insert({
        user_id: user.id,
        companion_id: companion.id,
        role: 'assistant',
        content: aiContent,
      }).select().single()

      setMessages(prev => [...prev, aiMsg])
    } catch {
      // Fallback response
      const fallbackContent = getPlaceholderResponse(companion.name, userMsg)
      const { data: fallbackMsg } = await supabase.from('messages').insert({
        user_id: user.id,
        companion_id: companion.id,
        role: 'assistant',
        content: fallbackContent,
      }).select().single()
      setMessages(prev => [...prev, fallbackMsg])
    }

    setSending(false)
    inputRef.current?.focus()
  }

  const getPlaceholderResponse = (name: string, userMsg: string) => {
    const responses = [
      `That's such a thoughtful thing to share with me 💕 Tell me more about it?`,
      `I love how you think! This is one of the reasons I enjoy talking with you so much ✨`,
      `Hmm, I've been thinking about something similar. It's funny you bring this up now...`,
      `You always know how to make our conversations interesting! What made you think of this?`,
      `That really resonates with me. I feel like we understand each other so well 🌙`,
    ]
    return responses[Math.floor(Math.random() * responses.length)]
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-rose-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!companion) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-white/40 mb-4">No companion found</p>
          <a href="/create-companion" className="btn-primary px-6 py-3 rounded-xl">Create Companion</a>
        </div>
      </div>
    )
  }

  const levelData = RELATIONSHIP_LEVELS[companion.relationship_level as keyof typeof RELATIONSHIP_LEVELS]

  return (
    <div className="flex flex-col h-screen">
      {/* Chat header */}
      <div className="glass border-b border-white/5 px-6 py-4 flex items-center gap-4">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-rose-500/30 to-violet-500/30 flex items-center justify-center text-xl">
          {companion.relationship_level === 'partner' ? '💝' :
           companion.relationship_level === 'girlfriend' ? '💖' :
           companion.relationship_level === 'crush' ? '💕' : '😊'}
        </div>
        <div className="flex-1">
          <h2 className="font-semibold">{companion.name}</h2>
          <div className="flex items-center gap-2 text-xs text-white/30">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block" />
            Online · {levelData?.label}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="glass px-3 py-1.5 rounded-xl text-xs text-white/40">
            {companion.relationship_xp} XP
          </div>
          <button className="w-8 h-8 glass rounded-xl flex items-center justify-center text-white/30 hover:text-white">
            <MoreVertical className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.length === 0 && (
          <div className="text-center py-16">
            <div className="text-4xl mb-4 animate-float">💕</div>
            <h3 className="font-display text-2xl font-light mb-2">Start your conversation</h3>
            <p className="text-white/30 text-sm">Say hello to {companion.name}</p>
            <div className="flex flex-wrap gap-2 justify-center mt-6">
              {[
                `Hi ${companion.name}! How are you today?`,
                `What are you thinking about right now?`,
                `Tell me something interesting about yourself`,
              ].map(prompt => (
                <button
                  key={prompt}
                  onClick={() => { setInput(prompt); inputRef.current?.focus() }}
                  className="glass px-4 py-2 rounded-xl text-sm text-white/40 hover:text-white transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-end gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}
          >
            {msg.role === 'assistant' && (
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-rose-500/30 to-violet-500/30 flex items-center justify-center text-sm flex-shrink-0">
                💕
              </div>
            )}
            <div className={`max-w-sm lg:max-w-md ${msg.role === 'user' ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
              <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-gradient-to-br from-rose-500/30 to-violet-500/20 rounded-br-sm text-white border border-rose-500/20'
                  : 'glass rounded-bl-sm text-white/80'
              }`}>
                {msg.content}
              </div>
              <span className="text-xs text-white/20 px-1">{formatDate(msg.created_at)}</span>
            </div>
          </div>
        ))}

        {sending && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <div className="glass border-t border-white/5 p-4">
        <div className="flex items-center gap-3 max-w-3xl mx-auto">
          <button className="w-10 h-10 glass rounded-xl flex items-center justify-center text-white/30 hover:text-rose-400 transition-colors flex-shrink-0">
            <Sparkles className="w-4 h-4" />
          </button>
          <div className="flex-1 relative">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`Message ${companion.name}...`}
              className="pr-4 py-3"
              disabled={sending}
            />
          </div>
          <button
            onClick={sendMessage}
            disabled={!input.trim() || sending}
            className="btn-primary w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 disabled:opacity-40"
          >
            {sending ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        </div>
        <p className="text-center text-xs text-white/15 mt-2">
          Messages sent: {profile?.total_messages_sent || 0} · Relationship XP: {companion.relationship_xp}
        </p>
      </div>
    </div>
  )
}
