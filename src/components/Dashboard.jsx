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

  // Verificar permisos específicos
  const canManageUsers = user.permissions.includes(PERMISSIONS.GESTIONAR_USUARIOS);
  const canManageRoles = user.permissions.includes(PERMISSIONS.GESTIONAR_ROLES);
  const canManagePizzas = user.permissions.includes(PERMISSIONS.GESTIONAR_PIZZAS);
  const canManageIngredients = user.permissions.includes(PERMISSIONS.GESTIONAR_INGREDIENTES);

  // Permisos de administración (usuarios + roles)
  const canAccessAdmin = canManageUsers || canManageRoles;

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

        {canManagePizzas && (
          <button
            onClick={() => setActiveTab('pizzas')}
            className={`tab-button ${activeTab === 'pizzas' ? 'active' : 'inactive'}`}
          >
            🍕 Gestión de Pizzas
          </button>
        )}

        {canManageIngredients && (
          <button
            onClick={() => setActiveTab('ingredients')}
            className={`tab-button ${activeTab === 'ingredients' ? 'active' : 'inactive'}`}
          >
            🥗 Gestión de Ingredientes
          </button>
        )}

        {canAccessAdmin && (
          <button
            onClick={() => setActiveTab('administration')}
            className={`tab-button ${activeTab === 'administration' ? 'active' : 'inactive'}`}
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
                  <div style={{ marginBottom: '20px' }}>
                    {user.roles.map(role => (
                      <div key={role.id} style={{
                        background: '#f0f9ff',
                        padding: '12px 16px',
                        borderRadius: '12px',
                        margin: '8px 0',
                        border: '1px solid #e0f2fe'
                      }}>
                        <strong style={{ color: '#0369a1' }}>🎭 {role.nombre}</strong>
                        <p style={{ color: '#6b7280', margin: '4px 0 0 0', fontSize: '14px' }}>
                          {role.descripcion}
                        </p>
                      </div>
                    ))}
                  </div>

                  <h5 style={{ marginTop: '20px' }}>Permisos disponibles:</h5>
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                    gap: '12px',
                    marginTop: '10px'
                  }}>
                    {user.permissions.map(permission => {
                      let permissionLabel = '';
                      let permissionIcon = '🔑';
                      let permissionColor = '#0369a1';

                      switch(permission) {
                        case PERMISSIONS.GESTIONAR_USUARIOS:
                          permissionLabel = 'Gestionar Usuarios';
                          permissionIcon = '👥';
                          permissionColor = '#7c3aed';
                          break;
                        case PERMISSIONS.GESTIONAR_ROLES:
                          permissionLabel = 'Gestionar Roles';
                          permissionIcon = '🎭';
                          permissionColor = '#dc2626';
                          break;
                        case PERMISSIONS.GESTIONAR_PIZZAS:
                          permissionLabel = 'Gestionar Pizzas';
                          permissionIcon = '🍕';
                          permissionColor = '#ea580c';
                          break;
                        case PERMISSIONS.GESTIONAR_INGREDIENTES:
                          permissionLabel = 'Gestionar Ingredientes';
                          permissionIcon = '🥗';
                          permissionColor = '#16a34a';
                          break;
                        default:
                          permissionLabel = permission.replace('_', ' ').toUpperCase();
                      }

                      return (
                        <div key={permission} style={{
                          background: 'rgba(16, 185, 129, 0.1)',
                          padding: '12px 16px',
                          borderRadius: '12px',
                          fontSize: '14px',
                          border: '2px solid rgba(16, 185, 129, 0.3)',
                          color: permissionColor,
                          textAlign: 'center',
                          fontWeight: '600'
                        }}>
                          {permissionIcon} {permissionLabel}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '20px' }}>
                  <div style={{ fontSize: '48px', marginBottom: '10px' }}>🚫</div>
                  <p style={{ color: '#6b7280', fontStyle: 'italic', fontSize: '16px' }}>
                    No tienes roles asignados.
                  </p>
                  <p style={{ color: '#9ca3af', fontSize: '14px' }}>
                    Contacta a un administrador para obtener acceso al sistema.
                  </p>
                </div>
              )}
            </div>

            {/* Información del sistema para el usuario */}
            <div className="info-card" style={{ marginTop: '20px' }}>
              <h4>ℹ️ Información del Sistema</h4>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
                gap: '15px',
                marginTop: '10px'
              }}>
                <div style={{ textAlign: 'center', padding: '10px' }}>
                  <strong style={{ color: '#4a5568' }}>📅 Última conexión</strong>
                  <p style={{ color: '#6b7280', fontSize: '14px' }}>
                    {new Date().toLocaleDateString('es-ES')}
                  </p>
                </div>
                <div style={{ textAlign: 'center', padding: '10px' }}>
                  <strong style={{ color: '#4a5568' }}>🕒 Hora de conexión</strong>
                  <p style={{ color: '#6b7280', fontSize: '14px' }}>
                    {new Date().toLocaleTimeString('es-ES')}
                  </p>
                </div>
                <div style={{ textAlign: 'center', padding: '10px' }}>
                  <strong style={{ color: '#4a5568' }}>🎯 Roles activos</strong>
                  <p style={{ color: '#6b7280', fontSize: '14px' }}>
                    {user.roles?.length || 0} rol(es)
                  </p>
                </div>
                <div style={{ textAlign: 'center', padding: '10px' }}>
                  <strong style={{ color: '#4a5568' }}>🔐 Permisos</strong>
                  <p style={{ color: '#6b7280', fontSize: '14px' }}>
                    {user.permissions?.length || 0} permiso(s)
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'pizzas' && canManagePizzas && (
          <PizzaList canManage={true} />
        )}

        {activeTab === 'ingredients' && canManageIngredients && (
          <IngredientList canManage={true} />
        )}

        {activeTab === 'administration' && canAccessAdmin && (
          <UserManagement 
            canManageUsers={canManageUsers}
            canManageRoles={canManageRoles}
          />
        )}

        {/* Mensaje si no tiene permisos */}
        {!canManagePizzas && !canManageIngredients && !canAccessAdmin && activeTab !== 'profile' && (
          <div style={{ textAlign: 'center', marginTop: '50px', padding: '40px' }}>
            <div style={{ fontSize: '64px', marginBottom: '20px' }}>🔒</div>
            <h3 style={{ color: '#4a5568', marginBottom: '15px' }}>Acceso Restringido</h3>
            <p style={{ color: '#6b7280', fontSize: '16px', marginBottom: '10px' }}>
              No tienes permisos para acceder a esta sección del sistema.
            </p>
            <p style={{ color: '#9ca3af', fontSize: '14px' }}>
              Para obtener acceso, contacta a un administrador del sistema.
            </p>
            <div style={{ 
              background: 'rgba(239, 68, 68, 0.1)', 
              padding: '15px', 
              borderRadius: '12px', 
              marginTop: '20px',
              border: '1px solid rgba(239, 68, 68, 0.2)'
            }}>
              <p style={{ color: '#dc2626', fontWeight: '600', margin: 0 }}>
                💡 Roles disponibles en el sistema:
              </p>
              <ul style={{ color: '#7f1d1d', marginTop: '10px', textAlign: 'left' }}>
                <li><strong>Administrador:</strong> Gestión de usuarios y roles</li>
                <li><strong>Chef Pizzas:</strong> Gestión completa de pizzas y recetas</li>
                <li><strong>Chef Ingredientes:</strong> Gestión completa de ingredientes</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;