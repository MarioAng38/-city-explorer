// Laboratorul 6, exercițiul 1: conturile și tokenul.
// Montat în index.js sub /api/auth, deci rutele de aici sunt
// POST /api/auth/inregistrare și POST /api/auth/autentificare.
import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { pool } from '../db.js'

const router = Router()

// Costul bcrypt: 2^10 treceri. Fișa, punctul 2, rândul 3 îl schimbă temporar în 12.
const COST = 10

// Același mesaj pentru email inexistent și pentru parolă greșită (exercițiul 1c),
// ca răspunsul să nu spună cine are cont.
const ESEC_AUTENTIFICARE = 'Email sau parolă greșite.'

// Exercițiul 1b: înregistrarea
router.post('/inregistrare', async (req, res) => {
  const { email, parola } = req.body ?? {}

  if (typeof email !== 'string' || !email.includes('@')) {
    return res.status(400).json({ eroare: 'Emailul lipsește sau nu conține @.' })
  }

  if (typeof parola !== 'string' || parola.length < 8) {
    return res.status(400).json({ eroare: 'Parola trebuie să aibă cel puțin 8 caractere.' })
  }

  // În bază ajunge doar hash-ul; saltul este generat de bcrypt și scris în interiorul lui.
  const parolaHash = await bcrypt.hash(parola, COST)

  try {
    const [rezultat] = await pool.query(
      'INSERT INTO utilizatori (email, parola_hash) VALUES (?, ?)',
      [email, parolaHash],
    )

    // Răspunsul nu conține nici parola, nici hash-ul.
    res.status(201).json({ id: String(rezultat.insertId), email })
  } catch (error) {
    // Al doilea cont cu același email lovește constrângerea UNIQUE din tabelă.
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ eroare: 'Există deja un cont cu acest email.' })
    }

    // Orice altă eroare merge mai departe, iar Express răspunde cu 500.
    throw error
  }
})

// Exercițiul 1c: autentificarea
router.post('/autentificare', async (req, res) => {
  const { email, parola } = req.body ?? {}

  if (typeof email !== 'string' || typeof parola !== 'string') {
    return res.status(401).json({ eroare: ESEC_AUTENTIFICARE })
  }

  const [randuri] = await pool.query(
    'SELECT id, email, parola_hash FROM utilizatori WHERE email = ?',
    [email],
  )
  const utilizator = randuri[0]

  // O singură condiție pentru ambele situații de eșec, deci un singur mesaj.
  // bcrypt.compare citește saltul și costul direct din parola_hash.
  if (!utilizator || !(await bcrypt.compare(parola, utilizator.parola_hash))) {
    return res.status(401).json({ eroare: ESEC_AUTENTIFICARE })
  }

  // sub = identificatorul utilizatorului; iat și exp sunt puse automat de jwt.sign.
  const token = jwt.sign(
    { sub: String(utilizator.id), email: utilizator.email },
    process.env.JWT_SECRET,
    { expiresIn: '2h' },
  )

  res.json({ token, email: utilizator.email })
})

export default router
