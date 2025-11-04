import { useState } from "react";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mensaje, setMensaje] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:5000/api/usuarios/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password })
      });
      const data = await res.json();
      setMensaje(data.mensaje || data.error);
    } catch (error) {
      setMensaje("Error al registrar");
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl shadow-md w-80">
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">
          Registro
        </h2>

        <input 
          type="text" 
          placeholder="Nombre" 
          value={name} 
          onChange={e => setName(e.target.value)} 
          className="w-full p-2 border rounded mb-4"
          required />

        <input 
          type="email" 
          placeholder="Correo" 
          value={email} 
          onChange={e => setEmail(e.target.value)} 
          className="w-full p-2 border rounded mb-4"
          required />

        <input 
          type="password" 
          placeholder="Contraseña" 
          value={password} 
          onChange={e => setPassword(e.target.value)} 
          className="w-full p-2 border rounded mb-4"
          required />

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
        >
          Registrarse
        </button>

        {mensaje && <p className="mt-4 text-center text-red-500">{mensaje}</p>}
        
      </form>
    </div>
  );
}
