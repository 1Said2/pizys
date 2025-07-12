import React from 'react';
import { gql, useQuery } from '@apollo/client';

const GET_PIZZAS = gql`
  query GetPizzas {
    pizzas {
      id
      nombre
      descripcion
      precio
      disponible
      ingredientes {
        id
        nombre
        cantidad
      }
    }
  }
`;

function PizzaList() {
  const { loading, error, data } = useQuery(GET_PIZZAS);

  if (loading) return <p>Cargando pizzas...</p>;
  if (error) {
    console.error("Error al obtener pizzas:", error);
    return <p style={{ color: 'red' }}>Error al cargar el menú. Por favor, intenta nuevamente.</p>;
  }

  return (
    <div style={{ marginTop: '20px' }}>
      <h3>🍕 Nuestro Menú</h3>
      <p style={{ 
        textAlign: 'center', 
        color: '#6b7280', 
        marginBottom: '30px',
        fontSize: '16px'
      }}>
        Descubre nuestras deliciosas pizzas artesanales
      </p>
      
      {data.pizzas && data.pizzas.length > 0 ? (
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', 
          gap: '20px' 
        }}>
          {data.pizzas.map(pizza => (
            <div key={pizza.id} className={`item-card ${pizza.disponible ? 'active' : 'inactive'}`}>
              <h4>🍕 {pizza.nombre}</h4>
              <p style={{ 
                color: '#6b7280', 
                marginBottom: '15px',
                lineHeight: '1.5'
              }}>
                {pizza.descripcion}
              </p>
              
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                marginBottom: '15px'
              }}>
                <span style={{ 
                  color: '#10b981',
                  fontWeight: 'bold',
                  fontSize: '1.5rem'
                }}>
                  ${pizza.precio}
                </span>
                
                <span style={{ 
                  color: pizza.disponible ? '#10b981' : '#ef4444',
                  fontWeight: 'bold',
                  padding: '4px 12px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  backgroundColor: pizza.disponible ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)'
                }}>
                  {pizza.disponible ? '✅ Disponible' : '❌ No disponible'}
                </span>
              </div>
              
              <div style={{ marginTop: '15px' }}>
                <strong style={{ color: '#4a5568' }}>🥬 Ingredientes:</strong>
                {pizza.ingredientes && pizza.ingredientes.length > 0 ? (
                  <ul style={{ 
                    marginTop: '10px',
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '8px'
                  }}>
                    {pizza.ingredientes.map(ingrediente => (
                      <li key={ingrediente.id} style={{
                        background: '#f3f4f6',
                        padding: '4px 8px',
                        borderRadius: '12px',
                        fontSize: '12px',
                        color: '#4a5568',
                        border: 'none',
                        boxShadow: 'none'
                      }}>
                        {ingrediente.nombre} ({ingrediente.cantidad}g)
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p style={{ color: '#6b7280', fontStyle: 'italic', marginTop: '10px' }}>
                    Sin ingredientes especificados
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p style={{ textAlign: 'center', color: '#6b7280' }}>
          No hay pizzas disponibles en este momento.
        </p>
      )}
    </div>
  );
}

export default PizzaList;