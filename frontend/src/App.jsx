// Componente principal da aplicação
import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useParams } from 'react-router-dom';
import CriarEnquete from './components/CriarEnquete';
import VisualizarEnquete from './components/VisualizarEnquete';
import './App.css';

// Componente para redirecionar após criar enquete
function RedirecionarEnquete() {
  const navigate = useNavigate();
  const { id } = useParams();
  
  useEffect(() => {
    // Redireciona para a página de visualização da enquete criada
    navigate(`/enquete/${id}`, { replace: true });
  }, [id, navigate]);
  
  return <div>Redirecionando...</div>;
}

// Componente principal App
function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <header className="cabecalho">
          <h1>Sistema de Enquetes em Tempo Real</h1>
        </header>
        
        <main className="conteudo">
          <Routes>
            {/* Rota para criar uma nova enquete */}
            <Route path="/" element={<CriarEnquete />} />
            
            {/* Rota para visualizar e votar em uma enquete */}
            <Route path="/enquete/:id" element={<VisualizarEnquete />} />
            
            {/* Rota auxiliar para redirecionamento */}
            <Route path="/nova-enquete/:id" element={<RedirecionarEnquete />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;

