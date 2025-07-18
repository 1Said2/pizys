import React, { useState } from 'react';
import { gql, useQuery } from '@apollo/client';
import AddIngredient from './AddIngredient';
import EditIngredient from './EditIngredient';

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

function IngredientList({ canManage = false }) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingIngredient, setEditingIngredient] = useState(null);
  const { loading, error, data, refetch } = useQuery(GET_INGREDIENTS);

  if (loading) return <p>Cargando ingredientes...</p>;
  if (error) {
    console.error("Error al obtener ingredientes:", error);
    return <p style={{ color: 'red' }}>Error al cargar los ingredientes. Por favor, intenta nuevamente.</p>;
  }

  return (
    <div style={{ marginTop: '20px' }}>
      {showAddForm && (
        <AddIngredient
          onIngredientAdded={() => {
            setShowAddForm(false);
            refetch();
          }}
        />
      )}
      {editingIngredient && (
        <EditIngredient
          ingredient={editingIngredient}
          onIngredientUpdated={() => {
            setEditingIngredient(null);
            refetch();
          }}
          onCancel={() => setEditingIngredient(null)}
        />
      )}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3>🥗 Ingredientes Disponibles</h3>
        {canManage && (
          <button 
            style={{
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              color: 'white',
              padding: '10px 20px',
              fontSize: '14px',
              fontWeight: '600'
            }}
            onClick={() => setShowAddForm(true)}
          >
            ➕ Agregar Ingrediente
          </button>
        )}
      </div>
      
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
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'flex-start' }}>
              <div style={{ flex: 1 }}>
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
              </div>
              
              {canManage && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginLeft: '15px' }}>
                  <button
                    style={{
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      color: 'white',
                      border: 'none',
                      borderRadius: 8,
                      padding: '6px 12px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      fontSize: 12
                    }}
                    onClick={() => setEditingIngredient(ingredient)}
                  >
                    ✏️ Editar
                  </button>
                  <button
                    style={{
                      background: ingredient.ing_state ? '#ef4444' : '#10b981',
                      color: 'white',
                      border: 'none',
                      borderRadius: 8,
                      padding: '6px 12px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      fontSize: 12
                    }}
                    onClick={() => alert('Función de cambiar estado próximamente')}
                  >
                    {ingredient.ing_state ? '🚫 Desactivar' : '✅ Activar'}
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default IngredientList;
