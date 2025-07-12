import React from 'react';
import { gql, useQuery } from '@apollo/client';

const GET_USERS = gql`
  query GetUsers {
    users {
      cedula
      nombre
      correo
      estado
      roles {
        id
        nombre
        descripcion
      }
    }
  }
`;

function UserList() {
  const { loading, error, data } = useQuery(GET_USERS);

  if (loading) return <p>Cargando usuarios...</p>;
  if (error) {
    console.error("Error al obtener usuarios:", error);
    return <p style={{ color: 'red' }}>Error: {error.message}</p>;
  }

  return (
    <div style={{ marginTop: '20px' }}>
      <h3>👥 Lista de Usuarios</h3>
      {data.users && data.users.length > 0 ? (
        <div>
          {data.users.map(user => (
            <div key={user.cedula} className={`item-card ${user.estado ? 'active' : 'inactive'}`}>
              <h4>👤 {user.nombre}</h4>
              <p><strong>Cédula:</strong> {user.cedula}</p>
              <p><strong>Correo:</strong> {user.correo}</p>
              <p><strong>Estado:</strong> 
                <span style={{ 
                  color: user.estado ? '#10b981' : '#ef4444',
                  fontWeight: 'bold',
                  marginLeft: '8px'
                }}>
                  {user.estado ? '✅ Activo' : '❌ Inactivo'}
                </span>
              </p>
              <div style={{ marginTop: '15px' }}>
                <strong>🎭 Roles:</strong>
                {user.roles && user.roles.length > 0 ? (
                  <ul style={{ marginTop: '10px' }}>
                    {user.roles.map(role => (
                      <li key={role.id}>{role.nombre}</li>
                    ))}
                  </ul>
                ) : (
                  <p style={{ color: '#6b7280', fontStyle: 'italic', marginTop: '10px' }}>Sin roles asignados</p>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p>No hay usuarios registrados.</p>
      )}
    </div>
  );
}

export default UserList;