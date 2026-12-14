import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export function DashboardSkeleton() {
    return (
        <div className="space-y-6" aria-busy="true" aria-label="Chargement du tableau de bord">
            <Skeleton className="h-44 w-full rounded-2xl" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                    <Card key={i} className="space-y-3 p-5">
                        <div className="flex items-start justify-between">
                            <Skeleton className="h-3.5 w-24" />
                            <Skeleton className="h-11 w-11 rounded-xl" />
                        </div>
                        <Skeleton className="h-8 w-20" />
                        <Skeleton className="h-3 w-32" />
                    </Card>
                ))}
            </div>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <ChartSkeleton />
                <ChartSkeleton />
            </div>
        </div>
    );
}

export function PatientFileSkeleton() {
    return (
        <div className="space-y-6" aria-busy="true" aria-label="Chargement du dossier patient">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-2">
                    <Skeleton className="h-7 w-56" />
                    <Skeleton className="h-4 w-80" />
                </div>
                <Skeleton className="h-8 w-28 rounded-full" />
            </div>
            <Skeleton className="h-12 w-full rounded-xl" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={i} className="h-28 w-full rounded-2xl" />
                ))}
            </div>
            <Card className="space-y-4 p-6">
                <Skeleton className="h-5 w-48" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-2/3" />
            </Card>
        </div>
    );
}

export function ChartSkeleton() {
    return (
        <Card className="space-y-4 p-6" aria-busy="true" aria-label="Chargement du graphique">
            <div className="space-y-1.5">
                <Skeleton className="h-5 w-44" />
                <Skeleton className="h-3.5 w-64" />
            </div>
            <Skeleton className="h-64 w-full rounded-xl" />
        </Card>
    );
}

export function TableSkeleton({ rows = 6 }: { rows?: number }) {
    return (
        <Card className="overflow-hidden p-4" aria-busy="true" aria-label="Chargement du tableau">
            <div className="mb-3 flex gap-4 border-b border-slate-100 pb-3">
                <Skeleton className="h-4 w-1/4" />
                <Skeleton className="h-4 w-1/4" />
                <Skeleton className="h-4 w-1/5" />
                <Skeleton className="h-4 w-1/6" />
            </div>
            <div className="space-y-3">
                {Array.from({ length: rows }).map((_, i) => (
                    <div key={i} className="flex items-center justify-between gap-4 py-2">
                        <Skeleton className="h-4 w-1/3" />
                        <Skeleton className="h-4 w-1/4" />
                        <Skeleton className="h-6 w-20 rounded-full" />
                        <Skeleton className="h-8 w-20 rounded-lg" />
                    </div>
                ))}
            </div>
        </Card>
    );
}

export function FormSkeleton() {
    return (
        <Card className="space-y-5 p-6" aria-busy="true" aria-label="Chargement du formulaire">
            <Skeleton className="h-6 w-48" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="space-y-2">
                        <Skeleton className="h-3.5 w-28" />
                        <Skeleton className="h-11 w-full rounded-xl" />
                    </div>
                ))}
            </div>
            <Skeleton className="h-11 w-40 rounded-xl" />
        </Card>
    );
}

export function ProfileSkeleton() {
    return (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2" aria-busy="true" aria-label="Chargement du profil">
            <FormSkeleton />
            <FormSkeleton />
        </div>
    );
}
