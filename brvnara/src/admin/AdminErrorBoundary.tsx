import { Component, type ErrorInfo, type ReactNode } from 'react'
import { TriangleAlert } from 'lucide-react'

/**
 * Ako neka stranica admin panela pukne, umesto praznog ekrana prikazuje
 * poruku greške (lakše se pronalazi uzrok) i dugmad za nastavak rada.
 */
export default class AdminErrorBoundary extends Component<
  { children: ReactNode },
  { error: Error | null }
> {
  state: { error: Error | null } = { error: null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[Admin] Greška u prikazu:', error, info.componentStack)
  }

  render() {
    const { error } = this.state
    if (!error) return this.props.children
    return (
      <div className="mx-auto max-w-2xl py-10">
        <div className="rounded-[22px] border border-[#b4472f]/25 bg-white p-6 shadow-xl">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#b4472f]/10 text-[#b4472f]">
              <TriangleAlert className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-brand-brown">Stranica nije mogla da se prikaže</h2>
              <p className="mt-1 text-sm text-brand-brown/70">Pošaljite ovu poruku programeru:</p>
            </div>
          </div>
          <pre className="mt-4 max-h-64 overflow-auto whitespace-pre-wrap rounded-2xl bg-[#2a1a0f] p-4 text-xs leading-relaxed text-brand-cream">
            {`${error.name}: ${error.message}\n\n${(error.stack ?? '').split('\n').slice(0, 8).join('\n')}`}
          </pre>
          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="h-10 cursor-pointer rounded-xl bg-brand-brown px-4 text-sm font-semibold text-brand-cream"
            >
              Osveži stranicu
            </button>
            <a
              href="/admin/upiti"
              className="inline-flex h-10 items-center rounded-xl px-4 text-sm font-semibold text-brand-brown ring-1 ring-brand-brown/15"
            >
              Nazad na upite
            </a>
          </div>
        </div>
      </div>
    )
  }
}
