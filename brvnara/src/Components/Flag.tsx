import type { CountryCode } from '../data/countries'
import rs from 'flag-icons/flags/4x3/rs.svg'
import ba from 'flag-icons/flags/4x3/ba.svg'
import hr from 'flag-icons/flags/4x3/hr.svg'
import si from 'flag-icons/flags/4x3/si.svg'
import at from 'flag-icons/flags/4x3/at.svg'
import ch from 'flag-icons/flags/4x3/ch.svg'
import de from 'flag-icons/flags/4x3/de.svg'
import lu from 'flag-icons/flags/4x3/lu.svg'
import gr from 'flag-icons/flags/4x3/gr.svg'
import bg from 'flag-icons/flags/4x3/bg.svg'
import ro from 'flag-icons/flags/4x3/ro.svg'
import tr from 'flag-icons/flags/4x3/tr.svg'
import hu from 'flag-icons/flags/4x3/hu.svg'
import sk from 'flag-icons/flags/4x3/sk.svg'
import cz from 'flag-icons/flags/4x3/cz.svg'
import it from 'flag-icons/flags/4x3/it.svg'
import pl from 'flag-icons/flags/4x3/pl.svg'
import ee from 'flag-icons/flags/4x3/ee.svg'
import lv from 'flag-icons/flags/4x3/lv.svg'
import lt from 'flag-icons/flags/4x3/lt.svg'
import dk from 'flag-icons/flags/4x3/dk.svg'
import nl from 'flag-icons/flags/4x3/nl.svg'
import be from 'flag-icons/flags/4x3/be.svg'
import fr from 'flag-icons/flags/4x3/fr.svg'
import es from 'flag-icons/flags/4x3/es.svg'
import no from 'flag-icons/flags/4x3/no.svg'
import fi from 'flag-icons/flags/4x3/fi.svg'
import se from 'flag-icons/flags/4x3/se.svg'

/** Prave zastave (flag-icons, MIT licenca), format 4:3 */
const FLAGS: Record<CountryCode, string> = {
  rs, ba, hr, si, at, ch, de, lu, gr, bg, ro, tr, hu, sk,
  cz, it, pl, ee, lv, lt, dk, nl, be, fr, es, no, fi, se,
}

export default function Flag({ code, className = '' }: { code: CountryCode; className?: string }) {
  return (
    <img
      src={FLAGS[code]}
      alt=""
      aria-hidden="true"
      decoding="async"
      draggable={false}
      className={`block shrink-0 rounded-[4px] object-cover shadow-[0_0_0_1px_rgba(0,0,0,0.12)] ${className}`}
    />
  )
}
