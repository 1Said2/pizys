import React, { useState } from 'react';
import { gql, useQuery, useMutation } from '@apollo/client';

const UPDATE_PIZZA = gql`
  mutation UpdatePizza($id: Int!, $input: UpdatePizzaInput!) {
    updatePizza(id: $id, input: $input) {
      piz_id
      piz_name
      piz_origin
      piz_state
      piz_calories
      ingredients {
        ing_id
        ing_name
        ing_calories
        ing_state
        piz_ing_quantity
      }
    }
  }
`;

// CAMBIADO: Usar activeIngredients en lugar de ingredients
const GET_ACTIVE_INGREDIENTS = gql`
  query GetActiveIngredients {
    activeIngredients {
      ing_id
      ing_name
      ing_calories
      ing_state
    }
  }
`;

function EditPizza({ pizza, onPizzaUpdated, onCancel }) {
  const [updatePizza] = useMutation(UPDATE_PIZZA);
  const { loading: loadingIngredients, data: ingredientsData } = useQuery(GET_ACTIVE_INGREDIENTS);
  
  const [formData, setFormData] = useState({
    piz_name: pizza.piz_name,
    piz_origin: pizza.piz_origin,
    piz_state: pizza.piz_state
  });
  
  const [selectedIngredients, setSelectedIngredients] = useState(
    pizza.ingredients?.map(ing => ({
      ing_id: ing.ing_id.toString(),
      piz_ing_quantity: ing.piz_ing_quantity
    })) || []
  );
  
  const [statusMessage, setStatusMessage] = useState('');

  const showMessage = (message, type = 'success') => {
    setStatusMessage({ text: message, type });
    setTimeout(() => setStatusMessage(''), 3000);
  };

  const handleAddIngredient = () => {
    setSelectedIngredients([...selectedIngredients, { ing_id: '', piz_ing_quantity: 0 }]);
  };

  const handleRemoveIngredient = (index) => {
    setSelectedIngredients(selectedIngredients.filter((_, i) => i !== index));
  };

  const handleIngredientChange = (index, field, value) => {
    const updated = [...selectedIngredients];
    updated[index] = { ...updated[index], [field]: value };
    setSelectedIngredients(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.piz_name.trim() || !formData.piz_origin.trim()) {
      showMessage('Nombre y origen son obligatorios', 'error');
      return;
    }
    
    if (selectedIngredients.length === 0) {
      showMessage('Debe agregar al menos un ingrediente', 'error');
      return;
    }
    
    // Validar ingredientes
    const validIngredients = selectedIngredients.filter(ing => 
      ing.ing_id && ing.piz_ing_quantity > 0
    );
    
    if (validIngredients.length === 0) {
      showMessage('Debe especificar ingredientes válidos con cantidades', 'error');
      return;
    }

    try {
      await updatePizza({
        variables: {
          id: pizza.piz_id,
          input: {
            ...formData,
            ingredients: validIngredients.map(ing => ({
              ing_id: parseInt(ing.ing_id),
              piz_ing_quantity: parseFloat(ing.piz_ing_quantity)
            }))
          }
        }
      });
      
      onPizzaUpdated();
      showMessage('Pizza actualizada exitosamente');
    } catch (err) {
      console.error('Error al actualizar pizza:', err);
      showMessage(`Error: ${err.message}`, 'error');
    }
  };

  // CAMBIADO: Usar activeIngredients directamente ya que siempre son activos
  const availableIngredients = ingredientsData?.activeIngredients || [];

  return (
    <div style={{ 
      background: 'white', 
      padding: '30px', 
      borderRadius: '12px', 
      maxWidth: '600px',
      maxHeight: '80vh',
      overflow: 'auto'
    }}>
      <h3 style={{ marginBottom: '20px', color: '#333' }}>✏️ Editar Pizza: {pizza.piz_name}</h3>
      
      {statusMessage && (
        <div style={{
          background: statusMessage.type === 'error' ? 'rgba(220, 53, 69, 0.1)' : 'rgba(16, 185, 129, 0.1)',
          color: statusMessage.type === 'error' ? '#dc3545' : '#10b981',
          padding: '10px 15px',
          borderRadius: '6px',
          marginBottom: '20px',
          border: `1px solid ${statusMessage.type === 'error' ? '#dc3545' : '#10b981'}`
        }}>
          {statusMessage.text}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600' }}>
            Nombre de la Pizza:
          </label>
          <input
            type="text"
            value={formData.piz_name}
            onChange={(e) => setFormData({...formData, piz_name: e.target.value})}
            style={{ 
              width: '100%', 
              padding: '10px', 
              borderRadius: '8px', 
              border: '2px solid #e2e8f0',
              fontSize: '14px'
            }}
            required
          />
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600' }}>
            Origen:
          </label>
          <input
            type="text"
            value={formData.piz_origin}
            onChange={(e) => setFormData({...formData, piz_origin: e.target.value})}
            style={{ 
              width: '100%', 
              padding: '10px', 
              borderRadius: '8px', 
              border: '2px solid #e2e8f0',
              fontSize: '14px'
            }}
            required
          />
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <input
              type="checkbox"
              checked={formData.piz_state}
              onChange={(e) => setFormData({...formData, piz_state: e.target.checked})}
            />
            <span style={{ fontWeight: '600' }}>Pizza activa (disponible en el menú)</span>
          </label>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <label style={{ fontWeight: '600' }}>Ingredientes:</label>
            <button
              type="button"
              onClick={handleAddIngredient}
              style={{
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                color: 'white',
                padding: '5px 15px',
                fontSize: '12px',
                fontWeight: '600',
                borderRadius: '6px',
                border: 'none'
              }}
            >
              ➕ Agregar
            </button>
          </div>

          {selectedIngredients.map((ingredient, index) => (
            <div key={index} style={{ 
              display: 'grid', 
              gridTemplateColumns: '2fr 1fr auto', 
              gap: '10px', 
              marginBottom: '10px',
              padding: '10px',
              background: '#f8f9fa',
              borderRadius: '8px'
            }}>
              <select
                value={ingredient.ing_id}
                onChange={(e) => handleIngredientChange(index, 'ing_id', e.target.value)}
                style={{ padding: '8px', borderRadius: '6px', border: '1px solid #ddd' }}
              >
                <option value="">Seleccionar ingrediente...</option>
                {availableIngredients.map(ing => (
                  <option key={ing.ing_id} value={ing.ing_id}>
                    {ing.ing_name} ({ing.ing_calories} kcal/100g)
                  </option>
                ))}
              </select>
              
              <input
                type="number"
                value={ingredient.piz_ing_quantity}
                onChange={(e) => handleIngredientChange(index, 'piz_ing_quantity', e.target.value)}
                placeholder="Cantidad (g)"
                min="0"
                step="0.1"
                style={{ padding: '8px', borderRadius: '6px', border: '1px solid #ddd' }}
              />
              
              <button
                type="button"
                onClick={() => handleRemoveIngredient(index)}
                style={{
                  background: 'linear-gradient(135deg, #dc3545 0%, #c82333 100%)',
                  color: 'white',
                  padding: '8px 12px',
                  fontSize: '12px',
                  borderRadius: '6px',
                  border: 'none'
                }}
              >
                ❌
              </button>
            </div>
          ))}

          {selectedIngredients.length === 0 && (
            <p style={{ color: '#6b7280', fontStyle: 'italic', textAlign: 'center', padding: '20px' }}>
              No hay ingredientes agregados. Haz clic en "Agregar" para añadir ingredientes.
            </p>
          )}
          
          {availableIngredients.length === 0 && (
            <div style={{ 
              background: 'rgba(239, 68, 68, 0.1)', 
              padding: '15px', 
              borderRadius: '8px',
              border: '1px solid rgba(239, 68, 68, 0.2)',
              textAlign: 'center'
            }}>
              <p style={{ color: '#dc2626', margin: 0, fontWeight: '600' }}>
                ⚠️ No hay ingredientes activos disponibles
              </p>
              <p style={{ color: '#dc2626', margin: '5px 0 0 0', fontSize: '14px' }}>
                Contacta al administrador de ingredientes para activar ingredientes
              </p>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: '15px', justifyContent: 'flex-end' }}>
          <button
            type="button"
            onClick={onCancel}
            style={{
              background: 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)',
              color: 'white',
              padding: '12px 30px',
              fontSize: '14px',
              fontWeight: '600',
              borderRadius: '8px',
              border: 'none'
            }}
          >
            ❌ Cancelar
          </button>
          <button
            type="submit"
            disabled={loadingIngredients || availableIngredients.length === 0}
            style={{
              background: availableIngredients.length === 0 ? '#9ca3af' : 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              color: 'white',
              padding: '12px 30px',
              fontSize: '14px',
              fontWeight: '600',
              borderRadius: '8px',
              border: 'none',
              cursor: availableIngredients.length === 0 ? 'not-allowed' : 'pointer'
            }}
          >
            💾 Actualizar Pizza
          </button>
        </div>
      </form>
    </div>
  );
}

export default EditPizza;