// Laboratorul 5: panoul de statistici. Cifrele nu se mai calculează în interfață,
// ci pe server (GET /api/statistici?prag=3&tara=...), cu COUNT și SUM.
import { useEffect, useState } from 'react'
import { getStatistici } from '../api/statistici.js'

export default function PanouStatistici() {
  const [prag, setPrag] = useState('3')
  const [tara, setTara] = useState('')
  const [statistici, setStatistici] = useState(null)
  const [incarcare, setIncarcare] = useState(true)
  const [eroare, setEroare] = useState(null)

  useEffect(() => {
    async function incarca() {
      try {
        setEroare(null)
        const date = await getStatistici(prag, tara.trim())
        setStatistici(date)
      } catch (err) {
        setEroare(err.message)
      } finally {
        setIncarcare(false)
      }
    }

    incarca()
  }, [prag, tara])

  return (
    <section className="panou">
      <h2>Statistici</h2>

      <label>
        Cel puțin{' '}
        <input
          type="number"
          min="1"
          value={prag}
          onChange={(event) => setPrag(event.target.value)}
        />{' '}
        zile
      </label>{' '}
      <label>
        în țara{' '}
        <input
          className="tara-panou"
          placeholder="toate"
          value={tara}
          onChange={(event) => setTara(event.target.value)}
        />
      </label>

      {incarcare && <p className="stare">Se încarcă statisticile...</p>}

      {eroare && <p className="stare eroare">Statistici indisponibile: {eroare}</p>}

      {!incarcare && !eroare && statistici && statistici.destinatii === 0 && (
        <p className="gol">Nicio destinație cu cel puțin {prag} zile.</p>
      )}

      {!incarcare && !eroare && statistici && statistici.destinatii > 0 && (
        <ul>
          <li>Destinații: {statistici.destinatii}</li>
          <li>Total zile: {statistici.zile}</li>
          <li>Media: {statistici.medie.toLocaleString('ro-RO')} zile</li>
        </ul>
      )}
    </section>
  )
}
