import React, { useState } from 'react';
import { gql, useMutation } from '@apollo/client';

const ADD_INGREDIENT = gql`
  mutation AddIngredient($ing_name: String!, $ing_calories: Float!, $ing_state: Boolean!) {
    createIngredient(ing_name: $ing_name, ing_calories: $ing_calories, ing_state: $ing_state) {
      ing_id
      ing_name
      ing_calories
      ing_state
    }
  }
`;

function AddIngredient({ onIngredientAdded }) {
  const [form, setForm] = useState({
    ing_name: '',
    ing_calories: '',
    ing_state: true
  });
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [addIngredient, { loading }] = useMutation(ADD_INGREDIENT);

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
      await addIngredient({
        variables: {
          ing_name: form.ing_name,
          ing_calories: parseFloat(form.ing_calories),
          ing_state: form.ing_state
        }
      });
      setSuccess(true);
      setForm({ ing_name: '', ing_calories: '', ing_state: true });
      if (onIngredientAdded) onIngredientAdded();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={{
      maxWidth: 400,
      margin: '40px auto',
      background: '#fff',
      borderRadius: 12,
      boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
      padding: 32
    }}>
      <h2 style={{ textAlign: 'center', color: '#764ba2', marginBottom: 20 }}>Añadir Ingrediente</h2>
      <form onSubmit={handleSubmit}>
        <label style={{ display: 'block', marginBottom: 10 }}>
          <span style={{ color: '#4a5568', fontWeight: 600 }}>Nombre</span>
          <input
            type="text"
            name="ing_name"
            value={form.ing_name}
            onChange={handleChange}
            required
            style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid #e2e8f0', marginTop: 4 }}
          />
        </label>
        <label style={{ display: 'block', marginBottom: 10 }}>
          <span style={{ color: '#4a5568', fontWeight: 600 }}>Calorías</span>
          <input
            type="number"
            name="ing_calories"
            value={form.ing_calories}
            onChange={handleChange}
            required
            step="0.01"
            style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid #e2e8f0', marginTop: 4 }}
          />
        </label>
        <label style={{ display: 'flex', alignItems: 'center', marginBottom: 20 }}>
          <input
            type="checkbox"
            name="ing_state"
            checked={form.ing_state}
            onChange={handleChange}
            style={{ marginRight: 8 }}
          />
          <span style={{ color: '#4a5568' }}>Activo</span>
        </label>
        <button
          type="submit"
          disabled={loading}
          style={{
            width: '100%',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            padding: '10px 0',
            border: 'none',
            borderRadius: 8,
            fontWeight: 600,
            fontSize: 16,
            cursor: 'pointer',
            marginBottom: 10
          }}
        >
          {loading ? 'Añadiendo...' : 'Añadir Ingrediente'}
        </button>
        {success && <p style={{ color: '#10b981', textAlign: 'center' }}>Ingrediente añadido correctamente.</p>}
        {error && <p style={{ color: '#ef4444', textAlign: 'center' }}>{error}</p>}
      </form>
    </div>
  );
}

export default AddIngredient;
