// PIZYS/src/App.jsx
import React, { useState, useEffect } from 'react';
import { gql, useQuery } from '@apollo/client';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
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

  const { loading, error, data, refetch } = useQuery(GET_CURRENT_USER, {
    skip: !isAuthenticated,
    fetchPolicy: 'network-only',
  });

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    refetch();
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
  };

  // Si no está autenticado, mostrar login
  if (!isAuthenticated) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  // Si está autenticado, mostrar dashboard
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

export default App;