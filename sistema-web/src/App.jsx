import React from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import Login from "./Frontend/Components/Login";
import Register from "./Frontend/Components/Register";
import Surveys from "./Frontend/Components/Surveys";
import Results from "./Frontend/Components/Results";
import Answer from "./Frontend/Components/Answer";
import ResultsAnswer from "./Frontend/Components/ResultsAnswer";

function App() {
  return (
    <Router>
      <nav style={{ padding: "10px", background: "#eee" }}>
        <Link to="/login" style={{ margin: "10px" }}>Login</Link>
        <Link to="/register" style={{ margin: "10px" }}>Registro</Link>
        <Link to="/surveys" style={{ margin: "10px" }}>Encuestas</Link>
        <Link to="/results" style={{ margin: "10px" }}>Resultados</Link>
        <Link to="/answer" style={{ margin: "10px" }}>Responder</Link>
      </nav>

      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/surveys" element={<Surveys />} />
        <Route path="/results" element={<Results />} />
        <Route path="/answer" element={<Answer />} />
        <Route path="/resultsAnswer/:id" element={<ResultsAnswer />} />
      </Routes>
    </Router>
  );
}

export default App;

