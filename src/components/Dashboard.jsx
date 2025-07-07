// PIZYS/src/components/Dashboard.jsx
import React from 'react';
import { gql, useQuery } from '@apollo/client';

// Define la misma query para obtener el usuario actual
const GET_CURRENT_USER = gql`
  query GetCurrentUser {
    me {
      cedula
      nombre
      correo
    }
  }
`;

function Dashboard({ onLogout }) {
  // Aquí podemos usar useQuery directamente, ya que App.jsx se asegura de que el token exista
  const { loading, error, data } = useQuery(GET_CURRENT_USER, {
    fetchPolicy: 'network-only', // Para asegurar que siempre obtenemos los datos más recientes
  });

  if (loading) return <p>Cargando información del usuario...</p>;
  if (error) {
    // Si hay un error aquí (ej. token inválido), App.jsx ya lo manejará,
    // pero podemos añadir una lógica de fallback si queremos.
    console.error("Error en Dashboard al obtener usuario:", error);
    return <p style={{ color: 'red' }}>No se pudo cargar la información del usuario.</p>;
  }

  return (
    <div className="App">
      <h1>Bienvenido, {data.me.nombre}!</h1>
      <p>Cédula: {data.me.cedula}</p>
      <p>Correo: {data.me.correo}</p>
      <button onClick={onLogout}>Cerrar Sesión</button>
      {/* Aquí puedes añadir todo el contenido adicional de tu dashboard */}
      {/* Por ejemplo: Listas de pizzas, información de pedidos, etc. */}
    </div>
  );
}

export default Dashboard;