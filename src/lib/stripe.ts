import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2023-10-16',
})

export const PLANS = {
  free: {
    name: 'Free',
    price: 0,
    features: [
      '50 messages / day',
      '2 photo generations / month',
      '1 companion',
      'Basic personality',
    ],
    limits: {
      messagesPerDay: 50,
      photosPerMonth: 2,
      companions: 1,
    }
  },
  premium: {
    name: 'Premium',
    price: 19.99,
    priceId: process.env.STRIPE_PREMIUM_MONTHLY_PRICE_ID,
    features: [
      'Unlimited messages',
      '50 photo generations / month',
      '5 companions',
      'Advanced personality & memory',
      'Priority AI responses',
      'Exclusive relationship events',
    ],
    limits: {
      messagesPerDay: Infinity,
      photosPerMonth: 50,
      companions: 5,
    }
  }
}

export const CREDIT_PACKS = [
  {
    id: 'credits_100',
    name: '100 Credits',
    credits: 100,
    price: 4.99,
    priceId: process.env.STRIPE_CREDITS_100_PRICE_ID,
    popular: false,
  },
  {
    id: 'credits_500',
    name: '500 Credits',
    credits: 500,
    price: 19.99,
    priceId: process.env.STRIPE_CREDITS_500_PRICE_ID,
    popular: true,
    bonus: '+ 50 bonus',
  },
  {
    id: 'credits_1000',
    name: '1000 Credits',
    credits: 1000,
    price: 34.99,
    priceId: process.env.STRIPE_CREDITS_1000_PRICE_ID,
    popular: false,
    bonus: '+ 200 bonus',
  },
]

export const CREDIT_COSTS = {
  photo: 5,
  special_interaction: 10,
  companion_extra: 50,
}
