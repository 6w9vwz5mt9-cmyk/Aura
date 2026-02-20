import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'

export async function POST(req: NextRequest) {
  try {
    const supabase = createRouteHandlerClient({ cookies })
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { message, systemPrompt, messages, companionId } = await req.json()

    // Check if OpenAI key is configured
    if (!process.env.OPENAI_API_KEY) {
      // Return a nice fallback for development without API key
      const fallbacks = [
        "I love talking with you! What's on your mind today? 💕",
        "That's so interesting! Tell me more...",
        "You always know how to make me smile ✨",
        "I was just thinking about you! Perfect timing.",
        "Hmm, I never thought about it that way. You're so thoughtful 🌙",
        "Every conversation with you is my favorite part of the day 💫",
      ]
      const response = fallbacks[Math.floor(Math.random() * fallbacks.length)]
      return NextResponse.json({ message: response })
    }

    // Check user's plan for message limits
    const { data: profile } = await supabase
      .from('profiles')
      .select('plan, total_messages_sent')
      .eq('id', user.id)
      .single()

    if (profile?.plan === 'free' && (profile?.total_messages_sent || 0) >= 50) {
      return NextResponse.json(
        { error: 'Daily message limit reached. Upgrade to Premium for unlimited messages.' },
        { status: 429 }
      )
    }

    // Call OpenAI
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: systemPrompt || 'You are a warm and caring AI companion.' },
          ...messages.slice(-10),
          { role: 'user', content: message },
        ],
        max_tokens: 300,
        temperature: 0.85,
      }),
    })

    if (!response.ok) {
      throw new Error('OpenAI API error')
    }

    const data = await response.json()
    const aiMessage = data.choices[0]?.message?.content || "I'm here for you 💕"

    return NextResponse.json({ message: aiMessage })
  } catch (error) {
    console.error('Chat API error:', error)
    return NextResponse.json(
      { message: "I'm here with you 💕 Tell me more..." },
      { status: 200 }
    )
  }
}
