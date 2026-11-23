import express from 'express'
import { pool } from '../db.js'

const router = express.Router()

router.get('/raport', async (req, res) => {
    const parametri = []
    let interogare = `
        SELECT metoda, cale, COUNT(*) AS cereri,
               ROUND(AVG(durata_ms), 1) AS medie_ms
        FROM jurnal
    `

    if (req.query.metoda !== undefined) {
        if (typeof req.query.metoda !== 'string') {
            return res.status(400).json({ eroare: 'Filtru de metodă invalid.' })
        }
        // Exercițiul 4c, varianta GREȘITĂ (lipită), doar pentru fișă, punctul 4: se scoate
        // comentariul de pe linia de mai jos și se comentează cele două linii cu „?” de sub ea.
        interogare += ` WHERE metoda = '${req.query.metoda}'`
        // interogare += ' WHERE metoda = ?'
        // parametri.push(req.query.metoda)
    }

    interogare += ' GROUP BY metoda, cale ORDER BY cereri DESC LIMIT 10'
    const [randuri] = await pool.query(interogare, parametri)

    res.json(randuri.map((rand) => ({
        ...rand,
        cereri: Number(rand.cereri),
        medie_ms: Number(rand.medie_ms),
    })))
})

export default router
