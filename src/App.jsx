// PIZYS/src/App.jsx
import React, { useState, useEffect } from 'react';
import { gql, useQuery } from '@apollo/client';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import PizzaList from './components/PizzaList';
import './App.css';

const GET_CURRENT_USER = gql`
  query GetCurrentUser {
    me {
      cedula
      nombre
      correo
    }
  }
`;

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('token'));
  const [currentScreen, setCurrentScreen] = useState('public'); // Cambiado a 'public' por defecto
  const [showLogin, setShowLogin] = useState(false);

  const { loading, error, data, refetch } = useQuery(GET_CURRENT_USER, {
    skip: !isAuthenticated,
    fetchPolicy: 'network-only',
  });

  useEffect(() => {
    if (isAuthenticated && data?.me) {
      setCurrentScreen('dashboard');
    }
  }, [isAuthenticated, data]);

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    setShowLogin(false);
    refetch();
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
    setCurrentScreen('public');
    setShowLogin(false);
  };

  const handleShowLogin = () => {
    setShowLogin(true);
  };

  const handleCancelLogin = () => {
    setShowLogin(false);
  };

  // Mostrar login modal
  if (showLogin) {
    return (
      <Login 
        onLoginSuccess={handleLoginSuccess} 
        onCancel={handleCancelLogin}
      />
    );
  }

  // Mostrar dashboard si está autenticado
  if (isAuthenticated && currentScreen === 'dashboard') {
    if (loading) return <p>Cargando información...</p>;
    if (error) {
      console.error("Error en App al obtener usuario:", error);
      if (error.message === 'No autenticado') {
        handleLogout();
        return null;
      }
      return <p style={{ color: 'red' }}>Error: {error.message}</p>;
    }
    return <Dashboard onLogout={handleLogout} />;
  }

  // Mostrar página pública por defecto
  return (
    <div className="App">
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: '30px' 
      }}>
        <h1>🍕 PIZYS - Menú de Pizzas</h1>
        <button 
          onClick={handleShowLogin}
          style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            padding: '10px 20px',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '600'
          }}
        >
          🔐 Iniciar Sesión
        </button>
      </div>
      <PizzaList />
    </div>
  );
}

export default App;