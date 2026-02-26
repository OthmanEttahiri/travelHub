const roles = require('../config/roles.json');

class Permissions {
  constructor() {
    this.roles = roles.roles;
  }

  getPermissionsByRoleName(roleName) {
    const role = this.roles.find((r) => r.name === roleName);
    return role ? role.permissions : [];
  }

  hasPermission(roleName, permission) {
    const permissions = this.getPermissionsByRoleName(roleName);
    return permissions.includes(permission);
  }

  hasAnyPermission(roleName, permissionList) {
    const permissions = this.getPermissionsByRoleName(roleName);
    return permissionList.some(permission => permissions.includes(permission));
  }

  hasAllPermissions(roleName, permissionList) {
    const permissions = this.getPermissionsByRoleName(roleName);
    return permissionList.every(permission => permissions.includes(permission));
  }


  getAllRoles() {
    return this.roles;
  }


  getRoleByName(roleName) {
    return this.roles.find((r) => r.name === roleName) || null;
  }
}

module.exports = Permissions;