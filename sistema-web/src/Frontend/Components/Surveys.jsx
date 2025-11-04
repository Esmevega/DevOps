import { useEffect, useState } from "react";
import { Link } from "react-router-dom";


export default function Surveys() {
  const [encuestas, setEncuestas] = useState([]);
  const [titulo, setTitulo] = useState("");
  const [preguntas, setPreguntas] = useState([
    { texto: "", opciones: ["", "", "", ""], correcta: "" }
  ]);
  const [mensaje, setMensaje] = useState("");
  const [editId, setEditId] = useState(null);

  const token = localStorage.getItem("token");

  const fetchEncuestas = async () => {
    try {
      const res = await fetch("http://localhost:5001/surveys", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setEncuestas(data);
    } catch (err) {
      setMensaje("Error al cargar encuestas");
    }
  };

  useEffect(() => {
    fetchEncuestas();
  }, []);

  const agregarPregunta = () => {
    setPreguntas([
      ...preguntas,
      { texto: "", opciones: ["", "", "", ""], correcta: "" }
    ]);
  };

  const handlePreguntaText = (i, value) => {
    const copy = [...preguntas];
    copy[i].texto = value;
    setPreguntas(copy);
  };

  const handleOpcionChange = (iPregunta, iOpcion, value) => {
    const copy = [...preguntas];
    copy[iPregunta].opciones[iOpcion] = value;
    setPreguntas(copy);
  };

  const handleCorrecta = (i, value) => {
    const copy = [...preguntas];
    copy[i].correcta = value;
    setPreguntas(copy);
  };

  const handleGuardar = async () => {
    if (!titulo.trim()) return alert("Ingresa un título");

    for (const p of preguntas) {
      if (!p.texto.trim()) return alert("Pregunta vacía");
      if (p.opciones.some(op => !op.trim()))
        return alert("Todas las opciones son obligatorias");
      if (!p.correcta) return alert("Selecciona la opción correcta");
    }

    const url = editId
      ? `http://localhost:5001/surveys/${editId}`
      : "http://localhost:5001/surveys";

    const method = editId ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ titulo, preguntas })
    });

    const data = await res.json();
    if (!data.success && !data.mensaje) return alert("Error en guardado");

    setMensaje(editId ? "✅ Encuesta actualizada" : "✅ Encuesta creada");
    setTitulo("");
    setPreguntas([{ texto: "", opciones: ["", "", "", ""], correcta: "" }]);
    setEditId(null);
    fetchEncuestas();
  };

  const handleEditar = (enc) => {
    setEditId(enc.id);
    setTitulo(enc.titulo);

    fetch(`http://localhost:5001/surveys/disponibles`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        const encuesta = data.find(x => x.id === enc.id);
        if (encuesta) {
          // ✅ Asegurar que opciones vengan como array
          const formatted = encuesta.preguntas.map(p => ({
            texto: p.texto,
            opciones: Array.isArray(p.opciones) ? p.opciones : JSON.parse(p.opciones || "[]"),
            correcta: p.correcta
          }));
          setPreguntas(formatted);
        }
      });
  };

  const handleEliminar = async (id) => {
    if (!confirm("¿Eliminar encuesta?")) return;

    await fetch(`http://localhost:5001/surveys/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` }
    });

    setMensaje("✅ Encuesta eliminada");
    fetchEncuestas();
  };

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <h2 className="text-3xl font-bold text-center text-blue-800 mb-6">
        Encuestas
      </h2>
      
      <div className="max-w-3xl mx-auto bg-white shadow-md p-5 rounded-md mb-6">
        <input
          className="border p-2 w-full mb-3"
          placeholder="Título de la encuesta"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
        />

        {preguntas.map((p, i) => (
          <div key={i} className="p-4 border rounded-md mb-4 bg-gray-50">
            <input
              className="border p-2 w-full mb-2"
              placeholder={`Pregunta ${i + 1}`}
              value={p.texto}
              onChange={(e) => handlePreguntaText(i, e.target.value)}
            />

            <div className="grid grid-cols-2 gap-2 mb-2">
              {p.opciones.map((op, j) => (
                <input
                  key={j}
                  className="border p-2"
                  placeholder={`Opción ${j + 1}`}
                  value={op}
                  onChange={(e) => handleOpcionChange(i, j, e.target.value)}
                />
              ))}
            </div>

            <select
              className="border p-2 w-full"
              value={p.correcta}
              onChange={(e) => handleCorrecta(i, e.target.value)}
            >
              <option value="">Selecciona la respuesta correcta</option>
              {p.opciones.map((op, idx) => (
                <option key={idx} value={op}>{op}</option>
              ))}
            </select>
          </div>
        ))}

        <button className="bg-yellow-500 text-white px-3 py-1 rounded mr-2"
          onClick={agregarPregunta}>
          + Agregar pregunta
        </button>

        <button className="bg-blue-600 text-white px-4 py-2 rounded"
          onClick={handleGuardar}>
          {editId ? "Actualizar encuesta" : "Crear encuesta"}
        </button>

        {mensaje && <p className="text-green-600 mt-2">{mensaje}</p>}
      </div>



      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {encuestas.map(e => (
          <div key={e.id} className="bg-white shadow rounded p-4">
            <h4 className="font-bold">{e.titulo}</h4>
            <p>Preguntas: {e.total_preguntas}</p>

            <button
              onClick={() => handleEditar(e)}
              className="bg-green-600 text-white px-3 py-1 rounded mr-2"
            >
              Editar
            </button>

            <button
              onClick={() => handleEliminar(e.id)}
              className="bg-red-600 text-white px-3 py-1 rounded"
            >
              Eliminar
            </button>
              <Link to={`/resultsAnswer/${e.id}`}>
                <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1 rounded mt-2">
                📊 Ver resultados
                </button>
              </Link>

          </div>
        ))}
      </div>
    </div>
  );
}
