import mysql from "mysql2";

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "", // tu contraseña
  database: "dbsurvey_system" // usa el mismo nombre que el resto
});

db.connect(err => {
  if (err) {
    console.error("❌ Error al conectar MySQL:", err);
  } else {
    console.log("✅ Conectado a MySQL (Respuestas)");
  }
});

export default db;
