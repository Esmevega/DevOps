import { useEffect, useState } from "react";

export default function Results() {
  const [resultados, setResultados] = useState([]);
  const token = localStorage.getItem("token");

  useEffect(() => {
    fetch(`http://localhost:5001/surveys/respuestas`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(async res => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Error al cargar");
        return data;
      })
      .then(data => setResultados(data))
      .catch(err => console.error("Error cargando respuestas:", err));
  }, []);

  const renderRespuestas = (r) => {
    const raw = r.respuestas;

    // caso ideal: ya es un array de objetos [{ pregunta, respuesta, correcta }, ...]
    if (Array.isArray(raw)) {
      return raw.map((resp, i) => (
        <div key={i} className="mb-2 border-b pb-2">
          <p className="font-semibold text-gray-800">{resp.pregunta || `Pregunta ${i + 1}`}</p>

          <p>
            <span className="text-gray-700">Respuesta: </span>
            <span className={
              resp.correcta !== undefined && resp.respuesta === resp.correcta
                ? "text-green-600 font-bold"
                : "text-gray-800 font-medium"
            }>
              {resp.respuesta}
            </span>
          </p>

          {resp.correcta !== undefined && (
            <p className="text-sm text-gray-600">Correcta: <b>{resp.correcta}</b></p>
          )}

          {resp.correcta !== undefined && (
            <span className={`mt-1 text-xs font-bold ${resp.respuesta === resp.correcta ? "text-green-700" : "text-red-700"}`}>
              {resp.respuesta === resp.correcta ? "✅ Correcta" : "❌ Incorrecta"}
            </span>
          )}
        </div>
      ));
    }

    // si es objeto (ej: { "0": "CDMX", "1": "Otro" } )
    if (raw && typeof raw === "object") {
      return Object.entries(raw).map(([key, value], i) => (
        <div key={i} className="mb-2 border-b pb-2">
          <p className="font-semibold text-gray-800">Pregunta {key}</p>
          <p><span className="text-gray-700">Respuesta: </span><span className="text-gray-800 font-medium">{String(value)}</span></p>
        </div>
      ));
    }

    // vacío o desconocido
    return <p className="text-sm text-gray-600">No hay respuestas registradas.</p>;
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h2 className="text-2xl font-bold mb-4 text-center text-blue-700">
        Resultados de Encuestas
      </h2>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {resultados.length === 0 && <p className="text-center col-span-full">No hay resultados todavía.</p>}

        {resultados.map((r, index) => (
          <div key={index} className="bg-white shadow-md rounded-lg p-4">
            <h3 className="text-lg font-semibold text-blue-600 mb-2">
              {r.titulo || `Encuesta #${r.encuesta_id || r.id || "?"}`}
            </h3>

            <p className="text-sm text-gray-700 mb-2">
              <b>Usuario:</b> {r.usuario || r.usuario_email || "Anónimo"}
            </p>

            <p className="text-sm text-gray-500 mb-3">Fecha: {r.fecha || r.fecha_respuesta || "—"}</p>

            {renderRespuestas(r)}
          </div>
        ))}
      </div>
    </div>
  );
}
