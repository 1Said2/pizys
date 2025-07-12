import React from 'react';
import { gql, useQuery } from '@apollo/client';

const GET_ROLES = gql`
  query GetRoles {
    roles {
      id
      nombre
      descripcion
      estado
      funciones {
        id
        nombre
        descripcion
      }
    }
  }
`;

function RoleList() {
  const { loading, error, data } = useQuery(GET_ROLES);

  if (loading) return <p>Cargando roles...</p>;
  if (error) {
    console.error("Error al obtener roles:", error);
    return <p style={{ color: 'red' }}>Error: {error.message}</p>;
  }

  return (
    <div style={{ marginTop: '20px' }}>
      <h3>🎭 Lista de Roles</h3>
      {data.roles && data.roles.length > 0 ? (
        <div>
          {data.roles.map(role => (
            <div key={role.id} className={`item-card ${role.estado ? 'active' : 'inactive'}`}>
              <h4>🎭 {role.nombre}</h4>
              <p><strong>Descripción:</strong> {role.descripcion}</p>
              <p><strong>Estado:</strong> 
                <span style={{ 
                  color: role.estado ? '#10b981' : '#ef4444',
                  fontWeight: 'bold',
                  marginLeft: '8px'
                }}>
                  {role.estado ? '✅ Activo' : '❌ Inactivo'}
                </span>
              </p>
              <div style={{ marginTop: '15px' }}>
                <strong>🔧 Permisos asignados:</strong>
                {role.funciones && role.funciones.length > 0 ? (
                  <ul style={{ marginTop: '10px' }}>
                    {role.funciones.map(funcion => (
                      <li key={funcion.id}>
                        <strong>{funcion.nombre}</strong> - {funcion.descripcion}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p style={{ color: '#6b7280', fontStyle: 'italic', marginTop: '10px' }}>Sin permisos asignados</p>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p>No hay roles registrados.</p>
      )}
    </div>
  );
}

export default RoleList;