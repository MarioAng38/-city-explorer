// Laboratorul 6, exercițiul 3a: modulul de API pentru conturi.
const API_URL = 'http://localhost:3000/api/auth'

async function trimite(cale, email, parola) {
  const response = await fetch(`${API_URL}/${cale}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, parola }),
  })

  // Corpul se citește ÎNAINTE de verificarea lui ok: mesajul de eroare e chiar în el.
  const corp = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(corp.eroare ?? `Serverul a răspuns cu ${response.status}`)
  }

  return corp
}

// POST /api/auth/inregistrare -> { id, email }
export function inregistrare(email, parola) {
  return trimite('inregistrare', email, parola)
}

// POST /api/auth/autentificare -> { token, email }
export function autentificare(email, parola) {
  return trimite('autentificare', email, parola)
}
