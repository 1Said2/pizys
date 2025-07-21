import React, { useState } from 'react';
import { gql, useQuery, useMutation } from '@apollo/client';
import { PERMISSIONS } from '../constants/permissions';
import { usePermissions } from '../hooks/usePermissions';

// Definir las consultas por separado para manejar los permisos correctamente
const GET_USERS_BASIC = gql`
  query GetUsersBasic {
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
    rolesForAssignment {
      id
      nombre
      descripcion
      estado
    }
  }
`;

const GET_ROLES_AND_FUNCTIONS = gql`
  query GetRolesAndFunctions {
    roles {
      id
      nombre
      descripcion
      estado
      funciones {
        id
        nombre
        descripcion
      }
    }
    functions {
      id
      nombre
      descripcion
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

const ASSIGN_FUNCTION_TO_ROLE = gql`
  mutation AssignFunctionToRole($roleId: ID!, $functionId: ID!) {
    assignFunctionToRole(roleId: $roleId, functionId: $functionId) {
      id
      nombre
      funciones {
        id
        nombre
      }
    }
  }
`;

const REMOVE_FUNCTION_FROM_ROLE = gql`
  mutation RemoveFunctionFromRole($roleId: ID!, $functionId: ID!) {
    removeFunctionFromRole(roleId: $roleId, functionId: $functionId) {
      id
      nombre
      funciones {
        id
        nombre
      }
    }
  }
`;

const CHANGE_PASSWORD = gql`
  mutation ChangeUserPassword($input: ChangePasswordInput!) {
    changeUserPassword(input: $input) {
      cedula
      nombre
    }
  }
`;

function UserManagement({ canManageUsers, canManageRoles }) {
  const { hasPermission } = usePermissions();
  
  // Verificar permisos específicos
  const canManageUsersPermission = hasPermission(PERMISSIONS.GESTIONAR_USUARIOS);
  const canManageRolesPermission = hasPermission(PERMISSIONS.GESTIONAR_ROLES);

  // Usar consultas condicionales según los permisos
  const { loading: loadingUsers, error: errorUsers, data: dataUsers, refetch: refetchUsers } = useQuery(GET_USERS_BASIC, {
    skip: !canManageUsersPermission
  });

  const { loading: loadingRoles, error: errorRoles, data: dataRoles, refetch: refetchRoles } = useQuery(GET_ROLES_AND_FUNCTIONS, {
    skip: !canManageRolesPermission
  });

  const [createUser] = useMutation(CREATE_USER);
  const [updateUserStatus] = useMutation(UPDATE_USER_STATUS);
  const [updateUserInfo] = useMutation(UPDATE_USER_INFO);
  const [assignRole] = useMutation(ASSIGN_ROLE);
  const [removeRole] = useMutation(REMOVE_ROLE);
  const [assignFunctionToRole] = useMutation(ASSIGN_FUNCTION_TO_ROLE);
  const [removeFunctionFromRole] = useMutation(REMOVE_FUNCTION_FROM_ROLE);
  const [changePassword] = useMutation(CHANGE_PASSWORD);
  
  const [editingUser, setEditingUser] = useState(null);
  const [editForm, setEditForm] = useState({ nombre: '', correo: '' });
  const [managingRoles, setManagingRoles] = useState(null);
  const [selectedRole, setSelectedRole] = useState('');
  const [activeSection, setActiveSection] = useState('users');
  const [statusMessage, setStatusMessage] = useState('');
  const [managingRole, setManagingRole] = useState(null);
  const [selectedFunction, setSelectedFunction] = useState('');
  
  // Estados para crear nuevo usuario
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createForm, setCreateForm] = useState({
    cedula: '',
    nombre: '',
    correo: '',
    contrasena: ''
  });

  // Estados para cambiar contraseña
  const [changingPassword, setChangingPassword] = useState(null);
  const [newPassword, setNewPassword] = useState('');

  const showMessage = (message, type = 'success') => {
    setStatusMessage({ text: message, type });
    setTimeout(() => setStatusMessage(''), 3000);
  };

  // Función para refrescar todas las consultas
  const refetchAll = () => {
    if (canManageUsersPermission) refetchUsers();
    if (canManageRolesPermission) refetchRoles();
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    
    if (!canManageUsersPermission) {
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
      refetchAll();
      showMessage('Usuario creado exitosamente');
    } catch (err) {
      showMessage(`Error al crear usuario: ${err.message}`, 'error');
    }
  };

  const handleToggleStatus = async (cedula, currentStatus) => {
    if (!canManageUsersPermission) {
      showMessage('No tienes permisos para cambiar el estado de usuarios', 'error');
      return;
    }
    
    try {
      await updateUserStatus({
        variables: { cedula, estado: !currentStatus }
      });
      refetchAll();
      showMessage(`Usuario ${!currentStatus ? 'activado' : 'desactivado'} exitosamente`);
    } catch (err) {
      showMessage(`Error: ${err.message}`, 'error');
    }
  };

  const handleEditUser = (user) => {
    if (!canManageUsersPermission) {
      showMessage('No tienes permisos para editar usuarios', 'error');
      return;
    }
    
    // NUEVO: Verificar que el usuario esté activo
    if (!user.estado) {
      showMessage('No se puede editar un usuario desactivado. Actívalo primero.', 'error');
      return;
    }
    
    setEditingUser(user.cedula);
    setEditForm({ nombre: user.nombre, correo: user.correo });
  };

  const handleSaveEdit = async (cedula) => {
    if (!canManageUsersPermission) {
      showMessage('No tienes permisos para editar usuarios', 'error');
      return;
    }
    
    try {
      await updateUserInfo({
        variables: { cedula, input: editForm }
      });
      setEditingUser(null);
      refetchAll();
      showMessage('Usuario actualizado exitosamente');
    } catch (err) {
      showMessage(`Error: ${err.message}`, 'error');
    }
  };

  const handleAssignRole = async (userCedula) => {
    if (!canManageUsersPermission) {
      showMessage('No tienes permisos para asignar roles', 'error');
      return;
    }
    
    // NUEVO: Verificar que el usuario esté activo
    const user = combinedData.users.find(u => u.cedula === userCedula);
    if (!user?.estado) {
      showMessage('No se pueden asignar roles a un usuario desactivado. Actívalo primero.', 'error');
      return;
    }
    
    if (!selectedRole) return;
    
    try {
      await assignRole({
        variables: { userCedula, roleId: selectedRole }
      });
      refetchAll();
      setSelectedRole('');
      showMessage('Rol asignado exitosamente');
    } catch (err) {
      showMessage(`Error: ${err.message}`, 'error');
    }
  };

  const handleRemoveRole = async (userCedula, roleId) => {
    if (!canManageUsersPermission) {
      showMessage('No tienes permisos para remover roles', 'error');
      return;
    }
    
    // NUEVO: Verificar que el usuario esté activo
    const user = combinedData.users.find(u => u.cedula === userCedula);
    if (!user?.estado) {
      showMessage('No se pueden remover roles de un usuario desactivado. Actívalo primero.', 'error');
      return;
    }
    
    try {
      await removeRole({
        variables: { userCedula, roleId }
      });
      refetchAll();
      showMessage('Rol removido exitosamente');
    } catch (err) {
      showMessage(`Error: ${err.message}`, 'error');
    }
  };

  const handleChangePassword = async (cedula) => {
    if (!canManageUsersPermission) {
      showMessage('No tienes permisos para cambiar contraseñas', 'error');
      return;
    }
    
    // NUEVO: Verificar que el usuario esté activo
    const user = combinedData.users.find(u => u.cedula === cedula);
    if (!user?.estado) {
      showMessage('No se puede cambiar la contraseña de un usuario desactivado. Actívalo primero.', 'error');
      return;
    }
    
    if (!newPassword || newPassword.length < 6) {
      showMessage('La contraseña debe tener al menos 6 caracteres', 'error');
      return;
    }
    
    try {
      await changePassword({
        variables: { 
          input: { 
            cedula, 
            nuevaContrasena: newPassword 
          } 
        }
      });
      setChangingPassword(null);
      setNewPassword('');
      showMessage('Contraseña actualizada exitosamente');
    } catch (err) {
      showMessage(`Error: ${err.message}`, 'error');
    }
  };

  // Manejar estados de carga y errores
  if ((canManageUsersPermission && loadingUsers) || (canManageRolesPermission && loadingRoles)) {
    return <p>Cargando sistema de administración...</p>;
  }

  if ((canManageUsersPermission && errorUsers) || (canManageRolesPermission && errorRoles)) {
    const error = errorUsers || errorRoles;
    return <p style={{ color: 'red' }}>Error: {error.message}</p>;
  }

  // Combinar datos de ambas consultas
  const combinedData = {
    users: dataUsers?.users || [],
    rolesForAssignment: dataUsers?.rolesForAssignment || [],
    roles: dataRoles?.roles || [],
    functions: dataRoles?.functions || []
  };

  const getAvailableRoles = (user) => {
    const userRoleIds = user.roles?.map(r => r.id.toString()) || [];
    return combinedData.rolesForAssignment.filter(r => 
      r.estado && !userRoleIds.includes(r.id.toString())
    );
  };

  const getAvailableFunctions = (role) => {
    const roleFunctionIds = role.funciones?.map(f => f.id.toString()) || [];
    return combinedData.functions.filter(f => 
      !roleFunctionIds.includes(f.id.toString())
    );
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
        {canManageUsersPermission && (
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
        )}
        {canManageRolesPermission && (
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
      {activeSection === 'users' && canManageUsersPermission && (
        <div>
          {/* Botón para crear nuevo usuario */}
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

          {/* Formulario para crear usuario */}
          {showCreateForm && (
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

          {/* Lista de usuarios existentes */}
          {combinedData.users.map(user => {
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

                        {/* Roles del usuario */}
                        <div style={{ marginTop: '15px' }}>
                          <strong>🎭 Roles asignados:</strong>
                          {user.roles && user.roles.length > 0 ? (
                            <div style={{ 
                              display: 'flex', 
                              flexWrap: 'wrap', 
                              gap: '8px',
                              marginTop: '10px'
                            }}>
                              {user.roles.map(role => (
                                <div key={role.id} style={{
                                  background: '#e0f2fe',
                                  padding: '6px 12px',
                                  borderRadius: '8px',
                                  fontSize: '12px',
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                  gap: '8px',
                                  border: '1px solid #e0f2fe'
                                }}>
                                  <span><strong>{role.nombre}</strong> - {role.descripcion}</span>
                                  <button 
                                    onClick={() => handleRemoveRole(user.cedula, role.id)}
                                    disabled={!user.estado}
                                    style={{ 
                                      background: !user.estado ? '#9ca3af' : 'linear-gradient(135deg, #dc3545 0%, #c82333 100%)',
                                      padding: '4px 8px',
                                      fontSize: '12px',
                                      cursor: !user.estado ? 'not-allowed' : 'pointer',
                                      opacity: !user.estado ? 0.6 : 1
                                    }}
                                    title={!user.estado ? 'No se puede remover roles de usuario desactivado' : 'Remover rol'}
                                  >
                                    ❌ Remover
                                  </button>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p style={{ color: '#6b7280', fontStyle: 'italic' }}>Sin roles asignados</p>
                          )}

                          {/* Asignar nuevo rol - Solo si usuario está activo */}
                          {availableRoles.length > 0 && user.estado && (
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
                          
                          {/* Mensaje si usuario desactivado */}
                          {(!user.estado && availableRoles.length > 0) && (
                            <div style={{ 
                              marginTop: '10px',
                              padding: '8px 12px',
                              background: 'rgba(239, 68, 68, 0.1)',
                              border: '1px solid rgba(239, 68, 68, 0.2)',
                              borderRadius: '6px'
                            }}>
                              <p style={{ 
                                color: '#dc2626', 
                                fontSize: '12px', 
                                margin: 0,
                                fontStyle: 'italic'
                              }}>
                                ⚠️ Active el usuario para gestionar roles
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginLeft: '20px' }}>
                    <button 
                      onClick={() => handleEditUser(user)}
                      disabled={!user.estado}
                      style={{
                        background: user.estado ? 
                          'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 
                          'linear-gradient(135deg, #9ca3af 0%, #6b7280 100%)',
                        color: 'white',
                        padding: '8px 16px',
                        fontSize: '12px',
                        fontWeight: '600',
                        cursor: user.estado ? 'pointer' : 'not-allowed',
                        opacity: user.estado ? 1 : 0.6
                      }}
                      title={!user.estado ? 'No se puede editar usuario desactivado' : 'Editar usuario'}
                    >
                      ✏️ Editar
                    </button>
                    
                    <button 
                      onClick={() => setChangingPassword(user.cedula)}
                      disabled={!user.estado}
                      style={{
                        background: user.estado ? 
                          'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' : 
                          'linear-gradient(135deg, #9ca3af 0%, #6b7280 100%)',
                        color: 'white',
                        padding: '8px 16px',
                        fontSize: '12px',
                        fontWeight: '600',
                        cursor: user.estado ? 'pointer' : 'not-allowed',
                        opacity: user.estado ? 1 : 0.6
                      }}
                      title={!user.estado ? 'No se puede cambiar contraseña de usuario desactivado' : 'Cambiar contraseña'}
                    >
                      🔑 Cambiar Contraseña
                    </button>
                    
                    <button 
                      onClick={() => handleToggleStatus(user.cedula, user.estado)}
                      style={{ 
                        background: user.estado ? 
                          'linear-gradient(135deg, #dc3545 0%, #c82333 100%)' : 
                          'linear-gradient(135deg, #28a745 0%, #20c997 100%)',
                        color: 'white',
                        padding: '8px 16px',
                        fontSize: '12px',
                        fontWeight: '600'
                      }}
                    >
                      {user.estado ? '🚫 Desactivar' : '✅ Activar'}
                    </button>
                  </div>
                </div>

                {/* Modal para cambiar contraseña - Solo si usuario activo */}
                {changingPassword === user.cedula && user.estado && (
                  <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0, 0, 0, 0.5)',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    zIndex: 1000
                  }}>
                    <div style={{
                      background: 'white',
                      padding: '30px',
                      borderRadius: '15px',
                      minWidth: '400px',
                      maxWidth: '500px'
                    }}>
                      <h4>🔑 Cambiar Contraseña</h4>
                      <p style={{ color: '#6b7280', marginBottom: '20px' }}>
                        Usuario: <strong>{user.nombre}</strong>
                      </p>
                      
                      <input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Nueva contraseña (mínimo 6 caracteres)"
                        style={{
                          width: '100%',
                          padding: '12px',
                          borderRadius: '8px',
                          border: '2px solid #e2e8f0',
                          marginBottom: '20px'
                        }}
                      />
                      
                      <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                        <button 
                          onClick={() => {
                            setChangingPassword(null);
                            setNewPassword('');
                          }}
                          style={{
                            background: 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)',
                            color: 'white',
                            padding: '10px 20px'
                          }}
                        >
                          ❌ Cancelar
                        </button>
                        <button 
                          onClick={() => handleChangePassword(user.cedula)}
                          style={{
                            background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                            color: 'white',
                            padding: '10px 20px'
                          }}
                        >
                          🔑 Cambiar Contraseña
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Sección de Gestión de Roles */}
      {activeSection === 'roles' && canManageRolesPermission && (
        <div>
          <h4>🎭 Gestión de Roles y Funciones</h4>
          <p style={{ color: '#6b7280', marginBottom: '20px' }}>
            Administra qué funciones (permisos) tiene cada rol del sistema
          </p>
          
          {combinedData.roles.map(role => {
            const availableFunctions = getAvailableFunctions(role);
            
            return (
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
                
                {/* Funciones asignadas al rol */}
                <div style={{ marginTop: '15px' }}>
                  <strong>🔧 Funciones asignadas:</strong>
                  {role.funciones?.length > 0 ? (
                    <div style={{ marginTop: '10px' }}>
                      {role.funciones.map(funcion => (
                        <div key={funcion.id} style={{ 
                          display: 'flex', 
                          justifyContent: 'space-between', 
                          alignItems: 'center',
                          background: '#e6fffa',
                          padding: '8px 12px',
                          margin: '5px 0',
                          borderRadius: '8px',
                          border: '1px solid #81e6d9'
                        }}>
                          <div>
                            <strong style={{ color: '#234e52' }}>{funcion.nombre}</strong>
                            <p style={{ color: '#4a5568', margin: '2px 0 0 0', fontSize: '12px' }}>
                              {funcion.descripcion}
                            </p>
                          </div>
                          <button 
                            onClick={() => handleRemoveFunctionFromRole(role.id, funcion.id)}
                            style={{ 
                              background: 'linear-gradient(135deg, #dc3545 0%, #c82333 100%)',
                              padding: '4px 8px',
                              fontSize: '12px'
                            }}
                          >
                            ❌ Quitar
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p style={{ color: '#6b7280', fontStyle: 'italic' }}>Sin funciones asignadas</p>
                  )}

                  {/* Asignar nueva función */}
                  {availableFunctions.length > 0 && (
                    <div style={{ marginTop: '15px' }}>
                      <strong>➕ Asignar nueva función:</strong>
                      <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                        <select 
                          value={managingRole === role.id ? selectedFunction : ''}
                          onChange={(e) => {
                            setManagingRole(role.id);
                            setSelectedFunction(e.target.value);
                          }}
                          style={{ flex: 1, padding: '8px' }}
                        >
                          <option value="">Seleccionar función...</option>
                          {availableFunctions.map(funcion => (
                            <option key={funcion.id} value={funcion.id}>
                              {funcion.nombre} - {funcion.descripcion}
                            </option>
                          ))}
                        </select>
                        <button 
                          onClick={() => handleAssignFunctionToRole(role.id)}
                          disabled={!selectedFunction || managingRole !== role.id}
                        >
                          ➕ Asignar
                        </button>
                      </div>
                    </div>
                  )}
                </div>
                
                {/* Usuarios con este rol */}
                <div style={{ marginTop: '15px' }}>
                  <strong>👥 Usuarios con este rol:</strong>
                  <div style={{ 
                    display: 'flex', 
                    flexWrap: 'wrap', 
                    gap: '8px',
                    marginTop: '10px'
                  }}>
                    {combinedData.users.filter(user => 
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
                    {combinedData.users.filter(user => 
                      user.roles?.some(userRole => userRole.id === role.id)
                    ).length === 0 && (
                      <span style={{ color: '#6b7280', fontStyle: 'italic' }}>
                        Sin usuarios asignados
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Mensaje si no tiene permisos */}
      {!canManageUsersPermission && !canManageRolesPermission && (
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
          <div style={{ fontSize: '64px', marginBottom: '20px' }}>🔒</div>
          <h3 style={{ color: '#4a5568', marginBottom: '15px' }}>Acceso Restringido</h3>
          <p style={{ color: '#6b7280', fontSize: '16px', marginBottom: '10px' }}>
            No tienes permisos para acceder a las funciones de administración.
          </p>
          <p style={{ color: '#9ca3af', fontSize: '14px' }}>
            Contacta a un administrador para obtener los permisos necesarios.
          </p>
        </div>
      )}
    </div>
  );
}

export default UserManagement;