import express from "express";
import jwt from "jsonwebtoken";
import db from "../db.js";

const router = express.Router();
const JWT_SECRET = "clave_secreta_segura";

// Middleware para verificar el token
function verificarToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  if (!authHeader) return res.status(401).json({ error: "Token requerido" });

  const token = authHeader.split(" ")[1];
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (err) {
    return res.status(403).json({ error: "Token inválido" });
  }
}

// 📩 Guardar respuestas
router.post("/respuestas", verificarToken, (req, res) => {
  const { encuestaId, respuestas } = req.body;
  const usuarioId = req.user.id;

  if (!encuestaId || !respuestas) {
    return res.status(400).json({ error: "Datos incompletos" });
  }

  const query =
    "INSERT INTO respuestas (encuesta_id, usuario_id, respuestas) VALUES (?, ?, ?)";
  db.query(query, [encuestaId, usuarioId, JSON.stringify(respuestas)], (err) => {
    if (err) {
      console.error("❌ Error al guardar respuesta:", err);
      return res.status(500).json({ error: "Error al guardar respuesta" });
    }
    res.json({ success: true, message: "Respuestas guardadas correctamente" });
  });
});

// Obtener respuestas de una encuesta
router.get("/:encuestaId", verificarToken, (req, res) => {
  const { encuestaId } = req.params;

  const query = `
    SELECT r.id, r.fecha, u.email, r.respuestas
    FROM respuestas r
    JOIN usuarios u ON r.usuario_id = u.id
    WHERE r.encuesta_id = ?
    ORDER BY r.fecha DESC
  `;

  db.query(query, [encuestaId], (err, rows) => {
    if (err) {
      console.error("❌ Error al obtener respuestas:", err);
      return res.status(500).json({ error: "Error al obtener respuestas" });
    }

    rows = rows.map(row => ({
      ...row,
      respuestas: JSON.parse(row.respuestas)
    }));

    res.json(rows);
  });
});


export default router;