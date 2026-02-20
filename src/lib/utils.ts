import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const RELATIONSHIP_LEVELS = {
  stranger: { label: 'Stranger', emoji: '👋', xpRequired: 0, nextXp: 200, color: 'text-gray-400' },
  friend: { label: 'Friend', emoji: '😊', xpRequired: 200, nextXp: 800, color: 'text-blue-400' },
  crush: { label: 'Crush', emoji: '💕', xpRequired: 800, nextXp: 2000, color: 'text-pink-400' },
  girlfriend: { label: 'Girlfriend', emoji: '💖', xpRequired: 2000, nextXp: 5000, color: 'text-rose-400' },
  partner: { label: 'Partner', emoji: '💝', xpRequired: 5000, nextXp: Infinity, color: 'text-amber-400' },
}

export function getRelationshipProgress(xp: number, level: string) {
  const levelData = RELATIONSHIP_LEVELS[level as keyof typeof RELATIONSHIP_LEVELS]
  const nextLevel = Object.entries(RELATIONSHIP_LEVELS).find(([, v]) => v.xpRequired > levelData.xpRequired)
  
  if (!nextLevel) return { percent: 100, xpNeeded: 0 }
  
  const xpInLevel = xp - levelData.xpRequired
  const xpToNext = nextLevel[1].xpRequired - levelData.xpRequired
  const percent = Math.min(100, Math.round((xpInLevel / xpToNext) * 100))
  
  return { percent, xpNeeded: nextLevel[1].xpRequired - xp, nextLevelName: nextLevel[1].label }
}

export function getAvatarUrl(seed: string, style = 'adventurer') {
  return `https://api.dicebear.com/7.x/${style}/svg?seed=${seed}&backgroundColor=b6e3f4,c0aede,d1d4f9&backgroundType=gradientLinear`
}

export function formatDate(dateStr: string) {
  const date = new Date(dateStr)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const mins = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days < 7) return `${days}d ago`
  return date.toLocaleDateString()
}

export const PERSONALITY_TRAITS = [
  'Caring', 'Playful', 'Witty', 'Mysterious', 'Adventurous',
  'Intellectual', 'Creative', 'Empathetic', 'Confident', 'Gentle',
  'Passionate', 'Funny', 'Loyal', 'Spontaneous', 'Deep'
]

export const INTERESTS = [
  'Art & Design', 'Music', 'Movies', 'Books', 'Gaming',
  'Cooking', 'Travel', 'Fitness', 'Nature', 'Technology',
  'Philosophy', 'Fashion', 'Photography', 'Dance', 'Yoga',
  'Astrology', 'Science', 'Poetry', 'Sports', 'Anime'
]

export const APPEARANCE_OPTIONS = {
  hairColor: ['Black', 'Brown', 'Blonde', 'Red', 'Auburn', 'Silver', 'Pink', 'Blue'],
  hairStyle: ['Long & Straight', 'Long & Wavy', 'Short & Cute', 'Curly', 'Ponytail', 'Braids', 'Bob', 'Pixie Cut'],
  eyeColor: ['Brown', 'Blue', 'Green', 'Hazel', 'Gray', 'Amber', 'Violet'],
  skinTone: ['Fair', 'Light', 'Medium', 'Olive', 'Tan', 'Brown', 'Deep'],
  style: ['Casual Chic', 'Elegant', 'Sporty', 'Bohemian', 'Minimalist', 'Vintage', 'Edgy', 'Romantic']
}
