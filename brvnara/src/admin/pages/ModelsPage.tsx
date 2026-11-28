import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDown, ArrowUp, BedDouble, Eye, EyeOff, House, Pencil, Plus, Ruler, Trash2 } from 'lucide-react'
import type { ModelRow } from '../../lib/catalog'
import { modelCategories } from '../../data/houseModels'
import { Button, Card, ConfirmDialog, ErrorBox, PageHeader, Spinner } from '../ui'
import { buttonClass, errorText, useToast } from '../utils'
import { deleteModel, fetchModels, saveModelOrder, setModelPublished } from '../data'
import SeedBanner from '../SeedBanner'

const categoryLabel = (id: string) => modelCategories.find((c) => c.id === id)?.single ?? id

export default function ModelsPage() {
  const toast = useToast()
  const [rows, setRows] = useState<ModelRow[] | null>(null)
  const [error, setError] = useState('')
  const [toDelete, setToDelete] = useState<ModelRow | null>(null)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async () => {
    try {
      setRows(await fetchModels())
      setError('')
    } catch (e) {
      setError(errorText(e))
    }
  }, [])

  useEffect(() => {
    const t = window.setTimeout(load, 0)
    return () => clearTimeout(t)
  }, [load])

  const move = async (index: number, dir: -1 | 1) => {
    if (!rows) return
    const next = [...rows]
    const j = index + dir
    if (j < 0 || j >= next.length) return
    ;[next[index], next[j]] = [next[j], next[index]]
    setRows(next)
    try {
      await saveModelOrder(next)
    } catch (e) {
      toast(`Redosled nije sačuvan: ${errorText(e)}`, 'error')
      load()
    }
  }

  const togglePublished = async (row: ModelRow) => {
    try {
      await setModelPublished(row.id, !row.published)
      setRows((all) => all?.map((r) => (r.id === row.id ? { ...r, published: !row.published } : r)) ?? null)
      toast(row.published ? `„${row.name}" je sakriven sa sajta.` : `„${row.name}" je objavljen.`)
    } catch (e) {
      toast(`Izmena nije uspela: ${errorText(e)}`, 'error')
    }
  }

  return (
    <div>
      <PageHeader
        title="Modeli kuća"
        text="Modeli se prikazuju na stranici Modeli i u konfiguratoru, ovim redosledom. Sakriveni modeli se ne vide na sajtu."
        actions={
          <Link to="/admin/modeli/novi" className={buttonClass()}>
            <Plus className="h-4 w-4" />
            Novi model
          </Link>
        }
      />

      {error && <ErrorBox message={error} onRetry={load} />}
      {rows && rows.length === 0 && <SeedBanner packages={false} models onDone={load} />}

      {!rows && !error ? (
        <Spinner label="Učitavanje modela…" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {rows?.map((m, i) => (
            <Card key={m.id} className={`flex flex-col overflow-hidden ${m.published ? '' : 'opacity-70'}`}>
              <div className="relative aspect-[16/10] bg-brand-brown/[0.06]">
                {m.images[0] ? (
                  <img src={m.images[0]} alt={m.name} loading="lazy" className="h-full w-full object-cover" />
                ) : (
                  <div className="grid h-full place-items-center text-brand-brown/30">
                    <House className="h-10 w-10" />
                  </div>
                )}
                <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-brand-brown">
                  {categoryLabel(m.category)}
                </span>
                {!m.published && (
                  <span className="absolute right-3 top-3 rounded-full bg-[#2a1a0f]/75 px-2.5 py-1 text-[11px] font-bold text-white">
                    Sakriven
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate text-lg font-bold text-brand-brown">{m.name}</h3>
                    <p className="truncate text-sm text-brand-brown/60">{m.tagline || '—'}</p>
                  </div>
                  <div className="flex shrink-0 gap-0.5">
                    <button
                      type="button"
                      aria-label="Pomeri gore"
                      disabled={i === 0}
                      onClick={() => move(i, -1)}
                      className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-brand-brown/60 hover:bg-brand-brown/[0.07] disabled:cursor-default disabled:opacity-30"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Pomeri dole"
                      disabled={i === rows.length - 1}
                      onClick={() => move(i, 1)}
                      className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-brand-brown/60 hover:bg-brand-brown/[0.07] disabled:cursor-default disabled:opacity-30"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <div className="mt-3 flex gap-4 text-sm text-brand-brown/70">
                  <span className="flex items-center gap-1.5">
                    <Ruler className="h-4 w-4" />
                    {m.area} m²
                  </span>
                  <span className="flex items-center gap-1.5">
                    <BedDouble className="h-4 w-4" />
                    {m.bedrooms}
                  </span>
                  <span className="text-brand-brown/50">{m.images.length} slika</span>
                </div>
                <div className="mt-4 flex items-center gap-2 border-t border-brand-brown/8 pt-3">
                  <Link to={`/admin/modeli/${m.id}`} className={`${buttonClass('secondary')} flex-1`}>
                    <Pencil className="h-4 w-4" />
                    Izmeni
                  </Link>
                  <Button
                    variant="ghost"
                    aria-label={m.published ? 'Sakrij sa sajta' : 'Objavi na sajtu'}
                    title={m.published ? 'Sakrij sa sajta' : 'Objavi na sajtu'}
                    onClick={() => togglePublished(m)}
                    className="w-10 px-0"
                    icon={m.published ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                  />
                  <Button
                    variant="ghost"
                    aria-label="Obriši model"
                    title="Obriši model"
                    onClick={() => setToDelete(m)}
                    className="w-10 px-0 text-[#b4472f] hover:bg-[#b4472f]/10 hover:text-[#b4472f]"
                    icon={<Trash2 className="h-4 w-4" />}
                  />
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!toDelete}
        title="Obrisati model?"
        text={`Model „${toDelete?.name}" i njegove otpremljene slike biće trajno obrisani. Ako želite samo da ga sklonite sa sajta, koristite dugme za sakrivanje.`}
        loading={deleting}
        onClose={() => setToDelete(null)}
        onConfirm={async () => {
          if (!toDelete) return
          setDeleting(true)
          try {
            await deleteModel(toDelete)
            setRows((all) => all?.filter((r) => r.id !== toDelete.id) ?? null)
            toast('Model je obrisan.')
            setToDelete(null)
          } catch (e) {
            toast(`Brisanje nije uspelo: ${errorText(e)}`, 'error')
          } finally {
            setDeleting(false)
          }
        }}
      />
    </div>
  )
}
