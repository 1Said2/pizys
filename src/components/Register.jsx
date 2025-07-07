import React, { useState } from 'react';
import { gql, useMutation } from '@apollo/client';

// Mutación GraphQL para crear un nuevo usuario
const CREATE_USER_MUTATION = gql`
  mutation CreateUser($input: UserInput!) {
    createUser(input: $input) {
      cedula
      nombre
      correo
      estado
    }
  }
`;

function Register({ onRegisterSuccess, onGoToLogin }) {
  const [cedula, setCedula] = useState('');
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [createUser, { loading, error }] = useMutation(CREATE_USER_MUTATION);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await createUser({
        variables: {
          input: {
            cedula,
            nombre,
            correo,
            contrasena,
          },
        },
      });
      if (data && data.createUser) {
        alert('Usuario registrado exitosamente. Ahora puedes iniciar sesión.');
        onRegisterSuccess(); // Navega de vuelta a la pantalla de login
      }
    } catch (err) {
      alert(`Error al registrar usuario: ${error.message}`);
    }
  };

  return (
    <div className="container">
      <h2>Registrar Nuevo Usuario</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Cédula:</label>
          <input
            type="text"
            value={cedula}
            onChange={(e) => setCedula(e.target.value)}
            required
          />
        </div>
        <div>
          <label>Nombre:</label>
          <input
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            required
          />
        </div>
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
          {loading ? 'Registrando...' : 'Registrar'}
        </button>
        {error && <p style={{ color: 'red' }}>{error.message}</p>}
      </form>
      <p>
        ¿Ya tienes una cuenta?{' '}
        <button type="button" onClick={onGoToLogin}>
          Iniciar Sesión
        </button>
      </p>
    </div>
  );
}

export default Register;