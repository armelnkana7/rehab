import { AlertTriangle, Bell, ClipboardCheck, LayoutDashboard, Users } from 'lucide-react';
import type * as React from 'react';
import { AppShell, type NavItem } from '@/layouts/AppShell';

interface CardiologistLayoutProps {
    openAlertsCount?: number;
    unreadNotificationsCount?: number;
    children: React.ReactNode;
}

export function CardiologistLayout({
    openAlertsCount = 0,
    unreadNotificationsCount = 0,
    children,
}: CardiologistLayoutProps) {
    const navigation: NavItem[] = [
        {
            label: 'Tableau de bord',
            href: '/cardiologist/dashboard',
            icon: <LayoutDashboard className="h-5 w-5" />,
        },
        {
            label: 'Mes patients',
            href: '/cardiologist/patients',
            matchPrefix: '/cardiologist/patients',
            icon: <Users className="h-5 w-5" />,
        },
        {
            label: 'Programmes',
            href: '/cardiologist/programs',
            matchPrefix: '/cardiologist/programs',
            icon: <ClipboardCheck className="h-5 w-5" />,
        },
        {
            label: 'Alertes cliniques',
            href: '/cardiologist/alerts',
            matchPrefix: '/cardiologist/alerts',
            icon: <AlertTriangle className="h-5 w-5" />,
            badge: openAlertsCount > 0 ? openAlertsCount : undefined,
        },
        {
            label: 'Notifications',
            href: '/cardiologist/notifications',
            matchPrefix: '/cardiologist/notifications',
            icon: <Bell className="h-5 w-5" />,
        },
    ];

    return (
        <AppShell
            spaceLabel="Espace Cardiologue"
            navigation={navigation}
            notificationsHref="/cardiologist/notifications"
            unreadNotificationsCount={unreadNotificationsCount}
        >
            {children}
        </AppShell>
    );
}
