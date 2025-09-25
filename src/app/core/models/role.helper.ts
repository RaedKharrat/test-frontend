import { Role } from './role.enum';

export class RoleHelper {
  static hasPermission(userRole: Role, requiredRole: Role): boolean {
    const roleHierarchy = {
      [Role.READER]: 1,
      [Role.WRITER]: 2,
      [Role.EDITOR]: 3,
      [Role.ADMIN]: 4
    };

    return roleHierarchy[userRole] >= roleHierarchy[requiredRole];
  }

  static canEditArticle(userRole: Role, articleAuthorId: string, currentUserId: string): boolean {
    // Les admins et éditeurs peuvent éditer tous les articles
    if (userRole === Role.ADMIN || userRole === Role.EDITOR) {
      return true;
    }
    
    // Les writers ne peuvent éditer que leurs propres articles
    if (userRole === Role.WRITER) {
      return articleAuthorId === currentUserId;
    }
    
    return false;
  }

  static canDeleteArticle(userRole: Role): boolean {
    return userRole === Role.ADMIN;
  }

  static canManageUsers(userRole: Role): boolean {
    return userRole === Role.ADMIN;
  }

  static canComment(userRole: Role): boolean {
    return userRole !== Role.READER; // Tous les rôles sauf Reader peuvent commenter
  }

  static getRoleDisplayName(role: Role): string {
    const displayNames = {
      [Role.ADMIN]: 'Admin',
      [Role.EDITOR]: 'Editor',
      [Role.WRITER]: 'Writer',
      [Role.READER]: 'Reader'
    };
    
    return displayNames[role] || role;
  }
}