// PIZYS/src/components/Dashboard.jsx
import React, { useState } from 'react';
import { gql, useQuery } from '@apollo/client';
import PizzaList from './PizzaList';
import UserList from './UserList';
import RoleList from './RoleList';
import FunctionList from './FunctionList';
import IngredientList from './IngredientList';

const GET_CURRENT_USER = gql`
  query GetCurrentUser {
    me {
      cedula
      nombre
      correo
      roles {
        id
        nombre
        descripcion
      }
      permissions
    }
  }
`;

function Dashboard({ onLogout }) {
  const [activeTab, setActiveTab] = useState('pizzas');
  const { loading, error, data } = useQuery(GET_CURRENT_USER, {
    fetchPolicy: 'network-only',
  });

  if (loading) return <p>Cargando información del usuario...</p>;
  if (error) {
    console.error("Error en Dashboard al obtener usuario:", error);
    return <p style={{ color: 'red' }}>No se pudo cargar la información del usuario.</p>;
  }

  const user = data.me;

  const canListUsers = user.permissions.includes('listar_usuarios');
  const canListRoles = user.permissions.includes('listar_roles');
  const canListFunctions = user.permissions.includes('listar_funciones');

  return (
    <div className="App">
      <h1>🍕 PIZYS - Sistema de Gestión</h1>
        <div className="tab-buttons">
          <button 
            onClick={() => setActiveTab('pizzas')}
            className={`tab-button ${activeTab === 'pizzas' ? 'active' : 'inactive'}`}
          >
            🍕 Pizzas
          </button>

          <button 
            onClick={() => setActiveTab('ingredients')}
            className={`tab-button ${activeTab === 'ingredients' ? 'active' : 'inactive'}`}
          >
            🥗 Ingredientes
          </button>
          
          <button 
            onClick={() => setActiveTab('profile')}
            className={`tab-button ${activeTab === 'profile' ? 'active' : 'inactive'}`}
          >
            👤 Mi Perfil
          </button>
          
          {canListUsers && (
            <button 
              onClick={() => setActiveTab('users')}
              className={`tab-button ${activeTab === 'users' ? 'active' : 'inactive'}`}
            >
              👥 Usuarios
            </button>
          )}
          
          {canListRoles && (
            <button 
              onClick={() => setActiveTab('roles')}
              className={`tab-button ${activeTab === 'roles' ? 'active' : 'inactive'}`}
            >
              🎭 Roles
            </button>
          )}
          
          {canListFunctions && (
            <button 
              onClick={() => setActiveTab('functions')}
              className={`tab-button ${activeTab === 'functions' ? 'active' : 'inactive'}`}
            >
              🔧 Funciones
            </button>
          )}
        </div>

      {/* Contenido según el tab activo */}
      {activeTab === 'pizzas' && <PizzaList />}
      
      {activeTab === 'profile' && (
        <div className="profile-section">
          <h3>👤 Información Personal</h3>
          <div className="profile-info">
            <div className="info-card">
              <strong>Nombre Completo</strong>
              <p>{user.nombre}</p>
            </div>
            <div className="info-card">
              <strong>Cédula</strong>
              <p>{user.cedula}</p>
            </div>
            <div className="info-card">
              <strong>Correo Electrónico</strong>
              <p>{user.correo}</p>
            </div>
          </div>
          
          <div className="info-card">
            <h4>🎭 Roles Asignados</h4>
            {user.roles && user.roles.length > 0 ? (
              <ul>
                {user.roles.map(role => (
                  <li key={role.id}>
                    <strong>{role.nombre}</strong> - {role.descripcion}
                  </li>
                ))}
              </ul>
            ) : (
              <p style={{ color: '#6b7280', fontStyle: 'italic' }}>No tienes roles asignados.</p>
            )}
          </div>
        </div>
      )}

      {activeTab === 'users' && canListUsers && <UserList />}
      {activeTab === 'roles' && canListRoles && <RoleList />}
      {activeTab === 'functions' && canListFunctions && <FunctionList />}
      {activeTab === 'ingredients' && <IngredientList />}

      <div style={{ textAlign: 'center', marginTop: '30px' }}>
        <span style={{ color: '#6b7280', marginRight: '15px' }}>
          Bienvenido, {user.nombre}
        </span>
        <button onClick={onLogout} className="logout-btn">
          🚪 Cerrar Sesión
        </button>
      </div>
    </div>
  );
}



export default Dashboard;