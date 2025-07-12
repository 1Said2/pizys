import React from 'react';
import { gql, useQuery } from '@apollo/client';

const GET_FUNCTIONS = gql`
  query GetFunctions {
    functions {
      id
      nombre
      descripcion
    }
  }
`;

function FunctionList() {
  const { loading, error, data } = useQuery(GET_FUNCTIONS);

  if (loading) return <p>Cargando funciones...</p>;
  if (error) {
    console.error("Error al obtener funciones:", error);
    return <p style={{ color: 'red' }}>Error: {error.message}</p>;
  }

  return (
    <div style={{ marginTop: '20px' }}>
      <h3>🔧 Lista de Funciones (Permisos)</h3>
      {data.functions && data.functions.length > 0 ? (
        <div>
          {data.functions.map(func => (
            <div key={func.id} className="item-card active">
              <h4>🔧 {func.nombre}</h4>
              <p><strong>Descripción:</strong> {func.descripcion}</p>
            </div>
          ))}
        </div>
      ) : (
        <p>No hay funciones registradas.</p>
      )}
    </div>
  );
}

export default FunctionList;