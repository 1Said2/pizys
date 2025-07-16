import React, { useState } from 'react';
import { gql, useMutation } from '@apollo/client';

const LOGIN_MUTATION = gql`
  mutation LoginUser($correo: String!, $contrasena: String!) {
    login(correo: $correo, contrasena: $contrasena)
  }
`;

function Login({ onLoginSuccess }) {
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [login, { loading, error }] = useMutation(LOGIN_MUTATION);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await login({ variables: { correo, contrasena } });
      if (data && data.login) {
        localStorage.setItem('token', data.login);
        alert('¡Bienvenido al sistema!');
        onLoginSuccess();
      }
    } catch (err) {
      alert(`Error de login: ${err.message}`);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-header">
          <h1>🍕 PIZYS</h1>
          <h2>Sistema de Gestión</h2>
          <p>Inicia sesión para acceder al sistema</p>
        </div>
        
        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="correo">📧 Correo Electrónico</label>
            <input
              id="correo"
              type="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              placeholder="usuario@pizys.com"
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="contrasena">🔒 Contraseña</label>
            <input
              id="contrasena"
              type="password"
              value={contrasena}
              onChange={(e) => setContrasena(e.target.value)}
              placeholder="Ingresa tu contraseña"
              required
            />
          </div>
          
          <button type="submit" disabled={loading} className="login-button">
            {loading ? '🔄 Cargando...' : '🚀 Iniciar Sesión'}
          </button>
          
          {error && (
            <div className="error-message">
              ❌ {error.message}
            </div>
          )}
        </form>
        
        <div className="login-footer">
          <p>¿Problemas para acceder? Contacta a tu administrador</p>
        </div>
      </div>
    </div>
  );
}

export default Login;