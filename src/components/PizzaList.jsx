import React, { useState } from 'react';
import { gql, useQuery, useMutation } from '@apollo/client';
import { PERMISSIONS } from '../constants/permissions';
import { usePermissions } from '../hooks/usePermissions';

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

const UPDATE_PIZZA_STATUS = gql`
  mutation UpdatePizzaStatus($id: Int!, $input: inputPizza!) {
    updatePizza(id: $id, input: $input) {
      piz_id
      piz_name
      piz_origin
      piz_state
    }
  }
`;

function PizzaList({ canManage = false }) {
  const { loading, error, data, refetch } = useQuery(GET_PIZZAS);
  const [updatePizzaStatus] = useMutation(UPDATE_PIZZA_STATUS);
  const { hasPermission } = usePermissions();
  const [editingPizza, setEditingPizza] = useState(null);
  const [editForm, setEditForm] = useState({ piz_name: '', piz_origin: '', piz_state: true });
  const [statusMessage, setStatusMessage] = useState('');

  const canManagePizzas = hasPermission(PERMISSIONS.GESTIONAR_PIZZAS);

  const showMessage = (message, type = 'success') => {
    setStatusMessage({ text: message, type });
    setTimeout(() => setStatusMessage(''), 3000);
  };

  const handleToggleStatus = async (pizza) => {
    if (!canManagePizzas) {
      showMessage('No tienes permisos para cambiar el estado de las pizzas', 'error');
      return;
    }

    try {
      await updatePizzaStatus({
        variables: {
          id: pizza.piz_id,
          input: {
            piz_name: pizza.piz_name,
            piz_origin: pizza.piz_origin,
            piz_state: !pizza.piz_state
          }
        }
      });
      refetch();
      showMessage(`Pizza ${!pizza.piz_state ? 'activada' : 'desactivada'} exitosamente`);
    } catch (err) {
      console.error('Error al cambiar estado:', err);
      showMessage('Error al cambiar el estado de la pizza', 'error');
    }
  };

  const handleEdit = (pizza) => {
    if (!canManagePizzas) {
      showMessage('No tienes permisos para editar pizzas', 'error');
      return;
    }

    setEditingPizza(pizza.piz_id);
    setEditForm({
      piz_name: pizza.piz_name,
      piz_origin: pizza.piz_origin,
      piz_state: pizza.piz_state
    });
  };

  const handleSaveEdit = async (pizzaId) => {
    if (!canManagePizzas) {
      showMessage('No tienes permisos para editar pizzas', 'error');
      return;
    }

    try {
      await updatePizzaStatus({
        variables: {
          id: pizzaId,
          input: editForm
        }
      });
      setEditingPizza(null);
      refetch();
      showMessage('Pizza actualizada exitosamente');
    } catch (err) {
      console.error('Error al actualizar pizza:', err);
      showMessage('Error al actualizar la pizza', 'error');
    }
  };

  if (loading) return <p>Cargando pizzas...</p>;
  if (error) {
    console.error("Error al obtener pizzas:", error);
    return <p style={{ color: 'red' }}>Error al cargar el menú. Por favor, intenta nuevamente.</p>;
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

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3>🍕 Gestión de Pizzas</h3>
        {canManagePizzas && (
          <button 
            style={{
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              color: 'white',
              padding: '10px 20px',
              fontSize: '14px',
              fontWeight: '600'
            }}
            onClick={() => showMessage('Función para crear nueva pizza próximamente', 'info')}
          >
            ➕ Agregar Pizza
          </button>
        )}
      </div>
      
      {canManagePizzas ? (
        <div style={{ 
          background: 'rgba(16, 185, 129, 0.1)', 
          padding: '15px', 
          borderRadius: '12px', 
          marginBottom: '20px',
          border: '1px solid rgba(16, 185, 129, 0.2)'
        }}>
          <p style={{ margin: 0, color: '#047857', fontWeight: '600' }}>
            🔧 <strong>Modo Gestión:</strong> Puedes crear, editar y cambiar estado de pizzas y sus recetas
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
            👁️ <strong>Modo Visualización:</strong> Solo puedes ver el catálogo de pizzas
          </p>
        </div>
      )}
      
      <p style={{ 
        textAlign: 'center', 
        color: '#6b7280', 
        marginBottom: '30px',
        fontSize: '16px'
      }}>
        {canManagePizzas ? 'Administra el catálogo de pizzas y sus recetas' : 'Visualiza el catálogo de pizzas disponibles'}
      </p>
      
      {data.pizzas && data.pizzas.length > 0 ? (
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', 
          gap: '20px' 
        }}>
          {data.pizzas.map(pizza => (
            <div key={pizza.piz_id} className={`item-card ${pizza.piz_state ? 'active' : 'inactive'}`}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  {editingPizza === pizza.piz_id ? (
                    <div>
                      <input
                        type="text"
                        value={editForm.piz_name}
                        onChange={(e) => setEditForm({...editForm, piz_name: e.target.value})}
                        style={{ width: '100%', marginBottom: '10px', padding: '8px', borderRadius: '6px', border: '2px solid #e2e8f0' }}
                        placeholder="Nombre de la pizza"
                      />
                      <input
                        type="text"
                        value={editForm.piz_origin}
                        onChange={(e) => setEditForm({...editForm, piz_origin: e.target.value})}
                        style={{ width: '100%', marginBottom: '10px', padding: '8px', borderRadius: '6px', border: '2px solid #e2e8f0' }}
                        placeholder="Origen de la pizza"
                      />
                      <div style={{ display: 'flex', gap: '10px' }}>
                        <button 
                          onClick={() => handleSaveEdit(pizza.piz_id)}
                          style={{
                            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                            color: 'white',
                            padding: '8px 16px',
                            fontSize: '12px'
                          }}
                        >
                          💾 Guardar
                        </button>
                        <button 
                          onClick={() => setEditingPizza(null)}
                          style={{
                            background: 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)',
                            color: 'white',
                            padding: '8px 16px',
                            fontSize: '12px'
                          }}
                        >
                          ❌ Cancelar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <h4>🍕 {pizza.piz_name}</h4>
                      <p style={{ 
                        color: '#6b7280', 
                        marginBottom: '10px',
                        lineHeight: '1.5'
                      }}>
                        <strong>Origen:</strong> {pizza.piz_origin}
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
                          {pizza.piz_calories || 0} kcal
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
                      
                      <div style={{ marginTop: '15px' }}>
                        <strong style={{ color: '#4a5568' }}>🥬 Ingredientes:</strong>
                        {pizza.ingredients && pizza.ingredients.length > 0 ? (
                          <div style={{ 
                            marginTop: '10px',
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: '8px'
                          }}>
                            {pizza.ingredients.map(ing => (
                              <div key={ing.ing_id} style={{
                                background: ing.ing_state ? '#e6fffa' : '#fed7d7',
                                padding: '6px 10px',
                                borderRadius: '12px',
                                fontSize: '12px',
                                color: ing.ing_state ? '#234e52' : '#9b2c2c',
                                border: ing.ing_state ? '1px solid #81e6d9' : '1px solid #feb2b2',
                                fontWeight: '500'
                              }}>
                                {ing.ing_name} ({ing.piz_ing_quantity}g)
                                <span style={{ marginLeft: '4px', opacity: 0.8 }}>
                                  • {ing.ing_calories} kcal
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p style={{ color: '#6b7280', fontStyle: 'italic', marginTop: '10px' }}>
                            Sin ingredientes especificados
                          </p>
                        )}
                      </div>
                    </>
                  )}
                </div>
                
                {canManagePizzas && editingPizza !== pizza.piz_id && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginLeft: '20px' }}>
                    <button
                      style={{
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        color: 'white',
                        padding: '8px 16px',
                        fontSize: '12px',
                        fontWeight: '600'
                      }}
                      onClick={() => handleEdit(pizza)}
                    >
                      ✏️ Editar
                    </button>
                    <button
                      style={{
                        background: pizza.piz_state ? 
                          'linear-gradient(135deg, #dc3545 0%, #c82333 100%)' : 
                          'linear-gradient(135deg, #28a745 0%, #20c997 100%)',
                        color: 'white',
                        padding: '8px 16px',
                        fontSize: '12px',
                        fontWeight: '600'
                      }}
                      onClick={() => handleToggleStatus(pizza)}
                    >
                      {pizza.piz_state ? '🚫 Desactivar' : '✅ Activar'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
          <div style={{ fontSize: '64px', marginBottom: '20px' }}>🍕</div>
          <h3 style={{ color: '#4a5568', marginBottom: '10px' }}>No hay pizzas disponibles</h3>
          <p style={{ color: '#6b7280' }}>
            Actualmente no hay pizzas en el catálogo.
          </p>
          {canManagePizzas && (
            <p style={{ color: '#667eea', marginTop: '10px' }}>
              Usa el botón "Agregar Pizza" para crear la primera pizza.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default PizzaList;