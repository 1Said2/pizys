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
  const [statusMessage, setStatusMessage] = useState('');
  const [login, { loading, error }] = useMutation(LOGIN_MUTATION);

  const showMessage = (message, type = 'success') => {
    setStatusMessage({ text: message, type });
    setTimeout(() => setStatusMessage(''), 5000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!correo || !contrasena) {
      showMessage('Por favor completa todos los campos', 'error');
      return;
    }

    try {
      const { data } = await login({ variables: { correo, contrasena } });
      if (data && data.login) {
        localStorage.setItem('token', data.login);
        showMessage('✅ Acceso autorizado. Cargando sistema...', 'success');
        setTimeout(() => {
          onLoginSuccess();
        }, 1500);
      }
    } catch (err) {
      console.error('Error de login:', err);
      
      let errorMessage = 'Error de autenticación';
      
      if (err.message.includes('inactiva')) {
        errorMessage = '🚫 ' + err.message;
      } else if (err.message.includes('Credenciales inválidas')) {
        errorMessage = '❌ Correo o contraseña incorrectos';
      } else if (err.message.includes('Network')) {
        errorMessage = '🌐 Error de conexión. Verifica tu internet.';
      } else {
        errorMessage = `❌ ${err.message}`;
      }
      
      showMessage(errorMessage, 'error');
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
        
        {/* Mensaje de estado */}
        {statusMessage && (
          <div style={{
            background: statusMessage.type === 'error' ? 'rgba(220, 53, 69, 0.1)' : 'rgba(16, 185, 129, 0.1)',
            color: statusMessage.type === 'error' ? '#dc3545' : '#10b981',
            padding: '15px 20px',
            borderRadius: '10px',
            margin: '15px 0',
            border: `2px solid ${statusMessage.type === 'error' ? '#dc3545' : '#10b981'}`,
            textAlign: 'center',
            fontSize: '14px',
            fontWeight: '600',
            boxShadow: statusMessage.type === 'error' ? 
              '0 4px 12px rgba(220, 53, 69, 0.15)' : 
              '0 4px 12px rgba(16, 185, 129, 0.15)'
          }}>
            {statusMessage.text}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="correo">📧 Correo Electrónico</label>
            <input
              id="correo"
              type="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              placeholder="usuario@empresa.com"
              required
              disabled={loading}
              style={{
                opacity: loading ? 0.7 : 1,
                cursor: loading ? 'not-allowed' : 'text'
              }}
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
              disabled={loading}
              style={{
                opacity: loading ? 0.7 : 1,
                cursor: loading ? 'not-allowed' : 'text'
              }}
            />
          </div>
          
          <button 
            type="submit" 
            disabled={loading} 
            className="login-button"
            style={{
              opacity: loading ? 0.8 : 1,
              cursor: loading ? 'not-allowed' : 'pointer'
            }}
          >
            {loading ? '🔄 Verificando acceso...' : '🚀 Iniciar Sesión'}
          </button>
          
          {error && (
            <div className="error-message" style={{
              background: 'rgba(220, 53, 69, 0.1)',
              color: '#dc3545',
              padding: '12px',
              borderRadius: '8px',
              margin: '10px 0',
              border: '1px solid #dc3545',
              textAlign: 'center'
            }}>
              ❌ {error.message}
            </div>
          )}
        </form>
        
        <div className="login-footer">
          <p>¿Problemas para acceder? Contacta a tu administrador del sistema</p>
          
          {/* Información de seguridad */}
          <div style={{ 
            background: 'rgba(59, 130, 246, 0.1)', 
            padding: '12px', 
            borderRadius: '8px', 
            marginTop: '15px',
            border: '1px solid rgba(59, 130, 246, 0.2)'
          }}>
            <p style={{ margin: 0, color: '#1d4ed8', fontSize: '12px', textAlign: 'center' }}>
              🔒 Tu información está protegida con encriptación de nivel empresarial
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;