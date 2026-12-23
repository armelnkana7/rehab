import {
    type ColumnDef,
    createSortedRowModel,
    flexRender,
    type RowData,
    rowSortingFeature,
    type SortingState,
    tableFeatures,
    useTable,
} from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import { ArrowUpDown } from "lucide-react";
import { type ReactNode, useRef, useState } from "react";
import { EmptyState } from "@/components/shared/EmptyState";
import { Card } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

const responsiveTableFeatures = tableFeatures({
    rowSortingFeature,
    sortedRowModel: createSortedRowModel(),
});

export type ResponsiveColumnDef<TData extends RowData> = ColumnDef<
    typeof responsiveTableFeatures,
    TData,
    unknown
>;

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
    emptyTitle = "Aucune donnée disponible",
    emptyDescription = "Aucun élément ne correspond à vos critères actuels.",
    emptyAction,
    emptyIcon,
}: ResponsiveDataTableProps<TData>) {
    const [sorting, setSorting] = useState<SortingState>([]);
    const mobileListRef = useRef<HTMLDivElement>(null);
    const shouldVirtualize = data.length > 30;
    const virtualizer = useVirtualizer({
        count: shouldVirtualize ? data.length : 0,
        getScrollElement: () => mobileListRef.current,
        estimateSize: () => 180,
        overscan: 5,
    });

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
            <div
                ref={mobileListRef}
                className={cn(
                    "space-y-3 md:hidden",
                    shouldVirtualize &&
                        "max-h-[70vh] overflow-y-auto overscroll-contain",
                )}
            >
                {shouldVirtualize ? (
                    <div
                        className="relative w-full"
                        style={{ height: virtualizer.getTotalSize() }}
                    >
                        {virtualizer.getVirtualItems().map((virtualItem) => (
                            <div
                                key={virtualItem.key}
                                ref={virtualizer.measureElement}
                                data-index={virtualItem.index}
                                className="absolute left-0 top-0 w-full pb-3"
                                style={{
                                    transform: `translateY(${virtualItem.start}px)`,
                                }}
                            >
                                {renderMobileCard(
                                    data[virtualItem.index]!,
                                    virtualItem.index,
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    data.map((item, index) => (
                        <div key={index}>{renderMobileCard(item, index)}</div>
                    ))
                )}
            </div>

            {/* Vue tableau complète desktop & tablette (>= md) */}
            <Card className="hidden overflow-hidden md:block">
                <Table>
                    <TableHeader>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow
                                key={headerGroup.id}
                                className="hover:bg-transparent"
                            >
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
                                                    {flexRender(
                                                        header.column.columnDef
                                                            .header,
                                                        header.getContext(),
                                                    )}
                                                    <ArrowUpDown className="h-3.5 w-3.5 opacity-60" />
                                                </button>
                                            ) : (
                                                flexRender(
                                                    header.column.columnDef
                                                        .header,
                                                    header.getContext(),
                                                )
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
                                        {flexRender(
                                            cell.column.columnDef.cell,
                                            cell.getContext(),
                                        )}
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
