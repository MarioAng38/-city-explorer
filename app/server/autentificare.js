// Laboratorul 6, exercițiul 2a: middleware-ul care cere tokenul.
// Se trece ca argument doar pe rutele care modifică date; rutele fără el rămân publice.
import jwt from 'jsonwebtoken'

export function cereToken(req, res, next) {
  const antet = req.headers.authorization ?? ''

  if (!antet.startsWith('Bearer ')) {
    return res.status(401).json({ eroare: 'Lipsește tokenul.' })
  }

  try {
    // verify nu întoarce false la un token greșit, ci aruncă (semnătură invalidă,
    // token stricat sau expirat), deci apelul stă într-un try.
    req.utilizator = jwt.verify(antet.slice(7), process.env.JWT_SECRET)
  } catch {
    return res.status(401).json({ eroare: 'Token invalid sau expirat.' })
  }

  next()
}
