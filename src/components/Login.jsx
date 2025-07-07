import React, { useState } from 'react';
import { gql, useMutation } from '@apollo/client';

const LOGIN_MUTATION = gql`
  mutation LoginUser($correo: String!, $contrasena: String!) {
    login(correo: $correo, contrasena: $contrasena)
  }
`;

function Login({ onLoginSuccess, onGoToRegister }) { // Nuevo prop: onGoToRegister
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [login, { loading, error }] = useMutation(LOGIN_MUTATION);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await login({ variables: { correo, contrasena } });
      if (data && data.login) {
        localStorage.setItem('token', data.login);
        alert('Login exitoso!');
        onLoginSuccess();
      }
    } catch (err) {
      alert(`Error de login: ${error.message}`);
    }
  };

  return (
    <div className="container">
      <h2>Iniciar Sesión</h2>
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
        <button type="submit" disabled={loading}>
          {loading ? 'Cargando...' : 'Entrar'}
        </button>
        {error && <p style={{ color: 'red' }}>{error.message}</p>}
      </form>
      <p>
        ¿No tienes una cuenta?{' '}
        <button type="button" onClick={onGoToRegister}> {/* Nuevo botón */}
          Regístrate aquí
        </button>
      </p>
    </div>
  );
}

export default Login;