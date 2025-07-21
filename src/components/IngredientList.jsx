import React, { useState } from 'react';
import { gql, useQuery, useMutation } from '@apollo/client';
import { PERMISSIONS } from '../constants/permissions';
import { usePermissions } from '../hooks/usePermissions';
import AddIngredient from './AddIngredient';
import EditIngredient from './EditIngredient';
import Modal from './Modal';

const UPDATE_INGREDIENT = gql`
  mutation UpdateIngredient($ing_id: Int!, $ing_name: String!, $ing_calories: Float!, $ing_state: Boolean!) {
    updateIngredient(ing_id: $ing_id, ing_name: $ing_name, ing_calories: $ing_calories, ing_state: $ing_state) {
      ing_id
      ing_name
      ing_calories
      ing_state
    }
  }
`;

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
  const [updateIngredient] = useMutation(UPDATE_INGREDIENT);

  const [showAddForm, setShowAddForm] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [editingIngredient, setEditingIngredient] = useState(null);
  const { loading, error, data, refetch } = useQuery(GET_INGREDIENTS);
  const { hasPermission } = usePermissions();

  const canManageIngredients = hasPermission(PERMISSIONS.GESTIONAR_INGREDIENTES);

  const showMessage = (message, type = 'success') => {
    setStatusMessage({ text: message, type });
    setTimeout(() => setStatusMessage(''), 3000);
  };

  // Cambiar estado de ingrediente (activar/desactivar)
  const handleToggleState = async (ingredient) => {
    if (!canManageIngredients) {
      showMessage('No tienes permisos para cambiar el estado de ingredientes', 'error');
      return;
    }

    try {
      await updateIngredient({
        variables: {
          ing_id: Number(ingredient.ing_id),
          ing_name: ingredient.ing_name,
          ing_calories: ingredient.ing_calories,
          ing_state: !ingredient.ing_state
        }
      });
      refetch();
      showMessage(
        `Ingrediente ${!ingredient.ing_state ? 'activado' : 'desactivado'} correctamente`
      );
    } catch (err) {
      showMessage('Error al cambiar el estado: ' + err.message, 'error');
    }
  };

  // NUEVO: Función para manejar edición con validación de estado
  const handleEdit = (ingredient) => {
    if (!canManageIngredients) {
      showMessage('No tienes permisos para editar ingredientes', 'error');
      return;
    }
    
    // Verificar que el ingrediente esté activo
    if (!ingredient.ing_state) {
      showMessage('No se puede editar un ingrediente desactivado. Actívalo primero.', 'error');
      return;
    }
    
    setEditingIngredient(ingredient);
  };

  if (loading) return <p>Cargando ingredientes...</p>;
  if (error) {
    console.error("Error al obtener ingredientes:", error);
    return <p style={{ color: 'red' }}>Error al cargar los ingredientes. Por favor, intenta nuevamente.</p>;
  }

  return (
    <div style={{ marginTop: '20px' }}>
      {/* Mensaje de estado */}
      {statusMessage && (
        <div style={{
          background: statusMessage.type === 'error' ? 'rgba(220, 53, 69, 0.1)' : 'rgba(16, 185, 129, 0.1)',
          color: statusMessage.type === 'error' ? '#dc3545' : '#10b981',
          padding: '12px 20px',
          borderRadius: '8px',
          margin: '10px 0',
          border: `1px solid ${statusMessage.type === 'error' ? '#dc3545' : '#10b981'}`,
          textAlign: 'center'
        }}>
          {statusMessage.text}
        </div>
      )}

      {/* Modal para agregar */}
      <Modal open={showAddForm && canManageIngredients} onClose={() => setShowAddForm(false)}>
        <AddIngredient
          onIngredientAdded={() => {
            setShowAddForm(false);
            refetch();
            showMessage('Ingrediente agregado exitosamente');
          }}
        />
      </Modal>

      {/* Modal para editar */}
      <Modal open={!!editingIngredient} onClose={() => setEditingIngredient(null)}>
        {editingIngredient && (
          <EditIngredient
            ingredient={editingIngredient}
            onIngredientUpdated={() => {
              setEditingIngredient(null);
              refetch();
              showMessage('Ingrediente actualizado exitosamente');
            }}
            onCancel={() => setEditingIngredient(null)}
          />
        )}
      </Modal>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3>🥗 Gestión de Ingredientes</h3>
        {canManageIngredients && !showAddForm && (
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
      
      {canManageIngredients ? (
        <div style={{ 
          background: 'rgba(16, 185, 129, 0.1)', 
          padding: '15px', 
          borderRadius: '12px', 
          marginBottom: '20px',
          border: '1px solid rgba(16, 185, 129, 0.2)'
        }}>
          <p style={{ margin: 0, color: '#047857', fontWeight: '600' }}>
            🔧 <strong>Modo Gestión:</strong> Puedes crear, editar y cambiar estado de ingredientes
          </p>
        </div>
      ) : (
        <div style={{ 
          background: 'rgba(99, 102, 241, 0.1)', 
          padding: '15px', 
          borderRadius: '12px', 
          marginBottom: '20px',
          border: '1px solid rgba(99, 102, 241, 0.2)'
        }}>
          <p style={{ margin: 0, color: '#3730a3', fontWeight: '600' }}>
            👁️ <strong>Modo Visualización:</strong> Solo puedes ver el catálogo de ingredientes
          </p>
        </div>
      )}
      
      <p style={{ 
        textAlign: 'center', 
        color: '#6b7280', 
        marginBottom: '30px',
        fontSize: '16px'
      }}>
        {canManageIngredients ? 'Administra el catálogo de ingredientes' : 'Visualiza el catálogo de ingredientes disponibles'}
      </p>
      
      {data.ingredients && data.ingredients.length > 0 ? (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '20px',
          padding: '0 10px'
        }}>
          {data.ingredients.map(ingredient => (
            <div key={ingredient.ing_id} className={`item-card ${ingredient.ing_state ? 'active' : 'inactive'}`}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <h4 style={{ 
                    color: ingredient.ing_state ? '#1f2937' : '#6b7280',
                    marginBottom: '10px',
                    fontSize: '18px'
                  }}>
                    🥗 {ingredient.ing_name}
                  </h4>
                  
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    marginBottom: '15px'
                  }}>
                    <span style={{ 
                      color: '#059669', 
                      fontWeight: 'bold', 
                      marginLeft: '8px',
                      fontSize: '16px'
                    }}>
                      {ingredient.ing_calories} kcal/100g
                    </span>
                    
                    <span style={{ 
                      color: ingredient.ing_state ? '#10b981' : '#ef4444',
                      fontWeight: 'bold',
                      padding: '4px 12px',
                      borderRadius: '20px',
                      fontSize: '12px',
                      backgroundColor: ingredient.ing_state ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                      border: ingredient.ing_state ? '2px solid rgba(16,185,129,0.3)' : '2px solid rgba(239,68,68,0.3)'
                    }}>
                      {ingredient.ing_state ? '✅ Disponible' : '❌ No Disponible'}
                    </span>
                  </div>

                  {/* Información adicional */}
                  <div style={{ 
                    background: 'rgba(99, 102, 241, 0.05)', 
                    padding: '12px', 
                    borderRadius: '10px',
                    border: '1px solid rgba(99, 102, 241, 0.1)'
                  }}>
                    <p style={{ 
                      color: '#3730a3', 
                      fontSize: '12px', 
                      margin: 0,
                      fontWeight: '600'
                    }}>
                      📝 <strong>ID:</strong> {ingredient.ing_id} | 
                      <strong> Estado:</strong> {ingredient.ing_state ? 'Activo' : 'Inactivo'}
                    </p>
                  </div>
                </div>
                
                {canManageIngredients && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginLeft: '15px' }}>
                    <button
                      style={{
                        background: ingredient.ing_state ? 
                          'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 
                          'linear-gradient(135deg, #9ca3af 0%, #6b7280 100%)',
                        color: 'white',
                        border: 'none',
                        borderRadius: 8,
                        padding: '8px 14px',
                        fontWeight: 600,
                        cursor: ingredient.ing_state ? 'pointer' : 'not-allowed',
                        fontSize: 12,
                        transition: 'all 0.2s ease',
                        opacity: ingredient.ing_state ? 1 : 0.6
                      }}
                      onClick={() => handleEdit(ingredient)}
                      disabled={!ingredient.ing_state}
                      title={!ingredient.ing_state ? 'No se puede editar un ingrediente desactivado' : 'Editar ingrediente'}
                      onMouseEnter={e => {
                        if (ingredient.ing_state) {
                          e.currentTarget.style.transform = 'scale(1.05)';
                        }
                      }}
                      onMouseLeave={e => {
                        if (ingredient.ing_state) {
                          e.currentTarget.style.transform = 'scale(1)';
                        }
                      }}
                    >
                      ✏️ Editar
                    </button>
                    <button
                      style={{
                        background: ingredient.ing_state ? 
                          'linear-gradient(135deg, #dc3545 0%, #c82333 100%)' : 
                          'linear-gradient(135deg, #28a745 0%, #20c997 100%)',
                        color: 'white',
                        border: 'none',
                        borderRadius: 8,
                        padding: '8px 14px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        fontSize: 12,
                        transition: 'all 0.2s ease'
                      }}
                      onClick={() => handleToggleState(ingredient)}
                      onMouseEnter={e => {
                        e.currentTarget.style.transform = 'scale(1.05)';
                      }}
                      onMouseLeave={e => {
                        e.currentTarget.style.transform = 'scale(1)';
                      }}
                    >
                      {ingredient.ing_state ? '🚫 Desactivar' : '✅ Activar'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
          <div style={{ fontSize: '64px', marginBottom: '20px' }}>🥗</div>
          <h3 style={{ color: '#4a5568', marginBottom: '10px' }}>No hay ingredientes disponibles</h3>
          <p style={{ color: '#6b7280' }}>
            Actualmente no hay ingredientes en el catálogo.
          </p>
          {canManageIngredients && (
            <p style={{ color: '#16a34a', marginTop: '10px', fontWeight: '600' }}>
              Usa el botón "Agregar Ingrediente" para crear el primer ingrediente.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default IngredientList;
