import {
    type ColumnDef,
    createSortedRowModel,
    flexRender,
    type RowData,
    rowSortingFeature,
    type SortingState,
    tableFeatures,
    useTable,
} from '@tanstack/react-table';
import { ArrowUpDown } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { EmptyState } from '@/components/shared/EmptyState';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const responsiveTableFeatures = tableFeatures({
    rowSortingFeature,
    sortedRowModel: createSortedRowModel(),
});

export type ResponsiveColumnDef<TData extends RowData> = ColumnDef<typeof responsiveTableFeatures, TData, unknown>;

interface ResponsiveDataTableProps<TData extends RowData> {
    columns: ResponsiveColumnDef<TData>[];
    data: TData[];
    renderMobileCard: (item: TData, index: number) => ReactNode;
    emptyTitle?: string;
    emptyDescription?: string;
    emptyAction?: ReactNode;
    emptyIcon?: ReactNode;
}

export function ResponsiveDataTable<TData extends RowData>({
    columns,
    data,
    renderMobileCard,
    emptyTitle = 'Aucune donnée disponible',
    emptyDescription = 'Aucun élément ne correspond à vos critères actuels.',
    emptyAction,
    emptyIcon,
}: ResponsiveDataTableProps<TData>) {
    const [sorting, setSorting] = useState<SortingState>([]);

    const table = useTable<typeof responsiveTableFeatures, TData>({
        features: responsiveTableFeatures,
        data,
        columns,
        state: { sorting },
        onSortingChange: setSorting,
    });

    if (data.length === 0) {
        return (
            <EmptyState
                icon={emptyIcon}
                title={emptyTitle}
                description={emptyDescription}
                action={emptyAction}
            />
        );
    }

    return (
        <>
            {/* Vue cartes optimisée mobile (< md) */}
            <div className="space-y-3 md:hidden">
                {data.map((item, index) => (
                    <div key={index}>{renderMobileCard(item, index)}</div>
                ))}
            </div>

            {/* Vue tableau complète desktop & tablette (>= md) */}
            <Card className="hidden overflow-hidden md:block">
                <Table>
                    <TableHeader>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id} className="hover:bg-transparent">
                                {headerGroup.headers.map((header) => {
                                    const canSort = header.column.getCanSort();

                                    return (
                                        <TableHead key={header.id}>
                                            {header.isPlaceholder ? null : canSort ? (
                                                <button
                                                    type="button"
                                                    onClick={header.column.getToggleSortingHandler()}
                                                    className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#64748B] transition hover:text-[#172554]"
                                                >
                                                    {flexRender(header.column.columnDef.header, header.getContext())}
                                                    <ArrowUpDown className="h-3.5 w-3.5 opacity-60" />
                                                </button>
                                            ) : (
                                                flexRender(header.column.columnDef.header, header.getContext())
                                            )}
                                        </TableHead>
                                    );
                                })}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {table.getRowModel().rows.map((row) => (
                            <TableRow key={row.id}>
                                {row.getAllCells().map((cell) => (
                                    <TableCell key={cell.id}>
                                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </Card>
        </>
    );
}
