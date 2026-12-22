import { AlertTriangle, Bell, ClipboardCheck, ClipboardList, LayoutDashboard, Users } from 'lucide-react';
import type * as React from 'react';
import { AppShell, type NavItem } from '@/layouts/AppShell';
import { useTranslation } from '@/lib/i18n';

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
    const { t } = useTranslation();

    const navigation: NavItem[] = [
        { label: t('nav.dashboard'), href: '/cardiologist/dashboard', icon: <LayoutDashboard className="h-5 w-5" /> },
        { label: t('nav.patients'), href: '/cardiologist/patients', matchPrefix: '/cardiologist/patients', icon: <Users className="h-5 w-5" /> },
        { label: t('nav.screening'), href: '/cardiologist/screening', matchPrefix: '/cardiologist/screening', icon: <ClipboardList className="h-5 w-5" /> },
        { label: t('nav.programs'), href: '/cardiologist/programs', matchPrefix: '/cardiologist/programs', icon: <ClipboardCheck className="h-5 w-5" /> },
        {
            label: t('nav.alerts'),
            href: '/cardiologist/alerts',
            matchPrefix: '/cardiologist/alerts',
            icon: <AlertTriangle className="h-5 w-5" />,
            badge: openAlertsCount > 0 ? openAlertsCount : undefined,
        },
        { label: t('nav.notifications'), href: '/cardiologist/notifications', matchPrefix: '/cardiologist/notifications', icon: <Bell className="h-5 w-5" /> },
    ];

    return (
        <AppShell
            spaceLabel={t('space.cardiologist')}
            navigation={navigation}
            notificationsHref="/cardiologist/notifications"
            unreadNotificationsCount={unreadNotificationsCount}
        >
            {children}
        </AppShell>
    );
}
