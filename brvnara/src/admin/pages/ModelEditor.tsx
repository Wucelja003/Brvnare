import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ImagePlus, Link2, Loader2, Star, X } from 'lucide-react'
import type { ModelRow } from '../../lib/catalog'
import { modelCategories, type ModelCategory } from '../../data/houseModels'
import { Button, Card, ErrorBox, Field, LinesInput, Spinner, Toggle } from '../ui'
import { buttonClass, errorText, inputClass, slugify, useToast } from '../utils'
import { deleteModelImage, fetchModel, modelExists, saveModel, uploadModelImage } from '../data'

const EMPTY: ModelRow = {
  id: '',
  name: '',
  tagline: '',
  description: '',
  category: 'vikendica',
  area: 50,
  bedrooms: 1,
  bathrooms: 1,
  floors: 'Prizemlje',
  terrace: '',
  images: [],
  floor_plan: null,
  features: [],
  published: true,
  sort_order: 999,
}

export default function ModelEditor() {
  const { id = 'novi' } = useParams()
  const isNew = id === 'novi'
  const navigate = useNavigate()
  const toast = useToast()

  const [form, setForm] = useState<ModelRow | null>(isNew ? EMPTY : null)
  const [original, setOriginal] = useState<ModelRow | null>(null)
  const [slugTouched, setSlugTouched] = useState(false)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(0)
  const [urlInput, setUrlInput] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  const planRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isNew) return
    let alive = true
    fetchModel(id)
      .then((row) => {
        if (!alive) return
        if (!row) setError('Model nije pronađen.')
        else {
          setForm(row)
          setOriginal(row)
        }
      })
      .catch((e) => alive && setError(errorText(e)))
    return () => {
      alive = false
    }
  }, [id, isNew])

  if (error && !form) return <ErrorBox message={error} />
  if (!form) return <Spinner label="Učitavanje modela…" />

  const set = <K extends keyof ModelRow>(key: K, value: ModelRow[K]) =>
    setForm((f) => (f ? { ...f, [key]: value } : f))

  const onName = (name: string) =>
    setForm((f) => (f ? { ...f, name, id: isNew && !slugTouched ? slugify(name) : f.id } : f))

  const upload = async (files: FileList | null, target: 'images' | 'plan') => {
    if (!files?.length) return
    const list = Array.from(files)
    setUploading((n) => n + list.length)
    for (const file of list) {
      try {
        const url = await uploadModelImage(form.id || slugify(form.name), file)
        if (target === 'plan') set('floor_plan', url)
        else setForm((f) => (f ? { ...f, images: [...f.images, url] } : f))
      } catch (e) {
        toast(`„${file.name}" nije otpremljena: ${errorText(e)}`, 'error')
      } finally {
        setUploading((n) => n - 1)
      }
    }
  }

  const moveImage = (i: number, dir: -1 | 1) => {
    const next = [...form.images]
    const j = i + dir
    if (j < 0 || j >= next.length) return
    ;[next[i], next[j]] = [next[j], next[i]]
    set('images', next)
  }

  const save = async () => {
    const problems = [
      !form.name.trim() && 'Unesite naziv modela.',
      !/^[a-z0-9-]+$/.test(form.id) && 'ID sme da sadrži samo mala slova, brojeve i crtice.',
      !(form.area > 0) && 'Kvadratura mora biti veća od 0.',
    ].filter(Boolean)
    if (problems.length) {
      toast(problems[0] as string, 'error')
      return
    }
    setSaving(true)
    try {
      if (isNew && (await modelExists(form.id))) {
        toast(`Model sa ID-jem „${form.id}" već postoji — izaberite drugi.`, 'error')
        return
      }
      await saveModel({ ...form, name: form.name.trim() })
      // Slike koje su uklonjene iz modela brišu se iz skladišta
      if (original) {
        const keep = new Set([...form.images, form.floor_plan ?? ''])
        const removed = [...original.images, original.floor_plan ?? ''].filter((u) => u && !keep.has(u))
        await Promise.all(removed.map((u) => deleteModelImage(u).catch(() => {})))
      }
      toast(isNew ? 'Model je dodat.' : 'Izmene su sačuvane.')
      navigate('/admin/modeli')
    } catch (e) {
      toast(`Čuvanje nije uspelo: ${errorText(e)}`, 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="pb-24">
      <Link to="/admin/modeli" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-brown/60 hover:text-brand-brown">
        <ArrowLeft className="h-4 w-4" />
        Svi modeli
      </Link>
      <h1 className="text-3xl font-bold tracking-tight text-brand-green">
        {isNew ? 'Novi model' : form.name || 'Model'}
      </h1>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.25fr_1fr]">
        {/* Osnovni podaci */}
        <Card className="space-y-4 p-5 sm:p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Naziv">
              <input value={form.name} onChange={(e) => onName(e.target.value)} className={inputClass} placeholder="npr. Javor" />
            </Field>
            <Field label="ID (u linku)" hint={isNew ? 'Ne menja se posle čuvanja.' : 'ID postojećeg modela se ne menja.'}>
              <input
                value={form.id}
                disabled={!isNew}
                onChange={(e) => {
                  setSlugTouched(true)
                  set('id', slugify(e.target.value))
                }}
                className={`${inputClass} disabled:bg-brand-brown/[0.04] disabled:text-brand-brown/55`}
              />
            </Field>
          </div>
          <Field label="Kratak opis (slogan)">
            <input value={form.tagline} onChange={(e) => set('tagline', e.target.value)} className={inputClass} />
          </Field>
          <Field label="Opis">
            <textarea rows={5} value={form.description} onChange={(e) => set('description', e.target.value)} className={`${inputClass} resize-y`} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Kategorija">
              <select value={form.category} onChange={(e) => set('category', e.target.value as ModelCategory)} className={`${inputClass} cursor-pointer`}>
                {modelCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.single}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Kvadratura (m²)">
              <input type="number" min={1} value={form.area} onChange={(e) => set('area', Number(e.target.value))} className={inputClass} />
            </Field>
            <Field label="Spavaće sobe">
              <input type="number" min={0} value={form.bedrooms} onChange={(e) => set('bedrooms', Number(e.target.value))} className={inputClass} />
            </Field>
            <Field label="Kupatila">
              <input type="number" min={0} value={form.bathrooms} onChange={(e) => set('bathrooms', Number(e.target.value))} className={inputClass} />
            </Field>
            <Field label="Spratnost">
              <input value={form.floors} onChange={(e) => set('floors', e.target.value)} className={inputClass} placeholder="npr. Prizemlje + galerija" />
            </Field>
            <Field label="Terasa">
              <input value={form.terrace} onChange={(e) => set('terrace', e.target.value)} className={inputClass} placeholder="npr. 12 m²" />
            </Field>
          </div>
          <Field label="Šta ima kuća" hint="Jedna stavka po redu.">
            <LinesInput value={form.features} onChange={(v) => set('features', v)} rows={6} />
          </Field>
          <Toggle checked={form.published} onChange={(v) => set('published', v)} label="Objavljen na sajtu" />
        </Card>

        {/* Slike */}
        <div className="space-y-5">
          <Card className="p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-brand-brown">Slike</p>
                <p className="text-xs text-brand-brown/55">Prva slika je naslovna. Strelicama menjate redosled.</p>
              </div>
              <Button variant="secondary" onClick={() => fileRef.current?.click()} icon={<ImagePlus className="h-4 w-4" />}>
                Dodaj
              </Button>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                multiple
                hidden
                onChange={(e: ChangeEvent<HTMLInputElement>) => {
                  upload(e.target.files, 'images')
                  e.target.value = ''
                }}
              />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              {form.images.map((url, i) => (
                <div key={url} className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-brand-brown/[0.06]">
                  <img src={url} alt="" className="h-full w-full object-cover" />
                  {i === 0 && (
                    <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-brand-brown px-2 py-0.5 text-[10px] font-bold text-brand-cream">
                      <Star className="h-3 w-3" /> Naslovna
                    </span>
                  )}
                  <button
                    type="button"
                    aria-label="Ukloni sliku"
                    onClick={() => set('images', form.images.filter((u) => u !== url))}
                    className="absolute right-2 top-2 grid h-7 w-7 cursor-pointer place-items-center rounded-full bg-white/90 text-brand-brown shadow hover:bg-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                  <div className="absolute inset-x-2 bottom-2 flex justify-between">
                    <button
                      type="button"
                      aria-label="Pomeri levo"
                      disabled={i === 0}
                      onClick={() => moveImage(i, -1)}
                      className="grid h-7 w-7 cursor-pointer place-items-center rounded-full bg-white/90 text-brand-brown shadow disabled:opacity-0"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Pomeri desno"
                      disabled={i === form.images.length - 1}
                      onClick={() => moveImage(i, 1)}
                      className="grid h-7 w-7 cursor-pointer place-items-center rounded-full bg-white/90 text-brand-brown shadow disabled:opacity-0"
                    >
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
              {uploading > 0 && (
                <div className="grid aspect-[4/3] place-items-center rounded-xl border-2 border-dashed border-brand-brown/20 text-sm text-brand-brown/60">
                  <span className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Otpremanje…
                  </span>
                </div>
              )}
              {!form.images.length && !uploading && (
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="col-span-2 grid aspect-[2/1] cursor-pointer place-items-center rounded-xl border-2 border-dashed border-brand-brown/20 text-sm font-semibold text-brand-brown/55 hover:border-brand-brown/40"
                >
                  <span className="flex flex-col items-center gap-2">
                    <ImagePlus className="h-6 w-6" />
                    Dodajte slike modela
                  </span>
                </button>
              )}
            </div>

            {/* Postojeća slika po putanji ili linku */}
            <div className="mt-4 flex gap-2">
              <label className="relative flex-1">
                <Link2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-brown/40" />
                <input
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="ili putanja/link slike, npr. /brvnara_photo/Photo_1.jpg"
                  className={`${inputClass} pl-9`}
                />
              </label>
              <Button
                variant="secondary"
                disabled={!urlInput.trim()}
                onClick={() => {
                  const u = urlInput.trim()
                  if (!form.images.includes(u)) set('images', [...form.images, u])
                  setUrlInput('')
                }}
              >
                Dodaj
              </Button>
            </div>
          </Card>

          <Card className="p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-brand-brown">Osnova (tlocrt)</p>
                <p className="text-xs text-brand-brown/55">Nije obavezno.</p>
              </div>
              <Button variant="secondary" onClick={() => planRef.current?.click()} icon={<ImagePlus className="h-4 w-4" />}>
                {form.floor_plan ? 'Zameni' : 'Dodaj'}
              </Button>
              <input
                ref={planRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                hidden
                onChange={(e) => {
                  upload(e.target.files, 'plan')
                  e.target.value = ''
                }}
              />
            </div>
            {form.floor_plan && (
              <div className="relative mt-4 overflow-hidden rounded-xl bg-brand-brown/[0.04]">
                <img src={form.floor_plan} alt="Osnova" className="max-h-64 w-full object-contain" />
                <button
                  type="button"
                  aria-label="Ukloni osnovu"
                  onClick={() => set('floor_plan', null)}
                  className="absolute right-2 top-2 grid h-7 w-7 cursor-pointer place-items-center rounded-full bg-white/90 text-brand-brown shadow"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Traka za čuvanje */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-brand-brown/10 bg-[#f6f1e7]/95 backdrop-blur lg:left-64">
        <div className="mx-auto flex max-w-6xl items-center justify-end gap-2 px-4 py-3 sm:px-6 lg:px-10">
          <Link to="/admin/modeli" className={buttonClass('ghost')}>
            Otkaži
          </Link>
          <Button onClick={save} loading={saving} disabled={uploading > 0}>
            {isNew ? 'Dodaj model' : 'Sačuvaj izmene'}
          </Button>
        </div>
      </div>
    </div>
  )
}
