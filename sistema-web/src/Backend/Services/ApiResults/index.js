import express from "express";
import cors from "cors";
import resultsRoutes from "./routes/results.js";

const app = express();
app.use(cors());
app.use(express.json());

app.use("/results", resultsRoutes);
const PORT = 5002;  

app.listen(PORT, () => {
  console.log("📊 Microservicio de respuestas corriendo en http://localhost:5002");
});
