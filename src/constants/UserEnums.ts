// User-related enums and constants for the education management system

// User types in the system (roles)
export const USER_TYPES = {
  SUPERADMIN: 'superadmin',
  ADMIN: 'admin',
  TEACHER: 'teacher',
  STUDENT: 'student',
  PARENT: 'parent'
} as const;

export type UserRoleType = typeof USER_TYPES[keyof typeof USER_TYPES];

// User type array for validation
export const USER_TYPE_ARRAY = [
  USER_TYPES.SUPERADMIN,
  USER_TYPES.ADMIN,
  USER_TYPES.TEACHER,
  USER_TYPES.STUDENT,
  USER_TYPES.PARENT
] as const;

// User access types (authentication/access levels)
export const USER_ACCESS_TYPES = {
  PRIVATE: 'private',     // Full registered user with complete access
  GUEST: 'guest',         // Guest user with limited access
  TRIAL: 'trial'          // Trial user with restricted access
} as const;

export type UserAccessType = typeof USER_ACCESS_TYPES[keyof typeof USER_ACCESS_TYPES];

// User access type array for validation
export const USER_ACCESS_TYPE_ARRAY = [
  USER_ACCESS_TYPES.PRIVATE,
  USER_ACCESS_TYPES.GUEST,
  USER_ACCESS_TYPES.TRIAL
] as const;

// Parent relationship types
export const RELATIONSHIP_TYPES = {
  FATHER: 'father',
  MOTHER: 'mother',
  GUARDIAN: 'guardian'
} as const;

export type RelationshipType = typeof RELATIONSHIP_TYPES[keyof typeof RELATIONSHIP_TYPES];

// Relationship type array for validation
export const RELATIONSHIP_TYPE_ARRAY = [
  RELATIONSHIP_TYPES.FATHER,
  RELATIONSHIP_TYPES.MOTHER,
  RELATIONSHIP_TYPES.GUARDIAN
] as const;

// Profile status types
export const PROFILE_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive'
} as const;

export type ProfileStatus = typeof PROFILE_STATUS[keyof typeof PROFILE_STATUS];

// Profile status array for validation
export const PROFILE_STATUS_ARRAY = [
  PROFILE_STATUS.ACTIVE,
  PROFILE_STATUS.INACTIVE
] as const;

// Role names for authorization
export const ROLE_NAMES = {
  SUPERADMIN: 'SUPERADMIN',
  ADMIN: 'ADMIN',
  PRIMARYADMIN: 'PRIMARYADMIN',
  ACADEMICADMIN: 'ACADEMICADMIN',
  COORDINATEADMIN: 'COORDINATEADMIN',
  TEACHER: 'TEACHER',
  STUDENT: 'STUDENT',
  PARENT: 'PARENT'
} as const;

export type RoleName = typeof ROLE_NAMES[keyof typeof ROLE_NAMES];

// Role display names for user interface
export const ROLE_DISPLAY_NAMES = {
  SUPERADMIN: 'Super Admin',
  ADMIN: 'Admin',
  PRIMARYADMIN: 'Primary Admin',
  ACADEMICADMIN: 'Academic Admin',
  COORDINATEADMIN: 'Coordinate Admin',
  TEACHER: 'Teacher',
  STUDENT: 'Student',
  PARENT: 'Parent'
} as const;

export type RoleDisplayName = typeof ROLE_DISPLAY_NAMES[keyof typeof ROLE_DISPLAY_NAMES];

// Function to check if role can manage tenants
export const canManageTenants = (roleName: string): boolean => {
  return roleName === ROLE_NAMES.SUPERADMIN;
};
