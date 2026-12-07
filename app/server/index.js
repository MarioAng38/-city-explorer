import express from 'express'
import cors from 'cors'
import { pool } from './db.js'
import { jurnal } from './jurnal.js'
import jurnalRouter from './rute/jurnal.js'
import statistici from './rute/statistici.js'
import auth from './rute/auth.js' // Laboratorul 6, exercițiul 1a
import { cereToken } from './autentificare.js' // Laboratorul 6, exercițiul 2a

const app = express()

// Fișă, pregătirea instrumentelor (pasul 2): tipărește fiecare cerere primită
app.use((req, res, next) => {
    console.log(req.method, req.originalUrl)
    next()
})

// Exercițiul 4d: jurnalul stă ÎNAINTEA lui cors(). cors() răspunde singur la cererea
// OPTIONS (preflight) și nu mai apelează next(), deci un middleware pus după el nu o vede.
app.use(jurnal)
app.use(cors())
// app.use(jurnal) // poziția inițială, pentru fișă, punctul 5, rândul 2
app.use(express.json())
app.use('/api/jurnal', jurnalRouter)
app.use('/api/statistici', statistici) // exercițiul 3c
// Laboratorul 6, exercițiul 1a: montat după express.json(), altfel req.body este undefined
app.use('/api/auth', auth)

app.get('/api/salut', (req,res) => {
    res.json({mesaj: 'Serverul functioneaza'})
})

app.listen(3000, () => {
    console.log('API pornit pe http://localhost:3000')
})

app.get('/api/destinatii', async (req,res) => {
    const [randuri] = await pool.query(
        'SELECT id, oras, tara, zile, vizitat FROM destinatii ORDER BY id',
    )
    res.json(randuri.map((d) => ({...d, id:  String(d.id), vizitat: Boolean(d.vizitat)})))
})

app.get('/api/destinatii/caut', async (req,res) => {
    const [randuri] = await pool.query(
        'SELECT id, oras, tara, zile, vizitat FROM destinatii WHERE oras = ?',
        [req.query.oras],
    )
    res.json(randuri.map((d) => ({...d, id:  String(d.id), vizitat: Boolean(d.vizitat)})))
})

// Laboratorul 6, exercițiul 2b: scrierea cere token
app.post('/api/destinatii', cereToken, async (req,res) => {
    const { oras, tara, zile } = req.body
    if (
        typeof oras !== 'string' ||
        oras.trim() === '' ||
        typeof tara !== 'string' ||
        tara.trim() === '' ||
        !Number.isInteger(zile) ||
        zile < 1 ||
        zile > 30
    ) {
        return res.status(400).json({ eroare: 'Date invalide.' })
    }

    const [rezultat] = await pool.query(
        'INSERT INTO destinatii (oras, tara, zile, vizitat) VALUES (?, ?, ?, ?)',
        [oras, tara, zile, false],
    )
    res.status(201).json({
        id: String(rezultat.insertId),
        oras,
        tara,
        zile,
        vizitat: false,
    })
})


// Laboratorul 6, exercițiul 2b: scrierea cere token
app.patch('/api/destinatii/:id', cereToken, async (req,res) => {
    const { vizitat } = req.body
    const [rezultat] = await pool.query(
        'UPDATE destinatii SET vizitat=? WHERE id=?',
        [vizitat, req.params.id],
    )
    if (rezultat.affectedRows === 0) {
        return res.status(404).json({ eroare: 'Destinația nu există.' })
    }

    const [randuri] = await pool.query(
        'SELECT id, oras, tara, zile, vizitat FROM destinatii WHERE id=?',
        [req.params.id],
    )
    const destinatie = randuri[0]
    res.json({
        ...destinatie,
        id: String(destinatie.id),
        vizitat: Boolean(destinatie.vizitat),
    })
})


// Laboratorul 6, exercițiul 2c: ștergerea, protejată la fel.
// DELETE pe un id inexistent nu e eroare pentru bază: șterge zero rânduri,
// deci 404 față de 204 se decide numai după affectedRows.
app.delete('/api/destinatii/:id', cereToken, async (req, res) => {
    const [rezultat] = await pool.query('DELETE FROM destinatii WHERE id = ?', [req.params.id])
    if (rezultat.affectedRows === 0) {
        return res.status(404).json({ eroare: 'Destinația nu există.' })
    }
    // 204: „am făcut, nu am ce să-ți trimit”, deci fără corp
    res.status(204).end()
})


app.all('/api/ecou/:id', (req, res) => { 
res.json({ params: req.params, query: req.query, body: req.body }) 
})
