import { useQuery } from '@apollo/client';
import { gql } from '@apollo/client';

const GET_CURRENT_USER = gql`
  query GetCurrentUser {
    me {
      cedula
      nombre
      correo
      permissions
    }
  }
`;

export const usePermissions = () => {
    const { data, loading, error } = useQuery(GET_CURRENT_USER);
    
    const hasPermission = (permission) => {
        return data?.me?.permissions?.includes(permission) || false;
    };
    
    const hasAnyPermission = (permissions) => {
        return permissions.some(permission => hasPermission(permission));
    };
    
    const hasAllPermissions = (permissions) => {
        return permissions.every(permission => hasPermission(permission));
    };
    
    return {
        permissions: data?.me?.permissions || [],
        user: data?.me,
        loading,
        error,
        hasPermission,
        hasAnyPermission,
        hasAllPermissions
    };
};