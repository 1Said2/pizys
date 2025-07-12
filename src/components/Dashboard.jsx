// PIZYS/src/components/Dashboard.jsx
import React, { useState } from 'react';
import { gql, useQuery } from '@apollo/client';
import UserList from './UserList';
import RoleList from './RoleList';
import FunctionList from './FunctionList';

// Define la misma query para obtener el usuario actual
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
  // Aquí podemos usar useQuery directamente, ya que App.jsx se asegura de que el token exista
  const { loading, error, data } = useQuery(GET_CURRENT_USER, {
    fetchPolicy: 'network-only', // Para asegurar que siempre obtenemos los datos más recientes
  });

  if (loading) return <p>Cargando información del usuario...</p>;
  if (error) {
    // Si hay un error aquí (ej. token inválido), App.jsx ya lo manejará,
    // pero podemos añadir una lógica de fallback si queremos.
    console.error("Error en Dashboard al obtener usuario:", error);
    return <p style={{ color: 'red' }}>No se pudo cargar la información del usuario.</p>;
  }

  const user = data.me;

  // Verificar permisos para mostrar tabs
  const canListUsers = user.permissions.includes('listar_usuarios');
  const canListRoles = user.permissions.includes('listar_roles');
  const canListFunctions = user.permissions.includes('listar_funciones');

  return (
    <div className="App">
      <h1>¡Bienvenido, {user.nombre}!</h1>
      
      {/* Navegación por tabs */}
      <div style={{ marginBottom: '20px' }}>
        <button 
          onClick={() => setActiveTab('profile')}
          style={{ 
            marginRight: '10px', 
            backgroundColor: activeTab === 'profile' ? '#3f51b5' : '#ccc',
            color: activeTab === 'profile' ? 'white' : 'black'
          }}
        >
          Mi Perfil
        </button>
        
        {canListUsers && (
          <button 
            onClick={() => setActiveTab('users')}
            style={{ 
              marginRight: '10px', 
              backgroundColor: activeTab === 'users' ? '#3f51b5' : '#ccc',
              color: activeTab === 'users' ? 'white' : 'black'
            }}
          >
            Usuarios
          </button>
        )}
        
        {canListRoles && (
          <button 
            onClick={() => setActiveTab('roles')}
            style={{ 
              marginRight: '10px', 
              backgroundColor: activeTab === 'roles' ? '#3f51b5' : '#ccc',
              color: activeTab === 'roles' ? 'white' : 'black'
            }}
          >
            Roles
          </button>
        )}
        
        {canListFunctions && (
          <button 
            onClick={() => setActiveTab('functions')}
            style={{ 
              marginRight: '10px', 
              backgroundColor: activeTab === 'functions' ? '#3f51b5' : '#ccc',
              color: activeTab === 'functions' ? 'white' : 'black'
            }}
          >
            Funciones
          </button>
        )}
      </div>

      {/* Contenido según el tab activo */}
      {activeTab === 'profile' && (
        <div>
          <p>Cédula: {user.cedula}</p>
          <p>Correo: {user.correo}</p>
          
          <div style={{ marginTop: '20px', textAlign: 'left' }}>
            <h3>Roles asignados:</h3>
            {user.roles && user.roles.length > 0 ? (
              <ul>
                {user.roles.map(role => (
                  <li key={role.id}>
                    <strong>{role.nombre}</strong> - {role.descripcion}
                  </li>
                ))}
              </ul>
            ) : (
              <p>No tienes roles asignados.</p>
            )}
          </div>

          <div style={{ marginTop: '20px', textAlign: 'left' }}>
            <h3>Permisos disponibles:</h3>
            {user.permissions && user.permissions.length > 0 ? (
              <ul>
                {user.permissions.map(permission => (
                  <li key={permission}>{permission}</li>
                ))}
              </ul>
            ) : (
              <p>No tienes permisos asignados.</p>
            )}
          </div>
        </div>
      )}

      {activeTab === 'users' && canListUsers && <UserList />}
      {activeTab === 'roles' && canListRoles && <RoleList />}
      {activeTab === 'functions' && canListFunctions && <FunctionList />}

      <button onClick={onLogout} style={{ marginTop: '20px' }}>
        Cerrar Sesión
      </button>
    </div>
  );
}

export default Dashboard;