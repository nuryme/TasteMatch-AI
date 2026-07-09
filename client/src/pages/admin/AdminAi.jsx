import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { useAdminSettings, useUpdateSettings, useClearAiCache } from '../../api/settings.js'
import { SkeletonRows } from '../../components/ui/Skeleton.jsx'

function Toggle({ label, checked, onChange }) {
  return (
    <label className="flex items-center justify-between border-b border-cream/10 py-3 text-cream/80">
      <span>{label}</span>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5" />
    </label>
  )
}

export default function AdminAi() {
  const { data: settings, isLoading } = useAdminSettings()
  const updateSettings = useUpdateSettings()
  const clearCache = useClearAiCache()
  const [aiRules, setAiRules] = useState('')
  const [cleared, setCleared] = useState(null)

  useEffect(() => {
    if (settings) setAiRules(settings.aiRules || '')
  }, [settings])

  if (isLoading || !settings) return <SkeletonRows count={6} className="h-12" />

  const toggle = (key) => (value) =>
    updateSettings.mutate({ [key]: value }, { onSuccess: () => toast.success('Settings saved') })

  return (
    <div className="max-w-xl">
      <h1 className="font-display text-3xl">AI Settings</h1>

      <div className="mt-6 rounded-xl border border-cream/10 bg-ink-soft p-5">
        <Toggle label="AI features enabled" checked={settings.aiEnabled} onChange={toggle('aiEnabled')} />
        <Toggle label="Highlight popular dishes" checked={settings.highlightPopular} onChange={toggle('highlightPopular')} />
        <Toggle
          label="Highlight chef's picks"
          checked={settings.highlightChefsPicks}
          onChange={toggle('highlightChefsPicks')}
        />
        <Toggle label="Highlight seasonal dishes" checked={settings.highlightSeasonal} onChange={toggle('highlightSeasonal')} />
      </div>

      <h2 className="mt-8 text-sm uppercase tracking-wide text-cream/50">Owner rules for the AI</h2>
      <p className="mt-1 text-xs text-cream/60">
        Free-text guidance injected into every recommendation/search prompt (e.g. "always suggest the soup in winter").
      </p>
      <textarea
        value={aiRules}
        onChange={(e) => setAiRules(e.target.value)}
        onBlur={() => updateSettings.mutate({ aiRules }, { onSuccess: () => toast.success('AI rules saved') })}
        rows={4}
        className="mt-3 w-full rounded-lg border border-cream/20 bg-ink-soft px-4 py-3 text-sm placeholder:text-cream/40"
      />

      <h2 className="mt-8 text-sm uppercase tracking-wide text-cream/50">Cache</h2>
      <button
        onClick={() =>
          clearCache.mutate(undefined, {
            onSuccess: (r) => {
              setCleared(r.deletedCount)
              toast.success(`Cleared ${r.deletedCount} cached responses`)
            },
          })
        }
        disabled={clearCache.isPending}
        className="mt-3 rounded-full border border-saffron px-5 py-2 text-sm text-saffron disabled:opacity-50"
      >
        {clearCache.isPending ? 'Clearing…' : 'Clear AI cache'}
      </button>
      {cleared !== null && <p className="mt-2 text-sm text-sage">Cleared {cleared} cached responses.</p>}
    </div>
  )
}
