import './App.css'
import { useEffect, useState } from 'react'
import ListaDestinatii from './components/ListaDestinatii.jsx'
import Rezumat from './components/Rezumat.jsx'
import FormularDestinatie from './components/FormularDestinatie.jsx'
import Cautare from './components/Cautare.jsx'
import PanouStatistici from './components/PanouStatistici.jsx'
import PaginaAutentificare from './components/PaginaAutentificare.jsx'
import BaraCont from './components/BaraCont.jsx'
import { citesteSesiune, scrieSesiune, stergeSesiune } from './sesiune.js'
import { getNevizitate, totalZile } from './utils/destinatii.js'
import {
  getDestinatii, postDestinatie, patchVizitat, stergeDestinatie,
} from './api/destinatii.js'

// Laboratorul 6, exercițiul 3f: textul afișat când serverul refuză o scriere
function explica(error) {
  if (error.message.includes('401')) {
    return 'Serverul a refuzat operația: sesiunea nu este valabilă.'
  }

  return `Operația nu a reușit: ${error.message}`
}

export default function App() {
  // Laboratorul 6, exercițiul 3c: sesiunea, citită la pornire din localStorage
  // (forma cu funcție, ca să se citească o singură dată, la prima randare)
  const [sesiune, setSesiune] = useState(citesteSesiune)

  // Laboratorul 6, exercițiul 3f: stare separată pentru erorile de scriere.
  // Dacă refuzul ar ajunge în `eroare`, un 401 ar ascunde toată pagina.
  const [eroareOperatie, setEroareOperatie] = useState(null)

  // Exercițiul 1b: cele trei stări ale cererii
  const [destinatii, setDestinatii] = useState([])
  const [incarcare, setIncarcare] = useState(true)
  const [eroare, setEroare] = useState(null)

  // Exercițiul 2c: butonul dezactivat cât timp cererea POST este în curs
  const [seTrimite, setSeTrimite] = useState(false)

  // Exercițiul 3a: textul căutării
  const [cautare, setCautare] = useState('')

  // Exercițiul 5c: paginarea
  const [pagina, setPagina] = useState(1)
  const [totalPagini, setTotalPagini] = useState(1)

  useEffect(() => {
    async function incarca() {
      try {
        const raspuns = await getDestinatii(pagina)

        // Paginat, serverul trimite { pages, data, ... }; nepaginat, trimite lista.
        if (Array.isArray(raspuns)) {
          setDestinatii(raspuns)
          setTotalPagini(1)
        } else {
          setDestinatii(raspuns.data)
          setTotalPagini(raspuns.pages)
        }
      } catch (error) {
        setEroare(error.message)
      } finally {
        setIncarcare(false)
      }
    }

    incarca()
  }, [pagina])

  // Exercițiul 1c: modificarea pleacă întâi la server, apoi se pune în stare obiectul întors
  async function handleToggle(id) {
    const destinatie = destinatii.find((d) => d.id === id)
    if (!destinatie) return

    try {
      const salvata = await patchVizitat(id, !destinatie.vizitat, sesiune.token)
      setDestinatii((curent) => curent.map((d) => (d.id === id ? salvata : d)))
      setEroareOperatie(null)
    } catch (error) {
      setEroareOperatie(explica(error))
    }
  }

  // Exercițiul 2c: în stare intră obiectul întors de server (cu id), nu cel trimis
  async function handleAdd(destinatie) {
    setSeTrimite(true)
    try {
      const salvata = await postDestinatie(destinatie, sesiune.token)
      setDestinatii((curent) => [...curent, salvata])
      setEroareOperatie(null)
      return true
    } catch (error) {
      setEroareOperatie(explica(error))
      return false
    } finally {
      setSeTrimite(false)
    }
  }

  // Laboratorul 6, exercițiul 3d: destinația iese din listă abia după ce serverul a confirmat
  async function handleSterge(id) {
    try {
      await stergeDestinatie(id, sesiune.token)
      setDestinatii((curent) => curent.filter((d) => d.id !== id))
      setEroareOperatie(null)
    } catch (error) {
      setEroareOperatie(explica(error))
    }
  }

  // Laboratorul 6, exercițiul 3c: intrarea, vizitatorul și ieșirea
  function handleIntrare(token, email) {
    const noua = { rol: 'utilizator', email, token }
    scrieSesiune(noua)
    setSesiune(noua)
    setEroareOperatie(null)
  }

  function handleVizitator() {
    const noua = { rol: 'vizitator' }
    scrieSesiune(noua)
    setSesiune(noua)
    setEroareOperatie(null)
  }

  function handleIesire() {
    stergeSesiune()
    setSesiune(null)
    setEroareOperatie(null)
  }

  // Întoarcerea devreme stă DUPĂ toate useState/useEffect, altfel React oprește
  // aplicația cu „Rendered fewer hooks than expected”.
  if (!sesiune) {
    return <PaginaAutentificare onIntrare={handleIntrare} onVizitator={handleVizitator} />
  }

  // Laboratorul 6, exercițiul 3e: calculat la fiecare randare
  const autentificat = sesiune.rol === 'utilizator'

  // Exercițiul 3b: se filtrează doar lista afișată; rezumatul rămâne pe starea completă
  const text = cautare.trim().toLowerCase()
  const afisate = destinatii.filter(
    (d) => d.oras.toLowerCase().includes(text) || d.tara.toLowerCase().includes(text),
  )

  const nevizitate = getNevizitate(destinatii)

  // Exercițiul 3c: două mesaje diferite pentru lista goală
  let continutLista
  if (destinatii.length === 0) {
    continutLista = (
      <p className="gol">
        Nu există încă nicio destinație. Adaugă prima destinație din formularul de mai sus.
      </p>
    )
  } else if (afisate.length === 0) {
    continutLista = <p className="gol">Niciun rezultat pentru «{cautare.trim()}».</p>
  } else {
    continutLista = (
      <ListaDestinatii
        destinatii={afisate}
        onToggle={handleToggle}
        onSterge={handleSterge}
        autentificat={autentificat}
      />
    )
  }

  return (
    <main>
      <h1>City Explorer</h1>
      <BaraCont sesiune={sesiune} onIesire={handleIesire} />
      {eroareOperatie && <p className="stare eroare">{eroareOperatie}</p>}

      {incarcare ? (
        <p className="stare">Se încarcă destinațiile...</p>
      ) : eroare ? (
        <p className="stare eroare">{eroare}</p>
      ) : (
        <>
          <Rezumat
            total={destinatii.length}
            nevizitate={nevizitate.length}
            zile={totalZile(nevizitate)}
          />
          {autentificat ? (
            <FormularDestinatie onAdd={handleAdd} seTrimite={seTrimite} />
          ) : (
            <p className="doar-citire">
              Formularul de adăugare apare numai cu cont. Ca vizitator, lista este doar de citit.
            </p>
          )}
          <Cautare valoare={cautare} onChange={setCautare} />
          {/* Laboratorul 5, exercițiul 3c: panoul cere cifrele de la /api/statistici */}
          <PanouStatistici />
          {continutLista}

          {totalPagini > 1 && (
            <div className="paginare">
              <button
                type="button"
                disabled={pagina === 1}
                onClick={() => setPagina((p) => p - 1)}
              >
                Înapoi
              </button>
              <span>pagina {pagina} din {totalPagini}</span>
              <button
                type="button"
                disabled={pagina === totalPagini}
                onClick={() => setPagina((p) => p + 1)}
              >
                Înainte
              </button>
            </div>
          )}
        </>
      )}
    </main>
  )
}
