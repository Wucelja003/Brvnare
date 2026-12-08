import { useEffect, useMemo, useRef, useState, type DragEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { softEase } from '../../lib/motion'
import { IconClose, IconDoc, IconUpload } from './ui'
import { useI18n } from '../../i18n/LanguageContext'

const MAX_FILES = 10
const MAX_SIZE = 15 * 1024 * 1024 // 15 MB
const ACCEPT = 'image/*,.pdf,.dwg,.dxf,.skp,.zip'

const sizeLabel = (b: number) =>
  b > 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`

/** Prevlačenje ili izbor fotografija, skica i projektne dokumentacije */
export default function FileDrop({
  files,
  onChange,
  compact = false,
  hint,
}: {
  files: File[]
  onChange: (files: File[]) => void
  compact?: boolean
  hint?: string
}) {
  const { t } = useI18n()
  const inputRef = useRef<HTMLInputElement>(null)
  const [over, setOver] = useState(false)
  const [error, setError] = useState('')

  // Pregled slika (oslobađa memoriju kada se lista promeni)
  const previews = useMemo(
    () => files.map((f) => (f.type.startsWith('image/') ? URL.createObjectURL(f) : null)),
    [files],
  )
  useEffect(() => () => previews.forEach((u) => u && URL.revokeObjectURL(u)), [previews])

  const add = (list: FileList | null) => {
    if (!list) return
    const incoming = Array.from(list)
    const tooBig = incoming.filter((f) => f.size > MAX_SIZE)
    const ok = incoming.filter(
      (f) => f.size <= MAX_SIZE && !files.some((x) => x.name === f.name && x.size === f.size),
    )
    const next = [...files, ...ok].slice(0, MAX_FILES)
    setError(
      tooBig.length
        ? t('files.tooBig', { names: tooBig.map((f) => f.name).join(', ') })
        : files.length + ok.length > MAX_FILES
          ? t('files.tooMany', { max: MAX_FILES })
          : '',
    )
    onChange(next)
  }

  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setOver(false)
    add(e.dataTransfer.files)
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault()
          setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
        className={`group flex w-full cursor-pointer flex-col items-center justify-center rounded-[24px] border-2 border-dashed text-center transition-all duration-300 ${
          compact ? 'gap-2 px-5 py-6' : 'gap-3 px-6 py-10'
        } ${
          over
            ? 'scale-[1.01] border-brand-brown bg-brand-brown/10'
            : 'border-brand-brown/25 bg-white/35 hover:border-brand-brown/50 hover:bg-white/55'
        }`}
      >
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-brown text-brand-cream transition-transform duration-300 group-hover:-translate-y-0.5">
          <IconUpload />
        </span>
        <span className="text-sm font-semibold text-brand-brown">
          {t('files.drop')}{' '}
          <span className="underline underline-offset-4">{t('files.browse')}</span>
        </span>
        <span className="text-xs text-brand-brown/55">
          {hint ?? t('files.hint')} · {t('files.limits', { max: MAX_FILES })}
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={ACCEPT}
        className="hidden"
        onChange={(e) => {
          add(e.target.files)
          e.target.value = ''
        }}
      />

      {error && <p className="mt-2 text-xs font-semibold text-[#b4472f]">{error}</p>}

      {files.length > 0 && (
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          <AnimatePresence initial={false}>
            {files.map((f, i) => (
              <motion.li
                key={f.name + f.size}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3, ease: softEase }}
                className="flex items-center gap-3 rounded-2xl border border-brand-brown/12 bg-white/50 p-2 pr-3"
              >
                {previews[i] ? (
                  <img src={previews[i]!} alt="" className="h-11 w-11 shrink-0 rounded-xl object-cover" />
                ) : (
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-brown/10 text-brand-brown">
                    <IconDoc />
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-brand-brown">{f.name}</span>
                  <span className="block text-[11px] text-brand-brown/55">{sizeLabel(f.size)}</span>
                </span>
                <button
                  type="button"
                  aria-label={t('files.remove', { name: f.name })}
                  onClick={() => onChange(files.filter((_, j) => j !== i))}
                  className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full text-brand-brown/60 transition hover:bg-brand-brown hover:text-brand-cream"
                >
                  <IconClose className="h-4 w-4" />
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </div>
  )
}
