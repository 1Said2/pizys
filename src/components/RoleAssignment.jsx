import React, { useState } from 'react';
import { gql, useQuery, useMutation } from '@apollo/client';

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

function RoleAssignment({ user, availableRoles, onUpdate }) {
  const [assignRole] = useMutation(ASSIGN_ROLE);
  const [removeRole] = useMutation(REMOVE_ROLE);
  const [selectedRole, setSelectedRole] = useState('');

  const handleAssignRole = async () => {
    if (!selectedRole) return;
    
    try {
      await assignRole({
        variables: { userCedula: user.cedula, roleId: selectedRole }
      });
      onUpdate();
      setSelectedRole('');
      alert('Rol asignado exitosamente');
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  const handleRemoveRole = async (roleId) => {
    try {
      await removeRole({
        variables: { userCedula: user.cedula, roleId }
      });
      onUpdate();
      alert('Rol removido exitosamente');
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  const userRoleIds = user.roles?.map(r => r.id.toString()) || [];
  const availableRolesToAssign = availableRoles?.filter(r => 
    !userRoleIds.includes(r.id.toString())
  ) || [];

  return (
    <div style={{ 
      background: '#f8f9fa', 
      padding: '20px', 
      borderRadius: '10px',
      marginTop: '15px'
    }}>
      <h5>🎭 Gestionar Roles para {user.nombre}</h5>
      
      {/* Roles actuales */}
      <div style={{ marginBottom: '20px' }}>
        <strong>Roles actuales:</strong>
        {user.roles?.length > 0 ? (
          <div style={{ marginTop: '10px' }}>
            {user.roles.map(role => (
              <div key={role.id} style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                background: 'white',
                padding: '10px',
                margin: '5px 0',
                borderRadius: '5px'
              }}>
                <span>{role.nombre}</span>
                <button 
                  onClick={() => handleRemoveRole(role.id)}
                  style={{ 
                    background: 'linear-gradient(135deg, #dc3545 0%, #c82333 100%)',
                    padding: '5px 10px',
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
      </div>

      {/* Asignar nuevo rol */}
      {availableRolesToAssign.length > 0 && (
        <div>
          <strong>Asignar nuevo rol:</strong>
          <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
            <select 
              value={selectedRole} 
              onChange={(e) => setSelectedRole(e.target.value)}
              style={{ flex: 1 }}
            >
              <option value="">Seleccionar rol...</option>
              {availableRolesToAssign.map(role => (
                <option key={role.id} value={role.id}>
                  {role.nombre} - {role.descripcion}
                </option>
              ))}
            </select>
            <button onClick={handleAssignRole} disabled={!selectedRole}>
              ➕ Asignar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default RoleAssignment;