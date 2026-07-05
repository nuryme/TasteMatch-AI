import crypto from 'node:crypto'
import { Type } from '@google/genai'
import { genai, GEMINI_MODEL } from '../config/gemini.js'
import MenuItem from '../models/MenuItem.js'
import Category from '../models/Category.js'
import Review from '../models/Review.js'
import AiCache from '../models/AiCache.js'
import { getSettings } from './settings.service.js'

const DAY = 24 * 60 * 60 * 1000
const WEEK = 7 * DAY

function cacheKey(feature, input, menuVersion) {
  return crypto.createHash('sha256').update(`${feature}:${JSON.stringify(input)}:${menuVersion}`).digest('hex')
}

async function getCache(key) {
  const hit = await AiCache.findOne({ key })
  return hit?.response
}

async function setCache(key, feature, response, menuVersion, ttlMs) {
  await AiCache.findOneAndUpdate(
    { key },
    { key, feature, response, menuVersion, expiresAt: new Date(Date.now() + ttlMs) },
    { upsert: true },
  )
}

async function menuContext() {
  const categories = await Category.find({})
  const categoryName = new Map(categories.map((c) => [String(c._id), c.name]))
  const items = await MenuItem.find({ isAvailable: true })
  return items.map((i) => ({
    id: String(i._id),
    name: i.name,
    category: categoryName.get(String(i.categoryId)) || '',
    price: i.price,
    spiceLevel: i.spiceLevel,
    dietTags: i.dietTags || [],
    allergens: i.allergens || [],
    mealTypes: i.mealTypes || [],
    calories: i.calories,
    flags: [i.isSignature && 'signature', i.isChefsPick && "chef's pick", i.isSeasonal && 'seasonal'].filter(Boolean),
    description: (i.description || '').slice(0, 90),
  }))
}

function withoutAllergens(items, allergies = []) {
  if (!allergies.length) return items
  return items.filter((i) => !i.allergens.some((a) => allergies.includes(a)))
}

async function generateJson(prompt, schema) {
  const response = await genai.models.generateContent({
    model: GEMINI_MODEL,
    contents: prompt,
    config: { responseMimeType: 'application/json', responseSchema: schema },
  })
  return JSON.parse(response.text)
}

// ---------- recommend ----------

const recommendSchema = {
  type: Type.OBJECT,
  properties: {
    picks: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: { id: { type: Type.STRING }, reason: { type: Type.STRING } },
        required: ['id', 'reason'],
      },
    },
  },
  required: ['picks'],
}

function ruleBasedRecommend(items, { spiceLevel, budget, mealType, healthGoals = [], allergies = [] }) {
  let candidates = withoutAllergens(items, allergies)
  if (mealType) candidates = candidates.filter((i) => i.mealTypes.includes(mealType))
  if (spiceLevel !== undefined) candidates = candidates.filter((i) => i.spiceLevel <= spiceLevel)
  if (budget) candidates = candidates.filter((i) => i.price <= budget)
  if (healthGoals.length) candidates = candidates.filter((i) => healthGoals.some((g) => i.dietTags.includes(g)))
  return candidates.slice(0, 3).map((i) => ({ id: i.id, reason: 'A great match for your preferences.' }))
}

function buildRecommendPrompt(items, input, aiRules) {
  return `You are a warm, knowledgeable menu expert at Saffron House, a halal-friendly fusion restaurant.
${aiRules ? `Owner notes: ${aiRules}` : ''}
Menu (JSON): ${JSON.stringify(items)}
Customer preferences: craving="${input.craving || ''}", max spice level=${input.spiceLevel ?? 'any'}, budget=$${input.budget ?? 'any'}, meal type=${input.mealType || 'any'}, health goals=${(input.healthGoals || []).join(', ') || 'none'}, allergies to avoid=${(input.allergies || []).join(', ') || 'none'}.
NEVER recommend items containing the customer's allergens. Stay within budget if given. Prefer signature/chef's pick items when relevant.
Recommend exactly 3 dishes as JSON {"picks":[{"id": "<menuItemId>", "reason": "warm, specific reason under 120 characters"}]}.`
}

export async function recommend(input) {
  const settings = await getSettings()
  const key = cacheKey('recommend', input, settings.menuVersion)
  const cached = await getCache(key)
  if (cached) return cached

  const items = await menuContext()
  let outcome
  if (!settings.aiEnabled) {
    outcome = { picks: ruleBasedRecommend(items, input), source: 'rules' }
  } else {
    try {
      const parsed = await generateJson(buildRecommendPrompt(items, input, settings.aiRules), recommendSchema)
      outcome = { picks: parsed.picks, source: 'ai' }
    } catch {
      outcome = { picks: ruleBasedRecommend(items, input), source: 'rules' }
    }
  }

  const byId = new Map(items.map((i) => [i.id, i]))
  const allergies = input.allergies || []
  let picks = outcome.picks
    .map((p) => ({ ...p, item: byId.get(p.id) }))
    .filter((p) => p.item && !p.item.allergens.some((a) => allergies.includes(a)))
  if (input.budget) picks = picks.filter((p) => p.item.price <= input.budget)
  picks = picks.slice(0, 3)

  if (picks.length < 3) {
    const fillers = ruleBasedRecommend(items, input).filter((f) => !picks.some((p) => p.id === f.id))
    for (const f of fillers) {
      if (picks.length >= 3) break
      picks.push({ ...f, item: byId.get(f.id) })
    }
  }

  const final = {
    picks: picks.map((p) => ({ menuItemId: p.id, reason: p.reason })),
    total: picks.reduce((sum, p) => sum + (p.item?.price || 0), 0),
    source: outcome.source,
  }

  await setCache(key, 'recommend', final, settings.menuVersion, DAY)
  return final
}

// ---------- search ----------

const searchSchema = {
  type: Type.OBJECT,
  properties: {
    matchIds: { type: Type.ARRAY, items: { type: Type.STRING } },
    interpretation: { type: Type.STRING },
  },
  required: ['matchIds', 'interpretation'],
}

function ruleBasedSearch(items, query) {
  const q = query.toLowerCase()
  const matches = items.filter((i) => `${i.name} ${i.description} ${i.dietTags.join(' ')}`.toLowerCase().includes(q))
  return { matchIds: matches.map((i) => i.id), interpretation: `Dishes matching "${query}"` }
}

export async function search({ query }) {
  const settings = await getSettings()
  const key = cacheKey('search', { query }, settings.menuVersion)
  const cached = await getCache(key)
  if (cached) return cached

  const items = await menuContext()
  let outcome
  if (!settings.aiEnabled) {
    outcome = { ...ruleBasedSearch(items, query), source: 'rules' }
  } else {
    try {
      const prompt = `Menu (JSON): ${JSON.stringify(items)}
Customer search: "${query}"
Return the ids of matching available dishes and a one-line interpretation of what they're looking for, as JSON {"matchIds": ["..."], "interpretation": "..."}.`
      const parsed = await generateJson(prompt, searchSchema)
      outcome = { ...parsed, source: 'ai' }
    } catch {
      outcome = { ...ruleBasedSearch(items, query), source: 'rules' }
    }
  }

  const availableIds = new Set(items.map((i) => i.id))
  const final = {
    matchIds: outcome.matchIds.filter((id) => availableIds.has(id)),
    interpretation: outcome.interpretation,
    source: outcome.source,
  }
  await setCache(key, 'search', final, settings.menuVersion, DAY)
  return final
}

// ---------- upsell ----------

const upsellSchema = {
  type: Type.OBJECT,
  properties: {
    picks: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: { id: { type: Type.STRING }, hook: { type: Type.STRING } },
        required: ['id', 'hook'],
      },
    },
  },
  required: ['picks'],
}

function ruleBasedUpsell(items, baseItem) {
  return items
    .filter((i) => i.id !== baseItem.id && i.category !== baseItem.category)
    .sort((a, b) => (b.flags.length || 0) - (a.flags.length || 0))
    .slice(0, 3)
    .map((i) => ({ id: i.id, hook: `Pairs perfectly with ${baseItem.name}.` }))
}

export async function upsell(menuItemId) {
  const settings = await getSettings()
  const key = cacheKey('upsell', { menuItemId }, settings.menuVersion)
  const cached = await getCache(key)
  if (cached) return cached

  const items = await menuContext()
  const baseItem = items.find((i) => i.id === menuItemId)
  if (!baseItem) return { picks: [], source: 'rules' }

  let outcome
  if (!settings.aiEnabled) {
    outcome = { picks: ruleBasedUpsell(items, baseItem), source: 'rules' }
  } else {
    try {
      const prompt = `Menu (JSON): ${JSON.stringify(items)}
Customer just added "${baseItem.name}" (${baseItem.category}) to their order.
Suggest 3 complementary items from OTHER categories (ideally a side, a drink, a dessert) with a one-line hook each, as JSON {"picks":[{"id":"...", "hook":"..."}]}.`
      const parsed = await generateJson(prompt, upsellSchema)
      outcome = { picks: parsed.picks, source: 'ai' }
    } catch {
      outcome = { picks: ruleBasedUpsell(items, baseItem), source: 'rules' }
    }
  }

  await setCache(key, 'upsell', outcome, settings.menuVersion, WEEK)
  return outcome
}

// ---------- home recommendation ----------

const homeRecSchema = {
  type: Type.OBJECT,
  properties: { id: { type: Type.STRING }, message: { type: Type.STRING } },
  required: ['id', 'message'],
}

function ruleBasedHomeRec(items) {
  const fallback = items.find((i) => i.flags.includes('signature')) || items[0]
  return fallback ? { menuItemId: fallback.id, message: `Try our ${fallback.name} today.`, source: 'rules' } : null
}

export async function homeRecommendation(user) {
  const settings = await getSettings()
  const key = cacheKey('recommend', { home: String(user._id) }, settings.menuVersion)
  const cached = await getCache(key)
  if (cached) return cached

  const items = await menuContext()
  const lastItems = user.lastOrderSummary?.itemNames || []

  let result
  if (!settings.aiEnabled || lastItems.length === 0) {
    result = ruleBasedHomeRec(items)
  } else {
    try {
      const prompt = `Menu (JSON): ${JSON.stringify(items)}
This returning customer last ordered: ${lastItems.join(', ')}.
Suggest ONE dish they haven't had that they'd likely enjoy next, as JSON {"id": "<menuItemId>", "message": "short, warm one-line suggestion under 100 characters"}.`
      const parsed = await generateJson(prompt, homeRecSchema)
      result = { menuItemId: parsed.id, message: parsed.message, source: 'ai' }
    } catch {
      result = ruleBasedHomeRec(items)
    }
  }

  if (result) await setCache(key, 'recommend', result, settings.menuVersion, DAY)
  return result
}

// ---------- review summary ----------

const reviewSummarySchema = {
  type: Type.OBJECT,
  properties: {
    loves: { type: Type.ARRAY, items: { type: Type.STRING } },
    complaint: { type: Type.STRING, nullable: true },
  },
  required: ['loves'],
}

function ruleBasedReviewSummary(reviews) {
  if (reviews.length === 0) return null
  const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
  return { loves: [`Rated ${avg.toFixed(1)}/5 by ${reviews.length} customers`], complaint: null, source: 'rules' }
}

export async function reviewSummary(menuItemId) {
  const reviews = await Review.find({ menuItemId, isApproved: true }).sort({ createdAt: -1 }).limit(50)
  if (reviews.length === 0) return null

  const settings = await getSettings()
  const key = cacheKey('reviewSummary', { menuItemId, count: reviews.length }, settings.menuVersion)
  const cached = await getCache(key)
  if (cached) return cached

  let result
  if (!settings.aiEnabled) {
    result = ruleBasedReviewSummary(reviews)
  } else {
    try {
      const prompt = `Here are up to 50 recent customer reviews for one dish (JSON array of {rating, text}): ${JSON.stringify(
        reviews.map((r) => ({ rating: r.rating, text: r.text })),
      )}
Summarize what customers love in up to 3 short phrases, and one common complaint if there is a recurring one (or null), as JSON {"loves": ["...", "...", "..."], "complaint": "..." | null}.`
      const parsed = await generateJson(prompt, reviewSummarySchema)
      result = { loves: parsed.loves, complaint: parsed.complaint ?? null, source: 'ai' }
    } catch {
      result = ruleBasedReviewSummary(reviews)
    }
  }

  await setCache(key, 'reviewSummary', result, settings.menuVersion, WEEK)
  return result
}
