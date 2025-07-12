import React, { useState } from 'react';
import { gql, useMutation } from '@apollo/client';

const LOGIN_MUTATION = gql`
  mutation LoginUser($correo: String!, $contrasena: String!) {
    login(correo: $correo, contrasena: $contrasena)
  }
`;

function Login({ onLoginSuccess, onCancel }) {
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
    <div className="App">
      <div className="container">
        <h2>🍕 PIZYS - Iniciar Sesión</h2>
        <form onSubmit={handleSubmit}>
          <div>
            <label>Correo:</label>
            <input
              type="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              required
            />
          </div>
          <div>
            <label>Contraseña:</label>
            <input
              type="password"
              value={contrasena}
              onChange={(e) => setContrasena(e.target.value)}
              required
            />
          </div>
          <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
            <button type="submit" disabled={loading} style={{ flex: 1 }}>
              {loading ? 'Cargando...' : 'Entrar'}
            </button>
            <button 
              type="button" 
              onClick={onCancel}
              style={{ 
                flex: 1,
                background: 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)'
              }}
            >
              Cancelar
            </button>
          </div>
          {error && <p style={{ color: 'red' }}>{error.message}</p>}
        </form>
      </div>
    </div>
  );
}

export default Login;