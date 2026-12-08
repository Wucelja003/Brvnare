/**
 * Vercel funkcija: /api/geo — zemlja posetioca po IP adresi.
 *
 * Vercel uz svaki zahtev šalje zaglavlje `x-vercel-ip-country` (dvoslovni kod,
 * npr. "DE"). Sajt ovo pita samo pri prvoj poseti kada u adresi nema zemlje
 * i posetilac je ranije nije sam izabrao. IP adresa se ne čuva i ne vraća.
 */
export function GET(request: Request) {
  const raw = request.headers.get('x-vercel-ip-country') ?? ''
  const country = /^[A-Za-z]{2}$/.test(raw) ? raw.toLowerCase() : null
  return Response.json(
    { country },
    // Odgovor zavisi od posetioca — ne sme da se kešira na CDN-u
    { headers: { 'Cache-Control': 'private, no-store' } },
  )
}
