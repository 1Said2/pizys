import React from 'react';
import { gql, useQuery } from '@apollo/client';

const GET_PIZZAS = gql`
  query GetPizzas {
    pizzas {
      piz_id
      piz_name
      piz_origin
      piz_state
      piz_calories
      ingredients {
        piz_ing_quantity
        ing_id
        ing_name
        ing_calories
        ing_state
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
            <div key={pizza.piz_id} className={`item-card ${pizza.piz_state ? 'active' : 'inactive'}`}>
              <h4>🍕 {pizza.piz_name}</h4>
              <p style={{ 
                color: '#6b7280', 
                marginBottom: '10px',
                lineHeight: '1.5'
              }}>
                Origen: <strong>{pizza.piz_origin}</strong>
              </p>
              
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                marginBottom: '10px'
              }}>
                <span style={{ 
                  color: '#10b981',
                  fontWeight: 'bold',
                  fontSize: '1.2rem'
                }}>
                  {pizza.piz_calories} Info. Nutricional
                </span>
                
                <span style={{ 
                  color: pizza.piz_state ? '#10b981' : '#ef4444',
                  fontWeight: 'bold',
                  padding: '4px 12px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  backgroundColor: pizza.piz_state ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)'
                }}>
                  {pizza.piz_state ? '✅ Disponible' : '❌ No disponible'}
                </span>
              </div>
              
              <div style={{ marginTop: '10px' }}>
                <strong style={{ color: '#4a5568' }}>🥬 Ingredientes:</strong>
                {pizza.ingredients && pizza.ingredients.length > 0 ? (
                  <ul style={{ 
                    marginTop: '10px',
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '8px'
                  }}>
                    {pizza.ingredients.map(ing => (
                      <li key={ing.ing_id} style={{
                        background: '#f3f4f6',
                        padding: '4px 8px',
                        borderRadius: '12px',
                        fontSize: '12px',
                        color: '#4a5568',
                        border: 'none',
                        boxShadow: 'none'
                      }}>
                        {ing.ing_name} ({ing.piz_ing_quantity}g, {ing.ing_calories} kcal)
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