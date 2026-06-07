import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ar } from '@/i18n/ar'
import { COMMON_TESTS } from '@/mock/data'

export function TestsEditor({
  value,
  onChange,
}: {
  value: string[]
  onChange: (next: string[]) => void
}) {
  const [draft, setDraft] = useState('')

  const add = (test: string) => {
    const t = test.trim()
    if (!t || value.includes(t)) return
    onChange([...value, t])
    setDraft('')
  }
  const remove = (test: string) => onChange(value.filter((t) => t !== test))

  const suggestions = COMMON_TESTS.filter((t) => !value.includes(t))

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              add(draft)
            }
          }}
          placeholder={ar.fields.addTestPlaceholder}
        />
        <Button type="button" variant="secondary" onClick={() => add(draft)}>
          <Plus className="size-4" />
          {ar.common.add}
        </Button>
      </div>

      {value.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {value.map((t) => (
            <Badge key={t} variant="accent" className="ps-2.5 pe-1.5">
              {t}
              <button
                type="button"
                onClick={() => remove(t)}
                aria-label={`${ar.common.remove} ${t}`}
                className="rounded-full p-0.5 hover:bg-black/10"
              >
                <X className="size-3.5" />
              </button>
            </Badge>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">{ar.common.none}</p>
      )}

      {suggestions.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-xs font-bold text-muted-foreground">اقتراحات سريعة</p>
          <div className="flex flex-wrap gap-1.5">
            {suggestions.slice(0, 8).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => add(t)}
                className="rounded-full border border-dashed border-border px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-primary hover:text-primary"
              >
                + {t}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
