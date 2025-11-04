// routes/surveys.js
import express from "express";
import db from "../db.js";
import jwt from "jsonwebtoken";

const router = express.Router();
const JWT_SECRET = "clave_secreta_segura"; // misma clave que login


// Middleware para verificar token
function verificarToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  console.log("🔍 Header recibido:", authHeader);

  if (!authHeader) {
    return res.status(401).json({ error: "Token requerido" });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    console.log("✅ Token verificado, usuario:", decoded);

    // Guardar usuario decodificado en req.user
    req.user = decoded;

    next();
  } catch (err) {
    console.error("❌ Token inválido:", err.message);
    res.status(403).json({ error: "Token inválido o expirado" });
  }
}
  // Crear encuesta con preguntas
router.post("/", verificarToken, async (req, res) => {
  const { titulo, preguntas } = req.body;
  const userId = req.user.id;

  try {
    if (!titulo || !Array.isArray(preguntas) || preguntas.length === 0) {
      return res.status(400).json({ error: "Faltan datos obligatorios" });
    }

    console.log("📩 Datos recibidos:", req.body);
    console.log("🧍 Usuario ID:", userId);

    // Insertar encuesta
    const [result] = await db.promise().query(
      "INSERT INTO encuestas (usuario_id, titulo) VALUES (?, ?)",
      [userId, titulo]
    );

    const encuestaId = result.insertId;
    console.log("✅ Encuesta guardada con ID:", encuestaId);

    // Insertar preguntas

    // preguntas = [{texto:"?", opciones:[...], correcta:""}]
    for (const p of preguntas) {
      await db.promise().query(
        `INSERT INTO preguntas (encuesta_id, pregunta, opciones, correcta)
        VALUES (?, ?, ?, ?)`,
        [encuestaId, p.texto, JSON.stringify(p.opciones), p.correcta]
      );
    }
    
    res.json({ success: true, encuestaId });

  } catch (err) {
    console.error("❌ Error al insertar encuesta:", err);
    res.status(500).json({ error: "Error al guardar encuesta" });
  }
});


// GET /surveys
router.get("/", verificarToken, async (req, res) => {
  try {
    const userId = req.user.id;

    // Traer encuestas + total de preguntas
    const [rows] = await db.promise().query(
      `
      SELECT 
        e.id, 
        e.titulo, 
        e.usuario_id, 
        e.fecha_creacion,
        COUNT(p.id) AS total_preguntas
      FROM encuestas e
      LEFT JOIN preguntas p ON e.id = p.encuesta_id
      WHERE e.usuario_id = ?
      GROUP BY e.id, e.titulo, e.usuario_id, e.fecha_creacion
      ORDER BY e.fecha_creacion DESC
      `,
      [userId]
    );

    res.json(rows);
  } catch (error) {
    console.error("❌ Error al obtener encuestas:", error);
    res.status(500).json({ error: "Error al cargar encuestas" });
  }
});

// Obtener todas las encuestas (disponibles para responder)
router.get("/disponibles", verificarToken, async (req, res) => {
  try {
    const [encuestas] = await db.promise().query(`
      SELECT e.id, e.titulo, p.pregunta, p.opciones, p.correcta
      FROM encuestas e
      JOIN preguntas p ON e.id = p.encuesta_id;
    `);

    // Agrupar preguntas por encuesta
    const data = encuestas.reduce((acc, row) => {
      if (!acc[row.id]) acc[row.id] = { id: row.id, titulo: row.titulo, preguntas: [] };

      acc[row.id].preguntas.push({
        texto: row.pregunta,
        opciones: row.opciones ? JSON.parse(row.opciones) : [],
        correcta: row.correcta
      });

      return acc;
    }, {});

    res.json(Object.values(data));
  } catch (err) {
    console.error("❌ Error:", err);
    res.status(500).json({ error: "Error al obtener encuestas" });
  }
});


// Guardar respuestas de encuesta
router.post("/respuestas", verificarToken, async (req, res) => {
  const { encuestaId, respuestas } = req.body;
  const userId = req.user.id;

  try {
    if (!encuestaId || !respuestas) {
      return res.status(400).json({ error: "Datos inválidos" });
    }

    // Convertir respuestas a JSON string
    const respuestasJSON = JSON.stringify(respuestas);

    await db.promise().query(
      "INSERT INTO respuestas (encuesta_id, usuario_id, respuestas) VALUES (?, ?, ?)",
      [encuestaId, userId, respuestasJSON]
    );

    res.json({ success: true, message: "Respuestas guardadas correctamente" });

  } catch (error) {
    console.error("❌ Error al guardar respuestas:", error);
    res.status(500).json({ error: "Error al guardar respuestas" });
  }
});

// Obtener todas las respuestas (para ver resultados)
router.get("/respuestas", verificarToken, async (req, res) => {
  try {
    const [rows] = await db.promise().query(`
      SELECT 
        r.id,
        r.encuesta_id,
        r.usuario_id,
        u.email AS usuario_email,
        r.respuestas,
        r.fecha
      FROM respuestas r
      JOIN usuarios u ON r.usuario_id = u.id
      ORDER BY r.fecha DESC
    `);

    const data = rows.map(r => ({
      id: r.id,
      encuesta_id: r.encuesta_id,
      usuario: r.usuario_email,
      fecha: r.fecha,
      respuestas: JSON.parse(r.respuestas)
    }));

    res.json(data);
  } catch (error) {
    console.error("❌ ERROR SQL:", error.sqlMessage || error);
    res.status(500).json({ error: "Error al obtener respuestas" });
  }
});



// Editar encuesta
router.put("/:id", verificarToken, async (req, res) => {
  const { id } = req.params;
  const { titulo, preguntas } = req.body;

  try {
    await db.execute("UPDATE encuestas SET titulo=? WHERE id=?", [titulo, id]);
    await db.execute("DELETE FROM preguntas WHERE encuesta_id=?", [id]);

    for (const p of preguntas) {
      await db.execute(
        `INSERT INTO preguntas (encuesta_id, pregunta, opciones, correcta)
        VALUES (?, ?, ?, ?)`,
        [id, p.texto, JSON.stringify(p.opciones), p.correcta]
      );
    }
    res.json({ mensaje: "Encuesta actualizada" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Eliminar encuesta
router.delete("/:id", verificarToken, async (req, res) => {
  const { id } = req.params;
  try {
    await db.execute("DELETE FROM encuestas WHERE id=?", [id]);
    res.json({ mensaje: "Encuesta eliminada" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Obtener resultados con detalle de preguntas y calificación
router.get("/resultados/:encuestaId", verificarToken, async (req, res) => {
  const encuestaId = req.params.encuestaId;

  try {
    // Obtener respuestas y usuarios
    const [respuestas] = await db.promise().query(`
      SELECT r.usuario_id, u.email, r.respuestas
      FROM respuestas r 
      JOIN usuarios u ON r.usuario_id = u.id
      WHERE r.encuesta_id = ?
    `, [encuestaId]);

    // Obtener preguntas de la encuesta
    const [preguntas] = await db.promise().query(`
      SELECT id, pregunta, opciones, correcta 
      FROM preguntas 
      WHERE encuesta_id = ?
    `, [encuestaId]);

    // Convertir opciones y organizar datos
    const preguntasMap = preguntas.map(p => ({
      id: p.id,
      pregunta: p.pregunta,
      opciones: JSON.parse(p.opciones),
      correcta: p.correcta
    }));

    const resultados = respuestas.map(r => {
      const ans = JSON.parse(r.respuestas);
      let score = 0;

      const detalle = preguntasMap.map(q => {
        const respuestaUsuario = ans[q.id];
        const correcta = q.correcta;
        const isCorrect = respuestaUsuario === correcta;

        if (isCorrect) score++;

        return {
          pregunta: q.pregunta,
          opciones: q.opciones,
          respuestaUsuario,
          correcta,
          isCorrect
        };
      });

      return {
        usuario: r.email,
        score,
        total: preguntasMap.length,
        preguntas: detalle
      };
    });

    res.json(resultados);
  } catch (err) {
    console.error("❌ Error al obtener resultados:", err);
    res.status(500).json({ error: "Error al obtener resultados" });
  }
});


export default router;
