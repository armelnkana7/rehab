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
import { useTranslation } from '@/lib/i18n';

export function AdminLayout({ children }: { children: React.ReactNode }) {
    const { t } = useTranslation();

    const adminNavigation: NavItem[] = [
        { label: t('nav.dashboard'), href: '/admin/dashboard', icon: <LayoutDashboard className="h-5 w-5" /> },
        { label: t('nav.users'), href: '/admin/users', matchPrefix: '/admin/users', icon: <Users className="h-5 w-5" /> },
        { label: t('nav.roles'), href: '/admin/roles', matchPrefix: '/admin/roles', icon: <Shield className="h-5 w-5" /> },
        { label: t('nav.cardiologists'), href: '/admin/cardiologists', matchPrefix: '/admin/cardiologists', icon: <Stethoscope className="h-5 w-5" /> },
        { label: t('nav.patients'), href: '/admin/patients', matchPrefix: '/admin/patients', icon: <UserCheck className="h-5 w-5" /> },
        { label: t('nav.establishments'), href: '/admin/establishments', matchPrefix: '/admin/establishments', icon: <Building2 className="h-5 w-5" /> },
        { label: t('nav.documents'), href: '/admin/documents', matchPrefix: '/admin/documents', icon: <FileText className="h-5 w-5" /> },
        { label: t('nav.activity_logs'), href: '/admin/activity-logs', matchPrefix: '/admin/activity-logs', icon: <ScrollText className="h-5 w-5" /> },
        { label: t('nav.settings'), href: '/admin/settings', matchPrefix: '/admin/settings', icon: <Settings className="h-5 w-5" /> },
    ];

    return (
        <AppShell spaceLabel={t('space.admin')} navigation={adminNavigation}>
            {children}
        </AppShell>
    );
}
