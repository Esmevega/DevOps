import express from "express";
import cors from "cors";
import usuariosRoutes from "./routes/user.js";

const app = express();

// ✅ Configuración de CORS más completa
app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:5001"], // React y surveys
  credentials: true,
}));

app.use(express.json());

// ✅ Rutas base
app.use("/api/usuarios", usuariosRoutes);

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`✅ Servidor de usuarios corriendo en http://localhost:${PORT}`);
});
