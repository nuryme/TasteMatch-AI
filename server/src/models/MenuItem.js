import mongoose from 'mongoose'

export const ALLERGENS = ['peanuts', 'dairy', 'eggs', 'seafood', 'gluten', 'soy']
export const DIET_TAGS = ['vegetarian', 'vegan', 'halal', 'gluten-free', 'high-protein', 'low-calorie']
export const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack', 'dessert', 'drinks']

const menuItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  description: String,
  categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
  price: { type: Number, required: true },
  images: [String],
  ingredients: [String],
  allergens: [{ type: String, enum: ALLERGENS }],
  spiceLevel: { type: Number, min: 0, max: 3, default: 0 },
  calories: Number,
  proteinGrams: Number,
  dietTags: { type: [{ type: String, enum: DIET_TAGS }], index: true },
  mealTypes: [{ type: String, enum: MEAL_TYPES }],
  isAvailable: { type: Boolean, default: true },
  isSignature: { type: Boolean, default: false },
  isChefsPick: { type: Boolean, default: false },
  isSeasonal: { type: Boolean, default: false },
  customizations: [{ name: String, options: [{ label: String, priceDelta: Number }] }],
  stats: {
    totalOrdered: { type: Number, default: 0 },
    avgRating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
  },
  createdAt: { type: Date, default: Date.now },
})

menuItemSchema.index({ name: 'text', description: 'text', ingredients: 'text' })

export default mongoose.model('MenuItem', menuItemSchema)
