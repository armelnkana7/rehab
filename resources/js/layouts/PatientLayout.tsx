import { Activity, Bell, CalendarHeart, ClipboardList, HeartPulse, Home, TrendingUp } from 'lucide-react';
import type * as React from 'react';
import { AppShell, type NavItem } from '@/layouts/AppShell';

interface PatientLayoutProps {
    unreadNotificationsCount?: number;
    children: React.ReactNode;
}

const patientNavigation: NavItem[] = [
    { label: 'Tableau de bord', shortLabel: 'Accueil', href: '/patient/dashboard', icon: <Home className="h-5 w-5" /> },
    {
        label: 'Mon programme',
        shortLabel: 'Programme',
        href: '/patient/program',
        matchPrefix: '/patient/program',
        icon: <CalendarHeart className="h-5 w-5" />,
    },
    {
        label: 'Suivi quotidien',
        shortLabel: 'Suivi',
        href: '/patient/daily-tracking',
        matchPrefix: '/patient/daily-tracking',
        icon: <Activity className="h-5 w-5" />,
    },
    {
        label: 'Ma progression',
        shortLabel: 'Progrès',
        href: '/patient/progress',
        matchPrefix: '/patient/progress',
        icon: <TrendingUp className="h-5 w-5" />,
    },
    {
        label: 'Profil médical',
        href: '/patient/medical-profile',
        matchPrefix: '/patient/medical-profile',
        icon: <ClipboardList className="h-5 w-5" />,
    },
    {
        label: 'Notifications',
        href: '/patient/notifications',
        matchPrefix: '/patient/notifications',
        icon: <Bell className="h-5 w-5" />,
    },
];

const patientMobileBottomNav: NavItem[] = [
    patientNavigation[0],
    patientNavigation[1],
    patientNavigation[2],
    patientNavigation[3],
];

export function PatientLayout({ unreadNotificationsCount = 0, children }: PatientLayoutProps) {
    return (
        <AppShell
            spaceLabel="Espace Patient"
            navigation={patientNavigation}
            mobileBottomNav={patientMobileBottomNav}
            notificationsHref="/patient/notifications"
            unreadNotificationsCount={unreadNotificationsCount}
        >
            {children}
        </AppShell>
    );
}
