import { usePage } from '@inertiajs/react';
import type { SharedPageProps, UserRole } from '@/types';

export function usePermissions() {
    const { auth } = usePage<SharedPageProps>().props;
    const roles = auth.user?.roles ?? [];
    const permissions = auth.user?.permissions ?? [];

    const hasRole = (role: UserRole | UserRole[]): boolean => {
        if (Array.isArray(role)) {
            return role.some((item) => roles.includes(item));
        }

        return roles.includes(role);
    };

    const can = (permission: string): boolean => {
        return roles.includes('super_admin') || permissions.includes(permission);
    };

    return {
        user: auth.user,
        roles,
        permissions,
        hasRole,
        can,
    };
}
