import Settings from '../models/Settings.js'

export async function getSettings() {
  return (await Settings.findOne()) || (await Settings.create({}))
}

// Every menu/category write calls this — invalidates the aiCache (see server/CLAUDE.md §7).
export async function bumpMenuVersion() {
  await Settings.findOneAndUpdate({}, { $inc: { menuVersion: 1 } }, { upsert: true })
}
