import { useEffect, useState } from "react";

export default function Answer() {
  const [encuestas, setEncuestas] = useState([]);
  const [respuestas, setRespuestas] = useState({});
  const token = localStorage.getItem("token");

  useEffect(() => {
    fetch("http://localhost:5001/surveys/disponibles", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async res => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Error al cargar");
        return data;
      })
      .then(data => setEncuestas(data))
      .catch(err => console.error("Error al cargar encuestas:", err));
  }, []);

  const handleChange = (encuestaId, preguntaIndex, opcion) => {
    setRespuestas(prev => ({
      ...prev,
      [encuestaId]: {
        ...prev[encuestaId],
        [preguntaIndex]: opcion,
      },
    }));
  };

  const handleSubmit = async (encuestaId) => {
    const body = {
      encuestaId,
      respuestas: respuestas[encuestaId] || {},
    };

    const res = await fetch("http://localhost:5001/surveys/respuestas", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    });

    const data = await res.json();
    if (data.success) alert("✅ Respuesta enviada correctamente");
    else alert("❌ Error al enviar respuesta");
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4 text-center">Responder encuestas</h2>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.isArray(encuestas) && encuestas.map(e => (
          <div key={e.id} className="bg-white shadow-md rounded-lg p-4">
            <h3 className="text-lg font-semibold text-blue-700 mb-3">{e.titulo}</h3>

            {e.preguntas.map((p, i) => (
              <div key={i} className="mb-4">
                <p className="font-medium text-gray-800 mb-1">{p.texto}</p>

                {p.opciones.map((op, index) => (
                  <label key={index} className="flex items-center gap-2 mb-1">
                    <input
                      type="radio"
                      name={`pregunta-${e.id}-${i}`}
                      value={op}
                      onChange={() => handleChange(e.id, i, op)}
                    />
                    {op}
                  </label>
                ))}
              </div>
            ))}

            <button
              onClick={() => handleSubmit(e.id)}
              className="mt-3 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md"
            >
              Enviar respuestas
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
