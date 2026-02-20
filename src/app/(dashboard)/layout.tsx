'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Heart, LayoutDashboard, MessageCircle, Camera, Star, Settings, LogOut, Zap } from 'lucide-react'
import { createClient } from '@/lib/supabase'

const NAV_ITEMS = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/chat', icon: MessageCircle, label: 'Chat' },
  { href: '/gallery', icon: Camera, label: 'Gallery' },
  { href: '/subscription', icon: Star, label: 'Premium' },
  { href: '/settings', icon: Settings, label: 'Settings' },
]

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  return (
    <div className="min-h-screen bg-mesh flex">
      <div className="fixed inset-0 bg-grid-pattern bg-grid opacity-100 pointer-events-none" />

      {/* Sidebar */}
      <aside className="relative z-20 w-64 border-r border-white/5 flex flex-col py-6 px-4 fixed h-full">
        {/* Logo */}
        <Link href="/dashboard" className="flex items-center gap-2 px-2 mb-8">
          <div className="w-8 h-8 rounded-full btn-primary flex items-center justify-center">
            <Heart className="w-4 h-4 text-white" fill="white" />
          </div>
          <span className="font-display text-xl font-semibold">Aura</span>
        </Link>

        {/* Nav */}
        <nav className="flex-1 space-y-1">
          {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
            const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(href))
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${
                  active
                    ? 'bg-gradient-to-r from-rose-500/20 to-violet-500/10 text-white border border-rose-500/20'
                    : 'text-white/40 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
                {label === 'Premium' && (
                  <span className="ml-auto text-xs bg-gradient-to-r from-rose-500 to-violet-500 text-white px-1.5 py-0.5 rounded-full">
                    ✨
                  </span>
                )}
              </Link>
            )
          })}
        </nav>

        {/* Upgrade CTA */}
        <div className="glass rounded-2xl p-4 mb-4">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-4 h-4 text-amber-400" />
            <span className="text-sm font-medium">Go Premium</span>
          </div>
          <p className="text-xs text-white/30 mb-3">Unlock unlimited chats & photos</p>
          <Link href="/subscription" className="btn-primary w-full py-2 rounded-lg text-xs text-center block">
            Upgrade Now
          </Link>
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-white/30 hover:text-white hover:bg-white/5 transition-all w-full"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </aside>

      {/* Main */}
      <main className="relative z-10 ml-64 flex-1 min-h-screen">
        {children}
      </main>
    </div>
  )
}
