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

  const canCreate = hasPermission(PERMISSIONS.CREAR_PIZZA);
  const canUpdate = hasPermission(PERMISSIONS.ACTUALIZAR_PIZZA);
  const canChangeStatus = hasPermission(PERMISSIONS.CAMBIAR_ESTADO_PIZZA);

  const handleToggleStatus = async (pizza) => {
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
    } catch (err) {
      console.error('Error al cambiar estado:', err);
    }
  };

  const handleEdit = (pizza) => {
    setEditingPizza(pizza.piz_id);
    setEditForm({
      piz_name: pizza.piz_name,
      piz_origin: pizza.piz_origin,
      piz_state: pizza.piz_state
    });
  };

  const handleSaveEdit = async (pizzaId) => {
    try {
      await updatePizzaStatus({
        variables: {
          id: pizzaId,
          input: editForm
        }
      });
      setEditingPizza(null);
      refetch();
    } catch (err) {
      console.error('Error al actualizar pizza:', err);
    }
  };

  if (loading) return <p>Cargando pizzas...</p>;
  if (error) {
    console.error("Error al obtener pizzas:", error);
    return <p style={{ color: 'red' }}>Error al cargar el menú. Por favor, intenta nuevamente.</p>;
  }

  return (
    <div style={{ marginTop: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3>🍕 Nuestro Menú</h3>
        {canCreate && (
          <button 
            style={{
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              color: 'white',
              padding: '10px 20px',
              fontSize: '14px',
              fontWeight: '600'
            }}
            onClick={() => console.log('Crear nueva pizza')}
          >
            ➕ Agregar Pizza
          </button>
        )}
      </div>
      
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
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  {editingPizza === pizza.piz_id ? (
                    <div>
                      <input
                        type="text"
                        value={editForm.piz_name}
                        onChange={(e) => setEditForm({...editForm, piz_name: e.target.value})}
                        style={{ width: '100%', marginBottom: '10px', padding: '8px' }}
                        placeholder="Nombre de la pizza"
                      />
                      <input
                        type="text"
                        value={editForm.piz_origin}
                        onChange={(e) => setEditForm({...editForm, piz_origin: e.target.value})}
                        style={{ width: '100%', marginBottom: '10px', padding: '8px' }}
                        placeholder="Origen de la pizza"
                      />
                      <div style={{ display: 'flex', gap: '10px' }}>
                        <button onClick={() => handleSaveEdit(pizza.piz_id)}>💾 Guardar</button>
                        <button onClick={() => setEditingPizza(null)}>❌ Cancelar</button>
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
                          {pizza.piz_calories} kcal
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
                    </>
                  )}
                </div>
                
                {canManage && editingPizza !== pizza.piz_id && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginLeft: '20px' }}>
                    {canUpdate && (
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
                    )}
                    {canChangeStatus && (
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
                    )}
                  </div>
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