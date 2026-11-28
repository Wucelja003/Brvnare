import { useState } from 'react'
import { DatabaseZap } from 'lucide-react'
import { Button, Card } from './ui'
import { errorText, useToast } from './utils'
import { seedDefaults } from './data'

/** Prazna baza: jedan klik prenosi trenutne pakete i/ili modele sa sajta */
export default function SeedBanner({
  packages,
  models,
  onDone,
}: {
  packages: boolean
  models: boolean
  onDone: () => void
}) {
  const toast = useToast()
  const [loading, setLoading] = useState(false)
  const what = [packages && 'pakete i cene', models && 'modele kuća'].filter(Boolean).join(' i ')

  return (
    <Card className="mb-6 flex flex-col gap-4 border-[#e2a35c]/40 bg-[#fff8ec] p-5 sm:flex-row sm:items-center">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#e2a35c]/20 text-[#7a4a12]">
        <DatabaseZap className="h-5 w-5" />
      </span>
      <div className="flex-1">
        <p className="font-semibold text-brand-brown">Baza je još prazna</p>
        <p className="mt-0.5 text-sm leading-relaxed text-brand-brown/70">
          Sajt trenutno prikazuje ugrađene podatke. Prenesite {what} u bazu, pa ih odavde menjajte.
        </p>
      </div>
      <Button
        loading={loading}
        onClick={async () => {
          setLoading(true)
          try {
            await seedDefaults({ packages, models })
            toast('Podaci su preneti u bazu.')
            onDone()
          } catch (e) {
            toast(`Prenos nije uspeo: ${errorText(e)}`, 'error')
          } finally {
            setLoading(false)
          }
        }}
      >
        Prenesi podatke sa sajta
      </Button>
    </Card>
  )
}
