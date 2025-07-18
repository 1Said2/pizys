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
    errorPolicy: 'all' // Capturar todos los errores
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
  if (loading) return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      minHeight: '100vh',
      flexDirection: 'column',
      gap: '20px'
    }}>
      <div style={{ fontSize: '48px' }}>🔄</div>
      <p style={{ fontSize: '18px', color: '#4a5568' }}>Cargando información del usuario...</p>
    </div>
  );

  if (error) {
    console.error("Error en App al obtener usuario:", error);
    
    // Si es error de autenticación o usuario inactivo, hacer logout
    if (error.message.includes('No autenticado') || error.message.includes('inactivo')) {
      handleLogout();
      return null;
    }
    
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '100vh',
        flexDirection: 'column',
        gap: '20px',
        padding: '20px'
      }}>
        <div style={{ fontSize: '64px' }}>❌</div>
        <h2 style={{ color: '#dc3545', textAlign: 'center' }}>Error del Sistema</h2>
        <p style={{ color: '#6b7280', textAlign: 'center', maxWidth: '500px' }}>
          {error.message}
        </p>
        <button 
          onClick={handleLogout}
          style={{
            background: 'linear-gradient(135deg, #dc3545 0%, #c82333 100%)',
            color: 'white',
            padding: '12px 24px',
            border: 'none',
            borderRadius: '8px',
            fontSize: '16px',
            fontWeight: '600',
            cursor: 'pointer'
          }}
        >
          🔄 Reintentar Login
        </button>
      </div>
    );
  }

  return <Dashboard user={data.me} onLogout={handleLogout} />;
}

export default App;