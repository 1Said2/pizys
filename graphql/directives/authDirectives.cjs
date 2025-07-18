const { mapSchema, getDirective, MapperKind } = require('@graphql-tools/utils');
const { defaultFieldResolver } = require('graphql');  // ✅ AGREGAR ESTA IMPORTACIÓN
const { getUserPermissions } = require('../../middleware/permissions.cjs');

// Directiva para requerir autenticación
function requireAuthDirective(directiveName = 'requireAuth') {
  return {
    requireAuthDirectiveTypeDefs: `directive @${directiveName} on FIELD_DEFINITION`,
    requireAuthDirectiveTransformer: (schema) =>
      mapSchema(schema, {
        [MapperKind.OBJECT_FIELD]: (fieldConfig) => {
          const requireAuthDirective = getDirective(schema, fieldConfig, directiveName)?.[0];
          
          if (requireAuthDirective) {
            const { resolve = defaultFieldResolver } = fieldConfig;
            
            fieldConfig.resolve = async function (source, args, context, info) {
              if (!context.user) {
                throw new Error('No autenticado');
              }
              return resolve(source, args, context, info);
            };
          }
          return fieldConfig;
        },
      }),
  };
}

// Directiva para requerir permisos específicos
function requirePermissionsDirective(directiveName = 'requirePermissions') {
  return {
    requirePermissionsDirectiveTypeDefs: `directive @${directiveName}(permissions: [String!]!) on FIELD_DEFINITION`,
    requirePermissionsDirectiveTransformer: (schema) =>
      mapSchema(schema, {
        [MapperKind.OBJECT_FIELD]: (fieldConfig) => {
          const requirePermissionsDirective = getDirective(schema, fieldConfig, directiveName)?.[0];
          
          if (requirePermissionsDirective) {
            const { permissions } = requirePermissionsDirective;
            const { resolve = defaultFieldResolver } = fieldConfig;
            
            fieldConfig.resolve = async function (source, args, context, info) {
              // Verificar autenticación
              if (!context.user) {
                throw new Error('No autenticado');
              }

              // Verificar permisos
              const userPermissions = await getUserPermissions(context.user.cedula);
              const hasPermission = permissions.some(permission => 
                userPermissions.includes(permission)
              );

              if (!hasPermission) {
                throw new Error(`Acceso denegado. Se requiere uno de los siguientes permisos: ${permissions.join(', ')}`);
              }

              return resolve(source, args, context, info);
            };
          }
          return fieldConfig;
        },
      }),
  };
}

// Directiva para campos que solo el propietario puede acceder
function requireOwnerDirective(directiveName = 'requireOwner') {
  return {
    requireOwnerDirectiveTypeDefs: `directive @${directiveName}(field: String = "cedula") on FIELD_DEFINITION`,
    requireOwnerDirectiveTransformer: (schema) =>
      mapSchema(schema, {
        [MapperKind.OBJECT_FIELD]: (fieldConfig) => {
          const requireOwnerDirective = getDirective(schema, fieldConfig, directiveName)?.[0];
          
          if (requireOwnerDirective) {
            const { field = 'cedula' } = requireOwnerDirective;
            const { resolve = defaultFieldResolver } = fieldConfig;
            
            fieldConfig.resolve = async function (source, args, context, info) {
              if (!context.user) {
                throw new Error('No autenticado');
              }

              // Verificar si es el propietario o tiene permisos de administrador
              const userPermissions = await getUserPermissions(context.user.cedula);
              const isAdmin = userPermissions.includes('gestionar_usuarios');
              const isOwner = args[field] === context.user.cedula || source[field] === context.user.cedula;

              if (!isOwner && !isAdmin) {
                throw new Error('Solo puedes acceder a tus propios datos');
              }

              return resolve(source, args, context, info);
            };
          }
          return fieldConfig;
        },
      }),
  };
}

module.exports = {
  requireAuthDirective,
  requirePermissionsDirective,
  requireOwnerDirective
};