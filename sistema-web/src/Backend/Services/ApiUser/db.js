import mysql from "mysql2";

const db = mysql.createConnection({
  host: "localhost",
  user: "root",   // Cambia si tu usuario MySQL tiene otro nombre
  password: "",   // Escribe tu contraseña si tiene
  database: "dbSurvey_system"
});

db.connect(err => {
  if (err) {
    console.error("Error al conectar con MySQL:", err);
  } else {
    console.log("Conectado a MySQL");
  }
});

export default db;
