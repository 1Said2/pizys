// PIZYS/src/components/Dashboard.jsx
import React, { useState } from 'react';
import { gql, useQuery } from '@apollo/client';
import PizzaList from './PizzaList';
import UserManagement from './UserManagement';
import IngredientList from './IngredientList';
import { PERMISSIONS } from '../constants/permissions';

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
  const [activeTab, setActiveTab] = useState('profile');
  const { loading, error, data } = useQuery(GET_CURRENT_USER, {
    fetchPolicy: 'network-only',
  });

  if (loading) return <p>Cargando información del usuario...</p>;
  if (error) {
    console.error("Error en Dashboard al obtener usuario:", error);
    return <p style={{ color: 'red' }}>No se pudo cargar la información del usuario.</p>;
  }

  const user = data.me;

  // Verificar permisos específicos según tu estructura RBAC
  const canManageUsers = user.permissions.some(p => [
    PERMISSIONS.LISTAR_USUARIOS,
    PERMISSIONS.CREAR_USUARIOS,
    PERMISSIONS.EDITAR_USUARIOS,
    PERMISSIONS.CAMBIAR_ESTADO_USUARIOS,
    PERMISSIONS.ASIGNAR_ROLES
  ].includes(p));

  const canManagePizzas = user.permissions.some(p => [
    PERMISSIONS.CREAR_PIZZA,
    PERMISSIONS.ACTUALIZAR_PIZZA,
    PERMISSIONS.CAMBIAR_ESTADO_PIZZA
  ].includes(p));

  const canManageIngredients = user.permissions.some(p => [
    PERMISSIONS.CREAR_INGREDIENTE,
    PERMISSIONS.ACTUALIZAR_INGREDIENTE,
    PERMISSIONS.CAMBIAR_ESTADO_INGREDIENTE
  ].includes(p));

  const canReadPizzas = user.permissions.includes(PERMISSIONS.LEER_PIZZAS);
  const canReadIngredients = user.permissions.includes(PERMISSIONS.LEER_INGREDIENTES);

  return (
    <div className="App">
      {/* Header con título y logout */}
      <div className="header">
        <h1>🍕 PIZYS - Sistema de Gestión</h1>
        <div className="user-info">
          <span className="welcome-text">Bienvenido, {user.nombre}</span>
          <button onClick={onLogout} className="logout-btn">
            🚪 Cerrar Sesión
          </button>
        </div>
      </div>

      {/* Navegación con permisos */}
      <div className="tab-buttons">
        <button
          onClick={() => setActiveTab('profile')}
          className={`tab-button ${activeTab === 'profile' ? 'active' : 'inactive'}`}
        >
          👤 Mi Perfil
        </button>

        {canReadPizzas && (
          <button
            onClick={() => setActiveTab('pizzas')}
            className={`tab-button ${activeTab === 'pizzas' ? 'active' : 'inactive'}`}
          >
            🍕 Pizzas
          </button>
        )}

        {canReadIngredients && (
          <button
            onClick={() => setActiveTab('ingredients')}
            className={`tab-button ${activeTab === 'ingredients' ? 'active' : 'inactive'}`}
          >
            🥗 Ingredientes
          </button>
        )}

        {canManageUsers && (
          <button
            onClick={() => setActiveTab('userManagement')}
            className={`tab-button ${activeTab === 'userManagement' ? 'active' : 'inactive'}`}
          >
            ⚙️ Administración
          </button>
        )}
      </div>

      {/* Contenido según el tab activo */}
      <div className="content">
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
              <h4>🎭 Roles y Permisos</h4>
              {user.roles && user.roles.length > 0 ? (
                <div>
                  <h5>Roles asignados:</h5>
                  <ul>
                    {user.roles.map(role => (
                      <li key={role.id}>
                        <strong>{role.nombre}</strong> - {role.descripcion}
                      </li>
                    ))}
                  </ul>

                  <h5 style={{ marginTop: '20px' }}>Permisos disponibles:</h5>
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: '10px',
                    marginTop: '10px'
                  }}>
                    {user.permissions.map(permission => (
                      <div key={permission} style={{
                        background: '#f0f9ff',
                        padding: '8px 12px',
                        borderRadius: '8px',
                        fontSize: '12px',
                        border: '1px solid #e0f2fe',
                        color: '#0369a1'
                      }}>
                        🔑 {permission}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p style={{ color: '#6b7280', fontStyle: 'italic' }}>No tienes roles asignados.</p>
              )}
            </div>
          </div>
        )}

        {activeTab === 'pizzas' && canReadPizzas && <PizzaList canManage={canManagePizzas} />}
        {activeTab === 'userManagement' && canManageUsers && <UserManagement />}
        {activeTab === 'ingredients' && canReadIngredients && <IngredientList canManage={canManageIngredients} />}

        {/* Mensaje si no tiene permisos */}
        {!canReadPizzas && !canReadIngredients && !canManageUsers && activeTab !== 'profile' && (
          <div style={{ textAlign: 'center', marginTop: '50px' }}>
            <h3>🚫 Acceso Limitado</h3>
            <p style={{ color: '#6b7280' }}>
              No tienes permisos para acceder a las funciones del sistema. 
              Contacta a un administrador para obtener los roles necesarios.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;