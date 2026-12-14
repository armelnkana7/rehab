import {
    Building2,
    FileText,
    LayoutDashboard,
    ScrollText,
    Settings,
    Shield,
    Stethoscope,
    UserCheck,
    Users,
} from 'lucide-react';
import type * as React from 'react';
import { AppShell, type NavItem } from '@/layouts/AppShell';

interface AdminLayoutProps {
    children: React.ReactNode;
}

const adminNavigation: NavItem[] = [
    {
        label: 'Tableau de bord',
        href: '/admin/dashboard',
        icon: <LayoutDashboard className="h-5 w-5" />,
    },
    {
        label: 'Utilisateurs',
        href: '/admin/users',
        matchPrefix: '/admin/users',
        icon: <Users className="h-5 w-5" />,
    },
    {
        label: 'Rôles & Permissions',
        href: '/admin/roles',
        matchPrefix: '/admin/roles',
        icon: <Shield className="h-5 w-5" />,
    },
    {
        label: 'Cardiologues',
        href: '/admin/cardiologists',
        matchPrefix: '/admin/cardiologists',
        icon: <Stethoscope className="h-5 w-5" />,
    },
    {
        label: 'Patients',
        href: '/admin/patients',
        matchPrefix: '/admin/patients',
        icon: <UserCheck className="h-5 w-5" />,
    },
    {
        label: 'Établissements',
        href: '/admin/establishments',
        matchPrefix: '/admin/establishments',
        icon: <Building2 className="h-5 w-5" />,
    },
    {
        label: 'Documents & Ressources',
        href: '/admin/documents',
        matchPrefix: '/admin/documents',
        icon: <FileText className="h-5 w-5" />,
    },
    {
        label: 'Journaux d’activité',
        href: '/admin/activity-logs',
        matchPrefix: '/admin/activity-logs',
        icon: <ScrollText className="h-5 w-5" />,
    },
    {
        label: 'Paramètres globaux',
        href: '/admin/settings',
        matchPrefix: '/admin/settings',
        icon: <Settings className="h-5 w-5" />,
    },
];

export function AdminLayout({ children }: AdminLayoutProps) {
    return (
        <AppShell spaceLabel="Administration" navigation={adminNavigation}>
            {children}
        </AppShell>
    );
}
