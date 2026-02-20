'use client'

import { useEffect, useState } from 'react'
import { User, Bell, Shield, Trash2, Save, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase'

export default function SettingsPage() {
  const supabase = createClient()
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [username, setUsername] = useState('')
  const [fullName, setFullName] = useState('')

  useEffect(() => { loadProfile() }, [])

  const loadProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
    setProfile(data)
    setUsername(data?.username || '')
    setFullName(data?.full_name || '')
    setLoading(false)
  }

  const saveProfile = async () => {
    setSaving(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    await supabase.from('profiles').update({
      username: username.trim() || null,
      full_name: fullName.trim() || null,
    }).eq('id', user.id)

    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="w-8 h-8 border-2 border-rose-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="p-8 max-w-2xl">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-light">Settings</h1>
        <p className="text-white/40 mt-1">Manage your account preferences</p>
      </div>

      {/* Profile section */}
      <div className="glass rounded-3xl p-7 mb-5">
        <div className="flex items-center gap-3 mb-6">
          <User className="w-5 h-5 text-white/40" />
          <h2 className="font-medium">Profile</h2>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm text-white/50 mb-2">Email</label>
            <input type="email" value={profile?.email || ''} disabled className="opacity-40 cursor-not-allowed" />
          </div>
          <div>
            <label className="block text-sm text-white/50 mb-2">Full Name</label>
            <input
              type="text"
              value={fullName}
              onChange={e => setFullName(e.target.value)}
              placeholder="Your name"
            />
          </div>
          <div>
            <label className="block text-sm text-white/50 mb-2">Username</label>
            <input
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="@username"
            />
          </div>

          <button
            onClick={saveProfile}
            disabled={saving}
            className="btn-primary px-5 py-2.5 rounded-xl text-sm flex items-center gap-2 disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {saved ? '✓ Saved!' : 'Save Changes'}
          </button>
        </div>
      </div>

      {/* Account info */}
      <div className="glass rounded-3xl p-7 mb-5">
        <div className="flex items-center gap-3 mb-6">
          <Shield className="w-5 h-5 text-white/40" />
          <h2 className="font-medium">Account</h2>
        </div>
        <div className="space-y-4 text-sm">
          <div className="flex justify-between items-center py-2 border-b border-white/5">
            <span className="text-white/40">Plan</span>
            <span className={profile?.plan === 'premium' ? 'text-amber-400 font-medium' : 'text-white/60'}>
              {profile?.plan === 'premium' ? '⭐ Premium' : 'Free'}
            </span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-white/5">
            <span className="text-white/40">Credits</span>
            <span className="text-white/60">{profile?.credits || 0}</span>
          </div>
          <div className="flex justify-between items-center py-2">
            <span className="text-white/40">Member since</span>
            <span className="text-white/60">
              {new Date(profile?.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </span>
          </div>
        </div>
      </div>

      {/* Danger zone */}
      <div className="glass rounded-3xl p-7 border border-red-500/10">
        <div className="flex items-center gap-3 mb-4">
          <Trash2 className="w-5 h-5 text-red-400/60" />
          <h2 className="font-medium text-red-400/60">Danger Zone</h2>
        </div>
        <p className="text-sm text-white/30 mb-4">
          Deleting your account is permanent and cannot be undone. All your companions, messages, and photos will be lost.
        </p>
        <button className="text-sm text-red-400/50 hover:text-red-400 transition-colors border border-red-500/20 hover:border-red-500/40 px-4 py-2 rounded-xl">
          Delete Account
        </button>
      </div>
    </div>
  )
}
