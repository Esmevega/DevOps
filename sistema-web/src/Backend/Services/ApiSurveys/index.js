import express from "express";
import cors from "cors";
import surveysRoutes from "./routes/surveys.js";

const app = express();
app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:5000"],
  credentials: true,
}));

app.use(express.json());

app.use("/surveys", surveysRoutes);


const PORT = 5001;
app.listen(PORT, () => {
  console.log(`✅ Servidor de surveys corriendo en http://localhost:${PORT}`);
});
