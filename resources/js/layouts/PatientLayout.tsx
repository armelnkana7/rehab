import { Activity, Bell, CalendarHeart, ClipboardList, Home, MessageSquare, TrendingUp } from 'lucide-react';
import type * as React from 'react';
import { EmergencySosButton } from '@/components/cardio/EmergencySosButton';
import { TextSizeToggle } from '@/components/cardio/TextSizeToggle';
import { AppShell, type NavItem } from '@/layouts/AppShell';
import { useTranslation } from '@/lib/i18n';

interface PatientLayoutProps {
    unreadNotificationsCount?: number;
    children: React.ReactNode;
}

export function PatientLayout({ unreadNotificationsCount = 0, children }: PatientLayoutProps) {
    const { t } = useTranslation();

    const patientNavigation: NavItem[] = [
        { label: t('nav.dashboard'), shortLabel: t('nav.home'), href: '/patient/dashboard', icon: <Home className="h-5 w-5" /> },
        { label: t('nav.program'), shortLabel: t('nav.program_short'), href: '/patient/program', matchPrefix: '/patient/program', icon: <CalendarHeart className="h-5 w-5" /> },
        { label: t('nav.daily_tracking'), shortLabel: t('nav.daily_short'), href: '/patient/daily-tracking', matchPrefix: '/patient/daily-tracking', icon: <Activity className="h-5 w-5" /> },
        { label: t('nav.progress'), shortLabel: t('nav.progress_short'), href: '/patient/progress', matchPrefix: '/patient/progress', icon: <TrendingUp className="h-5 w-5" /> },
        { label: 'Nutrition & Médicaments', href: '/patient/nutrition-medications', matchPrefix: '/patient/nutrition-medications', icon: <ClipboardList className="h-5 w-5" /> },
        { label: 'Vidéothèque exercices', href: '/patient/exercises-library', matchPrefix: '/patient/exercises-library', icon: <CalendarHeart className="h-5 w-5" /> },
        { label: t('nav.messages'), href: '/patient/messages', matchPrefix: '/patient/messages', icon: <MessageSquare className="h-5 w-5" /> },
        { label: t('nav.medical_profile'), href: '/patient/medical-profile', matchPrefix: '/patient/medical-profile', icon: <ClipboardList className="h-5 w-5" /> },
        { label: t('nav.acceptability'), href: '/patient/acceptability', matchPrefix: '/patient/acceptability', icon: <ClipboardList className="h-5 w-5" /> },
        { label: t('nav.notifications'), href: '/patient/notifications', matchPrefix: '/patient/notifications', icon: <Bell className="h-5 w-5" /> },
    ];

    return (
        <AppShell
            spaceLabel={t('space.patient')}
            navigation={patientNavigation}
            mobileBottomNav={patientNavigation.slice(0, 4)}
            notificationsHref="/patient/notifications"
            unreadNotificationsCount={unreadNotificationsCount}
            headerActions={
                <div className="flex items-center gap-2">
                    <TextSizeToggle className="hidden sm:inline-flex" />
                    <EmergencySosButton />
                </div>
            }
        >
            {children}
        </AppShell>
    );
}
