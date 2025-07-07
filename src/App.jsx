// PIZYS/src/App.jsx
import React, { useState, useEffect } from 'react';
import { gql, useQuery } from '@apollo/client';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard'; 
import './App.css';

// La query GET_CURRENT_USER puede quedar aquí si quieres que App.jsx maneje el 'me' directamente,
// o puedes moverla completamente a Dashboard.jsx si Dashboard es el único lugar que la usa.
// Para el flujo actual, tenerla en App.jsx para el efecto inicial y la lógica de redirección sigue siendo útil.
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
  const [currentScreen, setCurrentScreen] = useState(isAuthenticated ? 'app' : 'login');

  const { loading, error, data, refetch } = useQuery(GET_CURRENT_USER, {
    skip: !isAuthenticated,
    fetchPolicy: 'network-only',
  });

  useEffect(() => {
    if (isAuthenticated) {
      refetch();
      setCurrentScreen('app');
    } else {
      setCurrentScreen('login');
    }
  }, [isAuthenticated, refetch]);

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
    setCurrentScreen('login');
  };

  const handleGoToRegister = () => {
    setCurrentScreen('register');
  };

  const handleRegisterSuccess = () => {
    setCurrentScreen('login');
  };

  const handleGoToLogin = () => {
    setCurrentScreen('login');
  };

  if (currentScreen === 'login') {
    return <Login onLoginSuccess={handleLoginSuccess} onGoToRegister={handleGoToRegister} />;
  }

  if (currentScreen === 'register') {
    return <Register onRegisterSuccess={handleRegisterSuccess} onGoToLogin={handleGoToLogin} />;
  }

  if (loading) return <p>Cargando información...</p>;
  if (error) {
    console.error("Error en App al obtener usuario:", error);
    if (error.message === 'No autenticado') {
      handleLogout();
      alert('Tu sesión ha expirado o es inválida. Por favor, inicia sesión de nuevo.');
      return <Login onLoginSuccess={handleLoginSuccess} onGoToRegister={handleGoToRegister} />;
    }
    return <p style={{ color: 'red' }}>Error: {error.message}</p>;
  }

  return <Dashboard onLogout={handleLogout} />;
}

export default App;