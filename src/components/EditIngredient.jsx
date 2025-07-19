import React, { useState } from 'react';
import { gql, useMutation } from '@apollo/client';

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

function EditIngredient({ ingredient, onIngredientUpdated, onCancel }) {
  // Validación defensiva: si no hay ingrediente, muestra error
  if (!ingredient || typeof ingredient.ing_id === 'undefined') {
    return <div style={{ color: 'red', padding: 16 }}>Error: ingrediente no válido para editar.</div>;
  }
  const [form, setForm] = useState({
    ing_name: ingredient.ing_name || '',
    ing_calories: ingredient.ing_calories || ''
  });
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [updateIngredient, { loading }] = useMutation(UPDATE_INGREDIENT);

  const handleChange = e => {
    const { name, value, type, checked } = e.target;
    setForm(f => ({
      ...f,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    try {
        const ingIdNum = Number(ingredient.ing_id);
        if (!ingIdNum) {
          setError('ID de ingrediente inválido');
          return;
        }
        console.log('Editando ingrediente:', { ...ingredient, ing_id: ingIdNum });
        await updateIngredient({
          variables: {
            ing_id: ingIdNum,
            ing_name: form.ing_name,
            ing_calories: parseFloat(form.ing_calories),
            ing_state: ingredient.ing_state
          }
        });
      setSuccess(true);
      if (onIngredientUpdated) onIngredientUpdated();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={{ maxWidth: 400, background: '#fff', borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.07)', padding: 32 }}>
      <h3 style={{ textAlign: 'center', marginBottom: 24 }}>✏️ Editar Ingrediente</h3>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 14 }}>
          <label>Nombre:</label>
          <input
            type="text"
            name="ing_name"
            value={form.ing_name}
            onChange={handleChange}
            required
            style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid #d1d5db' }}
          />
        </div>
        <div style={{ marginBottom: 14 }}>
          <label>Calorías:</label>
          <input
            type="number"
            name="ing_calories"
            value={form.ing_calories}
            onChange={handleChange}
            required
            min="0"
            style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid #d1d5db' }}
          />
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <button
            type="submit"
            disabled={loading}
            style={{
              background: '#2563eb',
              color: 'white',
              padding: '10px 24px',
              border: 'none',
              borderRadius: 8,
              fontWeight: 600,
              fontSize: 16,
              cursor: 'pointer'
            }}
          >
            {loading ? 'Guardando...' : 'Guardar Cambios'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            style={{
              background: '#e5e7eb',
              color: '#374151',
              padding: '10px 24px',
              border: 'none',
              borderRadius: 8,
              fontWeight: 600,
              fontSize: 16,
              cursor: 'pointer'
            }}
          >
            Cancelar
          </button>
        </div>
        {success && <p style={{ color: '#10b981', textAlign: 'center', marginTop: 12 }}>Ingrediente actualizado correctamente.</p>}
        {error && <p style={{ color: '#ef4444', textAlign: 'center', marginTop: 12 }}>{error}</p>}
      </form>
    </div>
  );
}

export default EditIngredient;
