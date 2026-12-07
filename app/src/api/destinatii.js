// Laboratorul 5, exercițiul 3b: singura linie schimbată. Datele vin acum de la
// serverul Express (portul 3000), nu de la json-server (portul 3001).
const API_URL = 'http://localhost:3000/api'

// Laboratorul 4, exercițiul 5c: paginarea. Ruta Express din laboratorul 5 întoarce
// un tablou simplu (fără data și pages), deci aici rămâne null (varianta fără paginare).
export const PE_PAGINA = null

async function verifica(response) {
  if (!response.ok) {
    throw new Error(`Serverul a răspuns cu ${response.status}`)
  }

  return response.json()
}

// GET /destinatii?_page=N&_per_page=20
// Întoarce obiectul primit de la server ({ pages, items, data, ... }), nu doar lista.
// Cu PE_PAGINA = null cere lista completă (GET /destinatii) și întoarce lista.
export async function getDestinatii(pagina = 1) {
  const url = PE_PAGINA
    ? `${API_URL}/destinatii?_page=${pagina}&_per_page=${PE_PAGINA}`
    : `${API_URL}/destinatii`

  const response = await fetch(url)
  return verifica(response)
}

// POST /destinatii: întoarce obiectul salvat de server, cu id-ul generat de el
// Laboratorul 6, exercițiul 3d: ruta cere token, trimis în antetul Authorization
export async function postDestinatie(d, token) {
  const response = await fetch(`${API_URL}/destinatii`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(d),
  })

  return verifica(response)
}

// PATCH /destinatii/:id: schimbă doar câmpul vizitat
export async function patchVizitat(id, vizitat, token) {
  const response = await fetch(`${API_URL}/destinatii/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ vizitat }),
  })

  return verifica(response)
}

// DELETE /destinatii/:id: Laboratorul 6, exercițiul 3d. Nu întoarce nimic,
// pentru că serverul răspunde cu 204, fără corp.
export async function stergeDestinatie(id, token) {
  const response = await fetch(`${API_URL}/destinatii/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  })

  if (!response.ok) {
    throw new Error(`Serverul a răspuns cu ${response.status}`)
  }
}
