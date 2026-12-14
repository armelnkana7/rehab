import { Head, router } from '@inertiajs/react';
import { ScrollText, Search } from 'lucide-react';
import { useState } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Pagination } from '@/components/shared/Pagination';
import { type ResponsiveColumnDef, ResponsiveDataTable } from '@/components/shared/ResponsiveDataTable';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { AdminLayout } from '@/layouts/AdminLayout';
import type { PaginatedResponse } from '@/types';

interface ActivityRow {
    id: number;
    log_name: string;
    description: string;
    event: string;
    subject_type: string;
    subject_id: number | null;
    causer_name: string;
    created_at: string;
}

export default function ActivityLogsIndex({
    logs,
    filters,
}: {
    logs: PaginatedResponse<ActivityRow>;
    filters: { search: string; event: string };
}) {
    const [search, setSearch] = useState(filters.search);

    const columns: ResponsiveColumnDef<ActivityRow>[] = [
        {
            accessorKey: 'created_at',
            header: 'Horodatage',
            cell: ({ row }) => <span className="font-mono text-xs text-[#64748B]">{row.original.created_at}</span>,
        },
        {
            accessorKey: 'causer_name',
            header: 'Acteur',
        },
        {
            accessorKey: 'description',
            header: 'Opération',
        },
        {
            accessorKey: 'subject_type',
            header: 'Entité',
            cell: ({ row }) => (
                <Badge variant="outline">
                    {row.original.subject_type}
                    {row.original.subject_id ? ` #${row.original.subject_id}` : ''}
                </Badge>
            ),
        },
        {
            accessorKey: 'event',
            header: 'Événement',
            cell: ({ row }) => <Badge variant="secondary">{row.original.event}</Badge>,
        },
    ];

    return (
        <AdminLayout>
            <Head title="Journaux d’activité" />

            <PageHeader
                title="Journaux d’activité"
                description="Traçabilité complète des opérations sensibles (sans exposition des valeurs médicales brutes)."
                breadcrumbs={[{ label: 'Administration', href: '/admin/dashboard' }, { label: 'Journaux d’activité' }]}
            />

            <Card className="mb-5 p-4">
                <div className="relative max-w-md">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                    <Input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        onKeyDown={(e) =>
                            e.key === 'Enter' &&
                            router.get('/admin/activity-logs', { search }, { preserveState: true, replace: true })
                        }
                        placeholder="Filtrer les journaux..."
                        className="pl-10"
                    />
                </div>
            </Card>

            <ResponsiveDataTable
                columns={columns}
                data={logs.data}
                emptyIcon={<ScrollText className="h-6 w-6" />}
                emptyTitle="Aucun événement enregistré"
                emptyDescription="Les actions d’audit apparaîtront automatiquement ici."
                renderMobileCard={(row) => (
                    <Card className="p-4">
                        <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-medium text-[#172554]">{row.description}</p>
                            <Badge variant="secondary">{row.event}</Badge>
                        </div>
                        <p className="mt-2 text-xs text-[#64748B]">
                            {row.causer_name} • {row.subject_type} • {row.created_at}
                        </p>
                    </Card>
                )}
            />

            <Pagination links={logs.links} from={logs.from} to={logs.to} total={logs.total} />
        </AdminLayout>
    );
}
