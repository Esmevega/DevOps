import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

export default function ResultsAnswer() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [resultados, setResultados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      setError("❌ Token no encontrado. Debes iniciar sesión.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    fetch(`http://localhost:5001/surveys/resultados/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => {
        if (!res.ok) throw new Error(`Error HTTP: ${res.status}`);
        return res.json();
      })
      .then(data => {
        console.log("📦 Resultados crudos recibidos:", data); // debug en consola
        setResultados(data);
      })
      .catch(err => {
        console.error("❌ Error cargando resultados:", err);
        setError(err.message);
      })
      .finally(() => setLoading(false));
  }, [id, token]);

  if (loading) return <p className="text-center mt-10">⏳ Cargando resultados...</p>;
  if (error) return <p className="text-center mt-10 text-red-600">{error}</p>;
  if (!resultados || resultados.length === 0) return <p className="text-center mt-10 text-gray-600">No hay resultados para esta encuesta.</p>;

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <button
        onClick={() => navigate(-1)}
        className="mb-4 bg-gray-600 text-white px-3 py-2 rounded"
      >
        ⬅ Volver
      </button>

      <h2 className="text-2xl font-bold mb-6 text-center text-blue-700">
        Resultados de la Encuesta #{id}
      </h2>

      {/* Debug: mostrar datos crudos
      <pre className="bg-gray-200 p-4 rounded mb-6 overflow-auto">
        {JSON.stringify(resultados, null, 2)}
      </pre> */}

      {/* Render de resultados */}
      {resultados.map((r, idx) => {
        const preguntas = r.preguntas || [];

        return (
          <div key={idx} className="bg-white shadow rounded p-4 mb-4">
            <h3 className="font-semibold text-lg">{r.usuario}</h3>
            <p className="text-gray-700 mb-2">
              Puntaje: <b>{r.score}/{r.total}</b> {r.score === r.total ? "🏆" : ""}
            </p>

            {preguntas.length === 0 && <p>No hay respuestas registradas.</p>}

            {preguntas.map((p, i) => (
              <div key={i} className="border-b py-2">
                <p className="font-semibold">{p.pregunta || `Pregunta ${i+1}`}</p>
                <p className={p.isCorrect ? "text-green-600" : "text-red-600"}>
                  Respuesta: {p.respuestaUsuario || p.respuesta} {p.isCorrect ? "✅" : "❌"}
                </p>
                {p.correcta && !p.isCorrect && (
                  <p className="text-blue-600 text-sm">Correcta: {p.correcta}</p>
                )}
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
