import React, { useState } from 'react';
import { gql, useQuery, useMutation } from '@apollo/client';
import { PERMISSIONS } from '../constants/permissions';
import { usePermissions } from '../hooks/usePermissions';

const GET_USERS_WITH_ROLES = gql`
  query GetUsersWithRoles {
    users {
      cedula
      nombre
      correo
      estado
      roles {
        id
        nombre
        descripcion
      }
    }
    roles {
      id
      nombre
      descripcion
      estado
    }
  }
`;

const CREATE_USER = gql`
  mutation CreateUser($input: UserInput!) {
    createUser(input: $input) {
      cedula
      nombre
      correo
      estado
    }
  }
`;

const UPDATE_USER_STATUS = gql`
  mutation UpdateUserStatus($cedula: String!, $estado: Boolean!) {
    updateUserStatus(cedula: $cedula, estado: $estado) {
      cedula
      nombre
      estado
    }
  }
`;

const UPDATE_USER_INFO = gql`
  mutation UpdateUserInfo($cedula: String!, $input: UserUpdateInput!) {
    updateUserInfo(cedula: $cedula, input: $input) {
      cedula
      nombre
      correo
    }
  }
`;

const ASSIGN_ROLE = gql`
  mutation AssignRoleToUser($userCedula: String!, $roleId: ID!) {
    assignRoleToUser(userCedula: $userCedula, roleId: $roleId) {
      cedula
      nombre
      roles {
        id
        nombre
      }
    }
  }
`;

const REMOVE_ROLE = gql`
  mutation RemoveRoleFromUser($userCedula: String!, $roleId: ID!) {
    removeRoleFromUser(userCedula: $userCedula, roleId: $roleId) {
      cedula
      nombre
      roles {
        id
        nombre
      }
    }
  }
`;

function UserManagement() {
  const { loading, error, data, refetch } = useQuery(GET_USERS_WITH_ROLES);
  const [createUser] = useMutation(CREATE_USER);
  const [updateUserStatus] = useMutation(UPDATE_USER_STATUS);
  const [updateUserInfo] = useMutation(UPDATE_USER_INFO);
  const [assignRole] = useMutation(ASSIGN_ROLE);
  const [removeRole] = useMutation(REMOVE_ROLE);
  
  // Hook de permisos
  const { hasPermission } = usePermissions();
  
  const [editingUser, setEditingUser] = useState(null);
  const [editForm, setEditForm] = useState({ nombre: '', correo: '' });
  const [managingRoles, setManagingRoles] = useState(null);
  const [selectedRole, setSelectedRole] = useState('');
  const [activeSection, setActiveSection] = useState('users');
  const [statusMessage, setStatusMessage] = useState('');
  
  // Estados para crear nuevo usuario
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createForm, setCreateForm] = useState({
    cedula: '',
    nombre: '',
    correo: '',
    contrasena: ''
  });

  // Verificar permisos específicos
  const canCreateUsers = hasPermission(PERMISSIONS.CREAR_USUARIOS);
  const canEditUsers = hasPermission(PERMISSIONS.EDITAR_USUARIOS);
  const canChangeUserStatus = hasPermission(PERMISSIONS.CAMBIAR_ESTADO_USUARIOS);
  const canAssignRoles = hasPermission(PERMISSIONS.ASIGNAR_ROLES);
  const canListRoles = hasPermission(PERMISSIONS.LISTAR_ROLES);

  const showMessage = (message, type = 'success') => {
    setStatusMessage({ text: message, type });
    setTimeout(() => setStatusMessage(''), 3000);
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    
    if (!canCreateUsers) {
      showMessage('No tienes permisos para crear usuarios', 'error');
      return;
    }
    
    if (!createForm.cedula || !createForm.nombre || !createForm.correo || !createForm.contrasena) {
      showMessage('Todos los campos son obligatorios', 'error');
      return;
    }

    try {
      await createUser({
        variables: { input: createForm }
      });
      
      setCreateForm({ cedula: '', nombre: '', correo: '', contrasena: '' });
      setShowCreateForm(false);
      refetch();
      showMessage('Usuario creado exitosamente');
    } catch (err) {
      showMessage(`Error al crear usuario: ${err.message}`, 'error');
    }
  };

  const handleToggleStatus = async (cedula, currentStatus) => {
    if (!canChangeUserStatus) {
      showMessage('No tienes permisos para cambiar el estado de usuarios', 'error');
      return;
    }
    
    try {
      await updateUserStatus({
        variables: { cedula, estado: !currentStatus }
      });
      refetch();
      showMessage(`Usuario ${!currentStatus ? 'activado' : 'desactivado'} exitosamente`);
    } catch (err) {
      showMessage(`Error: ${err.message}`, 'error');
    }
  };

  const handleEditUser = (user) => {
    if (!canEditUsers) {
      showMessage('No tienes permisos para editar usuarios', 'error');
      return;
    }
    
    setEditingUser(user.cedula);
    setEditForm({ nombre: user.nombre, correo: user.correo });
  };

  const handleSaveEdit = async (cedula) => {
    if (!canEditUsers) {
      showMessage('No tienes permisos para editar usuarios', 'error');
      return;
    }
    
    try {
      await updateUserInfo({
        variables: { cedula, input: editForm }
      });
      setEditingUser(null);
      refetch();
      showMessage('Usuario actualizado exitosamente');
    } catch (err) {
      showMessage(`Error: ${err.message}`, 'error');
    }
  };

  const handleAssignRole = async (userCedula) => {
    if (!canAssignRoles) {
      showMessage('No tienes permisos para asignar roles', 'error');
      return;
    }
    
    if (!selectedRole) return;
    
    try {
      await assignRole({
        variables: { userCedula, roleId: selectedRole }
      });
      refetch();
      setSelectedRole('');
      showMessage('Rol asignado exitosamente');
    } catch (err) {
      showMessage(`Error: ${err.message}`, 'error');
    }
  };

  const handleRemoveRole = async (userCedula, roleId) => {
    if (!canAssignRoles) {
      showMessage('No tienes permisos para remover roles', 'error');
      return;
    }
    
    try {
      await removeRole({
        variables: { userCedula, roleId }
      });
      refetch();
      showMessage('Rol removido exitosamente');
    } catch (err) {
      showMessage(`Error: ${err.message}`, 'error');
    }
  };

  if (loading) return <p>Cargando sistema de administración...</p>;
  if (error) return <p style={{ color: 'red' }}>Error: {error.message}</p>;

  const getAvailableRoles = (user) => {
    const userRoleIds = user.roles?.map(r => r.id.toString()) || [];
    return data?.roles?.filter(r => 
      r.estado && !userRoleIds.includes(r.id.toString())
    ) || [];
  };

  return (
    <div style={{ marginTop: '20px' }}>
      <h3>⚙️ Administración del Sistema</h3>
      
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
      
      {/* Navegación de secciones */}
      <div style={{ 
        display: 'flex', 
        gap: '10px', 
        marginBottom: '30px',
        justifyContent: 'center'
      }}>
        <button 
          onClick={() => setActiveSection('users')}
          style={{
            background: activeSection === 'users' ? 
              'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 
              'rgba(255, 255, 255, 0.8)',
            color: activeSection === 'users' ? 'white' : '#4a5568',
            padding: '12px 24px',
            borderRadius: '25px',
            border: activeSection === 'users' ? 'none' : '2px solid #e2e8f0'
          }}
        >
          👥 Gestión de Usuarios
        </button>
        {canListRoles && (
          <button 
            onClick={() => setActiveSection('roles')}
            style={{
              background: activeSection === 'roles' ? 
                'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 
                'rgba(255, 255, 255, 0.8)',
              color: activeSection === 'roles' ? 'white' : '#4a5568',
              padding: '12px 24px',
              borderRadius: '25px',
              border: activeSection === 'roles' ? 'none' : '2px solid #e2e8f0'
            }}
          >
            🎭 Gestión de Roles
          </button>
        )}
      </div>

      {/* Sección de Gestión de Usuarios */}
      {activeSection === 'users' && (
        <div>
          {/* Botón para crear nuevo usuario - Solo si tiene permiso */}
          {canCreateUsers && (
            <div style={{ marginBottom: '20px', textAlign: 'center' }}>
              <button 
                onClick={() => setShowCreateForm(!showCreateForm)}
                style={{
                  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  color: 'white',
                  padding: '12px 24px',
                  fontSize: '16px',
                  fontWeight: '600'
                }}
              >
                {showCreateForm ? '❌ Cancelar' : '➕ Crear Nuevo Usuario'}
              </button>
            </div>
          )}

          {/* Formulario para crear usuario */}
          {showCreateForm && canCreateUsers && (
            <div style={{
              background: 'rgba(255, 255, 255, 0.9)',
              padding: '25px',
              borderRadius: '15px',
              marginBottom: '30px',
              border: '2px solid #10b981'
            }}>
              <h4>➕ Crear Nuevo Usuario</h4>
              <form onSubmit={handleCreateUser} style={{ display: 'grid', gap: '15px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600' }}>
                      Cédula:
                    </label>
                    <input
                      type="text"
                      value={createForm.cedula}
                      onChange={(e) => setCreateForm({...createForm, cedula: e.target.value})}
                      style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '2px solid #e2e8f0' }}
                      placeholder="Número de cédula"
                      required
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600' }}>
                      Nombre Completo:
                    </label>
                    <input
                      type="text"
                      value={createForm.nombre}
                      onChange={(e) => setCreateForm({...createForm, nombre: e.target.value})}
                      style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '2px solid #e2e8f0' }}
                      placeholder="Nombre y apellidos"
                      required
                    />
                  </div>
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600' }}>
                      Correo Electrónico:
                    </label>
                    <input
                      type="email"
                      value={createForm.correo}
                      onChange={(e) => setCreateForm({...createForm, correo: e.target.value})}
                      style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '2px solid #e2e8f0' }}
                      placeholder="usuario@ejemplo.com"
                      required
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600' }}>
                      Contraseña:
                    </label>
                    <input
                      type="password"
                      value={createForm.contrasena}
                      onChange={(e) => setCreateForm({...createForm, contrasena: e.target.value})}
                      style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '2px solid #e2e8f0' }}
                      placeholder="Contraseña temporal"
                      required
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', marginTop: '10px' }}>
                  <button 
                    type="submit"
                    style={{
                      background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                      color: 'white',
                      padding: '12px 30px',
                      fontSize: '14px',
                      fontWeight: '600'
                    }}
                  >
                    💾 Crear Usuario
                  </button>
                  <button 
                    type="button"
                    onClick={() => {
                      setShowCreateForm(false);
                      setCreateForm({ cedula: '', nombre: '', correo: '', contrasena: '' });
                    }}
                    style={{
                      background: 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)',
                      color: 'white',
                      padding: '12px 30px',
                      fontSize: '14px',
                      fontWeight: '600'
                    }}
                  >
                    ❌ Cancelar
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Estadísticas */}
          <div style={{ marginBottom: '20px' }}>
            <h4>📊 Estadísticas de Usuarios:</h4>
            <div style={{ display: 'flex', gap: '15px', marginBottom: '20px' }}>
              <div className="info-card">
                <strong>Total Usuarios:</strong> {data?.users?.length || 0}
              </div>
              <div className="info-card">
                <strong>Activos:</strong> {data?.users?.filter(u => u.estado).length || 0}
              </div>
              <div className="info-card">
                <strong>Inactivos:</strong> {data?.users?.filter(u => !u.estado).length || 0}
              </div>
              <div className="info-card">
                <strong>Sin Roles:</strong> {data?.users?.filter(u => !u.roles || u.roles.length === 0).length || 0}
              </div>
            </div>
          </div>

          {/* Lista de usuarios existentes */}
          {data?.users?.map(user => {
            const availableRoles = getAvailableRoles(user);
            
            return (
              <div key={user.cedula} className={`item-card ${user.estado ? 'active' : 'inactive'}`}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ flex: 1 }}>
                    {editingUser === user.cedula ? (
                      <div>
                        <input
                          type="text"
                          value={editForm.nombre}
                          onChange={(e) => setEditForm({...editForm, nombre: e.target.value})}
                          style={{ marginBottom: '10px', width: '100%', padding: '8px' }}
                          placeholder="Nombre completo"
                        />
                        <input
                          type="email"
                          value={editForm.correo}
                          onChange={(e) => setEditForm({...editForm, correo: e.target.value})}
                          style={{ marginBottom: '10px', width: '100%', padding: '8px' }}
                          placeholder="Correo electrónico"
                        />
                        <div style={{ display: 'flex', gap: '10px' }}>
                          <button onClick={() => handleSaveEdit(user.cedula)}>💾 Guardar</button>
                          <button onClick={() => setEditingUser(null)}>❌ Cancelar</button>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <h4>👤 {user.nombre}</h4>
                        <p><strong>Cédula:</strong> {user.cedula}</p>
                        <p><strong>Correo:</strong> {user.correo}</p>
                        <p><strong>Estado:</strong> 
                          <span style={{ 
                            color: user.estado ? '#10b981' : '#ef4444',
                            fontWeight: 'bold',
                            marginLeft: '8px'
                          }}>
                            {user.estado ? '✅ Activo' : '❌ Inactivo'}
                          </span>
                        </p>
                        
                        {/* Gestión de Roles - Solo si tiene permisos */}
                        {canAssignRoles && (
                          <div style={{ marginTop: '15px' }}>
                            <strong>🎭 Roles asignados:</strong>
                            {user.roles?.length > 0 ? (
                              <div style={{ marginTop: '10px' }}>
                                {user.roles.map(role => (
                                  <div key={role.id} style={{ 
                                    display: 'flex', 
                                    justifyContent: 'space-between', 
                                    alignItems: 'center',
                                    background: '#f0f9ff',
                                    padding: '8px 12px',
                                    margin: '5px 0',
                                    borderRadius: '8px',
                                    border: '1px solid #e0f2fe'
                                  }}>
                                    <span><strong>{role.nombre}</strong> - {role.descripcion}</span>
                                    <button 
                                      onClick={() => handleRemoveRole(user.cedula, role.id)}
                                      style={{ 
                                        background: 'linear-gradient(135deg, #dc3545 0%, #c82333 100%)',
                                        padding: '4px 8px',
                                        fontSize: '12px'
                                      }}
                                    >
                                      ❌ Remover
                                    </button>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p style={{ color: '#6b7280', fontStyle: 'italic' }}>Sin roles asignados</p>
                            )}

                            {/* Asignar nuevo rol */}
                            {availableRoles.length > 0 && (
                              <div style={{ marginTop: '15px' }}>
                                <strong>➕ Asignar nuevo rol:</strong>
                                <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                                  <select 
                                    value={managingRoles === user.cedula ? selectedRole : ''}
                                    onChange={(e) => {
                                      setManagingRoles(user.cedula);
                                      setSelectedRole(e.target.value);
                                    }}
                                    style={{ flex: 1, padding: '8px' }}
                                  >
                                    <option value="">Seleccionar rol...</option>
                                    {availableRoles.map(role => (
                                      <option key={role.id} value={role.id}>
                                        {role.nombre} - {role.descripcion}
                                      </option>
                                    ))}
                                  </select>
                                  <button 
                                    onClick={() => handleAssignRole(user.cedula)}
                                    disabled={!selectedRole || managingRoles !== user.cedula}
                                  >
                                    ➕ Asignar
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                        
                        {/* Mostrar roles sin opción de gestión si no tiene permisos */}
                        {!canAssignRoles && user.roles?.length > 0 && (
                          <div style={{ marginTop: '15px' }}>
                            <strong>🎭 Roles asignados:</strong>
                            <div style={{ marginTop: '10px' }}>
                              {user.roles.map(role => (
                                <div key={role.id} style={{ 
                                  background: '#f0f9ff',
                                  padding: '8px 12px',
                                  margin: '5px 0',
                                  borderRadius: '8px',
                                  border: '1px solid #e0f2fe'
                                }}>
                                  <strong>{role.nombre}</strong> - {role.descripcion}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginLeft: '20px' }}>
                    {canEditUsers && (
                      <button onClick={() => handleEditUser(user)}>
                        ✏️ Editar
                      </button>
                    )}
                    {canChangeUserStatus && (
                      <button 
                        onClick={() => handleToggleStatus(user.cedula, user.estado)}
                        style={{ 
                          background: user.estado ? 
                            'linear-gradient(135deg, #dc3545 0%, #c82333 100%)' : 
                            'linear-gradient(135deg, #28a745 0%, #20c997 100%)'
                        }}
                      >
                        {user.estado ? '🚫 Desactivar' : '✅ Activar'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Sección de Gestión de Roles - Solo si tiene permisos */}
      {activeSection === 'roles' && canListRoles && (
        <div>
          <h4>🎭 Información de Roles del Sistema</h4>
          <p style={{ color: '#6b7280', marginBottom: '20px' }}>
            Vista de solo lectura de los roles disponibles en el sistema
          </p>
          
          {data?.roles?.map(role => (
            <div key={role.id} className={`item-card ${role.estado ? 'active' : 'inactive'}`}>
              <h4>🎭 {role.nombre}</h4>
              <p><strong>Descripción:</strong> {role.descripcion}</p>
              <p><strong>Estado:</strong> 
                <span style={{ 
                  color: role.estado ? '#10b981' : '#ef4444',
                  fontWeight: 'bold',
                  marginLeft: '8px'
                }}>
                  {role.estado ? '✅ Activo' : '❌ Inactivo'}
                </span>
              </p>
              
              <div style={{ marginTop: '15px' }}>
                <strong>👥 Usuarios asignados:</strong>
                <div style={{ 
                  display: 'flex', 
                  flexWrap: 'wrap', 
                  gap: '8px',
                  marginTop: '10px'
                }}>
                  {data?.users?.filter(user => 
                    user.roles?.some(userRole => userRole.id === role.id)
                  ).map(user => (
                    <div key={user.cedula} style={{
                      background: '#f0f9ff',
                      padding: '4px 8px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      border: '1px solid #e0f2fe',
                      color: '#0369a1'
                    }}>
                      {user.nombre}
                    </div>
                  ))}
                  {data?.users?.filter(user => 
                    user.roles?.some(userRole => userRole.id === role.id)
                  ).length === 0 && (
                    <span style={{ color: '#6b7280', fontStyle: 'italic' }}>
                      Sin usuarios asignados
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default UserManagement;