// src/graphql/queries.js
// Archivo centralizado de queries GraphQL reutilizables
import { gql } from '@apollo/client';

/**
 * Obtiene los datos básicos del usuario autenticado (sin roles/permisos).
 * Usada en App.jsx para verificar si el token es válido al iniciar la app.
 */
export const GET_CURRENT_USER_BASIC = gql`
  query GetCurrentUserBasic {
    me {
      cedula
      nombre
      correo
    }
  }
`;

/**
 * Obtiene los datos completos del usuario autenticado incluyendo roles y permisos.
 * Usada en Dashboard.jsx para renderizar el perfil y controlar accesos.
 */
export const GET_CURRENT_USER_FULL = gql`
  query GetCurrentUserFull {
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
