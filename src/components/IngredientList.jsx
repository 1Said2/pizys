import React from 'react';
import { gql, useQuery } from '@apollo/client';
const GET_INGREDIENTS = gql`
  query GetIngredients {
    ingredients {
      ing_id
      ing_name
      ing_calories
      ing_state
    }
  }
`;

function IngredientList() {
  const { loading, error, data } = useQuery(GET_INGREDIENTS);

  if (loading) return <p>Cargando ingredientes...</p>;
  if (error) {
    console.error("Error al obtener ingredientes:", error);
    return <p style={{ color: 'red' }}>Error al cargar los ingredientes. Por favor, intenta nuevamente.</p>;
  }

  return (
    <div style={{ marginTop: '20px' }}>
      <h3>🥗 Ingredientes Disponibles</h3>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '20px',
        marginTop: '20px'
      }}>
        {data.ingredients.map(ingredient => (
          <div
            key={ingredient.ing_id}
            style={{
              background: '#fff',
              borderRadius: '12px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              position: 'relative',
              transition: 'transform 0.18s cubic-bezier(.4,2,.6,1), box-shadow 0.18s cubic-bezier(.4,2,.6,1)',
              willChange: 'transform, box-shadow',
              cursor: 'pointer'
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'translateY(-6px) scale(1.03)';
              e.currentTarget.style.boxShadow = '0 8px 24px rgba(118,75,162,0.13)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'none';
              e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.07)';
            }}
          >
            <h4 style={{ color: '#764ba2', marginBottom: 8 }}>{ingredient.ing_name}</h4>
            <p style={{ color: '#4a5568', marginBottom: 6 }}>
              <strong>Calorías:</strong> {ingredient.ing_calories} kcal
            </p>
            <span style={{
              display: 'inline-block',
              background: ingredient.ing_state ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
              color: ingredient.ing_state ? '#10b981' : '#ef4444',
              fontWeight: 600,
              borderRadius: 20,
              fontSize: 13,
              padding: '2px 14px',
              marginBottom: 16
            }}>
              {ingredient.ing_state ? 'Disponible' : 'No Disponible'}
            </span>
            <div style={{ display: 'flex', gap: 10, marginTop: 'auto' }}>
              <button
                style={{
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: 8,
                  padding: '6px 18px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontSize: 14
                }}
                onClick={() => alert('Función de editar próximamente')}
              >
                ✏️ Editar
              </button>
              <button
                style={{
                  background: '#ef4444',
                  color: 'white',
                  border: 'none',
                  borderRadius: 8,
                  padding: '6px 18px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontSize: 14
                }}
                onClick={() => alert('Función de eliminar próximamente')}
              >
                🗑️ Eliminar
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default IngredientList;
