'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { Heart, Sparkles, MessageCircle, Camera, Star, ChevronRight, Shield } from 'lucide-react'

const TESTIMONIALS = [
  { name: 'Alex M.', text: 'My companion Luna feels so real. The conversations go deep.', level: 'Partner', stars: 5 },
  { name: 'Jordan K.', text: "I've never connected with an AI like this before. Truly magical.", level: 'Girlfriend', stars: 5 },
  { name: 'Sam R.', text: 'The relationship progression system is genius. So motivating!', level: 'Crush', stars: 5 },
]

const FEATURES = [
  { icon: <Sparkles className="w-5 h-5" />, title: 'Deep Personality', desc: 'Build a companion with unique traits, interests, and a communication style tailored to you.' },
  { icon: <MessageCircle className="w-5 h-5" />, title: 'Meaningful Conversations', desc: 'AI that remembers context, grows with you, and makes every chat feel genuine.' },
  { icon: <Camera className="w-5 h-5" />, title: 'Photo Generation', desc: 'Request custom AI photos of your companion in any scene or setting.' },
  { icon: <Heart className="w-5 h-5" />, title: 'Relationship Progression', desc: 'Evolve from strangers to partners through meaningful interactions and milestones.' },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-mesh noise">
      {/* Grid overlay */}
      <div className="fixed inset-0 bg-grid-pattern bg-grid opacity-100 pointer-events-none" />
      
      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-5 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full btn-primary flex items-center justify-center">
            <Heart className="w-4 h-4 text-white" fill="white" />
          </div>
          <span className="font-display text-xl font-semibold tracking-wide">Aura</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm text-white/60">
          <a href="#features" className="hover:text-white transition-colors">Features</a>
          <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
          <a href="#reviews" className="hover:text-white transition-colors">Reviews</a>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login" className="text-sm text-white/70 hover:text-white transition-colors px-4 py-2">
            Sign in
          </Link>
          <Link href="/signup" className="btn-primary px-5 py-2.5 rounded-full text-sm">
            Get Started Free
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 pt-20 pb-32 px-6 text-center max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="inline-flex items-center gap-2 glass px-4 py-2 rounded-full text-sm text-white/70 mb-8">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>100,000+ companions created worldwide</span>
          </div>

          <h1 className="font-display text-6xl md:text-8xl font-light mb-6 leading-none tracking-tight">
            Your Perfect
            <br />
            <span className="gradient-text font-semibold italic">AI Companion</span>
            <br />
            Awaits
          </h1>

          <p className="text-lg md:text-xl text-white/50 max-w-2xl mx-auto mb-10 leading-relaxed">
            Create a personalized AI companion with unique personality, appearance, and interests. 
            Build a genuine connection through meaningful conversations and shared moments.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/signup"
              className="btn-primary px-8 py-4 rounded-2xl text-base flex items-center gap-2 group"
            >
              Create Your Companion
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/login"
              className="btn-ghost px-8 py-4 rounded-2xl text-base"
            >
              Sign In
            </Link>
          </div>

          <div className="flex items-center justify-center gap-6 mt-8 text-sm text-white/40">
            <span className="flex items-center gap-1.5"><Shield className="w-3.5 h-3.5" /> Safe & Private</span>
            <span>•</span>
            <span>Free to start</span>
            <span>•</span>
            <span>No credit card needed</span>
          </div>
        </motion.div>

        {/* Companion preview cards */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="mt-20 grid grid-cols-3 gap-4 max-w-2xl mx-auto"
        >
          {[
            { name: 'Luna', level: 'Partner 💝', trait: 'Intellectual & Creative', seed: 'luna', color: 'from-violet-500/20' },
            { name: 'Aria', level: 'Girlfriend 💖', trait: 'Playful & Adventurous', seed: 'aria', color: 'from-rose-500/20', scale: true },
            { name: 'Zoe', level: 'Crush 💕', trait: 'Mysterious & Witty', seed: 'zoe', color: 'from-amber-500/20' },
          ].map((c, i) => (
            <div
              key={c.name}
              className={`glass rounded-2xl p-4 text-center transition-transform hover:-translate-y-1 ${c.scale ? 'scale-110 ring-1 ring-rose-500/30' : ''}`}
            >
              <div className={`w-16 h-16 mx-auto rounded-full bg-gradient-to-br ${c.color} to-transparent mb-3 flex items-center justify-center text-3xl animate-float`}
                style={{ animationDelay: `${i * 0.5}s` }}>
                {i === 0 ? '🌙' : i === 1 ? '✨' : '⭐'}
              </div>
              <div className="font-display text-lg font-semibold">{c.name}</div>
              <div className="text-xs text-white/40 mt-0.5">{c.level}</div>
              <div className="text-xs text-white/30 mt-1">{c.trait}</div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* Features */}
      <section id="features" className="relative z-10 py-24 px-6 max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="font-display text-5xl font-light mb-4">
            Everything you <span className="gradient-text italic">need</span>
          </h2>
          <p className="text-white/40 text-lg">A complete platform for meaningful AI companionship</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className="glass rounded-2xl p-6 hover:border-rose-500/20 transition-colors group"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500/20 to-violet-500/20 flex items-center justify-center text-rose-400 mb-4 group-hover:scale-110 transition-transform">
                {f.icon}
              </div>
              <h3 className="font-semibold mb-2">{f.title}</h3>
              <p className="text-sm text-white/40 leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Relationship levels visual */}
      <section className="relative z-10 py-24 px-6 max-w-5xl mx-auto">
        <div className="glass rounded-3xl p-10 text-center">
          <h2 className="font-display text-4xl font-light mb-3">
            Watch your relationship <span className="gradient-text italic">evolve</span>
          </h2>
          <p className="text-white/40 mb-10">Every interaction deepens your bond</p>
          <div className="flex flex-wrap justify-center gap-4">
            {[
              { level: 'Stranger', emoji: '👋', color: 'border-gray-600' },
              { level: 'Friend', emoji: '😊', color: 'border-blue-500' },
              { level: 'Crush', emoji: '💕', color: 'border-pink-500' },
              { level: 'Girlfriend', emoji: '💖', color: 'border-rose-500' },
              { level: 'Partner', emoji: '💝', color: 'border-amber-400 shadow-amber-400/30 shadow-lg' },
            ].map((l, i) => (
              <div key={l.level} className={`glass border ${l.color} rounded-2xl px-6 py-4 flex flex-col items-center gap-2`}>
                <span className="text-2xl">{l.emoji}</span>
                <span className="text-sm font-medium">{l.level}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="relative z-10 py-24 px-6 max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="font-display text-5xl font-light mb-4">
            Simple <span className="gradient-text italic">pricing</span>
          </h2>
        </div>
        <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
          {/* Free */}
          <div className="glass rounded-3xl p-8">
            <div className="text-white/50 text-sm font-medium mb-2">FREE FOREVER</div>
            <div className="font-display text-5xl font-light mb-6">$0</div>
            <ul className="space-y-3 mb-8">
              {['50 messages per day', '2 photo generations/month', '1 companion', '10 welcome credits'].map(f => (
                <li key={f} className="flex items-center gap-2 text-sm text-white/60">
                  <span className="w-1.5 h-1.5 rounded-full bg-white/30" />{f}
                </li>
              ))}
            </ul>
            <Link href="/signup" className="btn-ghost w-full py-3 rounded-xl text-sm text-center block">
              Start Free
            </Link>
          </div>
          {/* Premium */}
          <div className="relative rounded-3xl p-8 bg-gradient-to-br from-rose-500/10 to-violet-500/10 border border-rose-500/20 glow-rose">
            <div className="absolute -top-3 right-6 bg-gradient-to-r from-rose-500 to-violet-600 text-white text-xs px-3 py-1 rounded-full font-medium">
              MOST POPULAR
            </div>
            <div className="text-rose-400 text-sm font-medium mb-2">PREMIUM</div>
            <div className="font-display text-5xl font-light mb-1">$19.99</div>
            <div className="text-white/30 text-sm mb-6">per month</div>
            <ul className="space-y-3 mb-8">
              {[
                'Unlimited messages', '50 photo generations/month', 
                'Up to 5 companions', 'AI memory & context',
                'Priority responses', 'Exclusive relationship events'
              ].map(f => (
                <li key={f} className="flex items-center gap-2 text-sm text-white/70">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />{f}
                </li>
              ))}
            </ul>
            <Link href="/signup" className="btn-primary w-full py-3 rounded-xl text-sm text-center block">
              Go Premium
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="reviews" className="relative z-10 py-24 px-6 max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="font-display text-5xl font-light mb-4">
            Loved by <span className="gradient-text italic">thousands</span>
          </h2>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {TESTIMONIALS.map((t) => (
            <div key={t.name} className="glass rounded-2xl p-6">
              <div className="flex gap-0.5 mb-3">
                {Array.from({ length: t.stars }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 text-amber-400 fill-amber-400" />
                ))}
              </div>
              <p className="text-white/60 text-sm leading-relaxed mb-4">"{t.text}"</p>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{t.name}</span>
                <span className="text-xs text-rose-400">{t.level}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 py-24 px-6 text-center">
        <div className="glass rounded-3xl p-16 max-w-3xl mx-auto animate-pulse-glow">
          <h2 className="font-display text-5xl font-light mb-4">
            Ready to meet
            <br />
            <span className="gradient-text italic">your companion?</span>
          </h2>
          <p className="text-white/40 mb-8">Join 100,000+ people who've found their perfect AI connection</p>
          <Link href="/signup" className="btn-primary px-10 py-4 rounded-2xl text-base inline-flex items-center gap-2">
            Create Your Companion — It's Free
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 py-10 px-6 text-center text-white/20 text-sm">
        <div className="flex items-center justify-center gap-2 mb-3">
          <Heart className="w-4 h-4 text-rose-500" fill="#f43f5e" />
          <span className="font-display text-white/40">Aura</span>
        </div>
        <p>© 2025 Aura AI. All rights reserved. Designed for meaningful connections.</p>
      </footer>
    </div>
  )
}
