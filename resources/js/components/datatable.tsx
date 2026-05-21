'use client';

import { router } from '@inertiajs/react';
import {
    flexRender,
    getCoreRowModel,
    useReactTable,
} from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import type { DataTableFilters, DataTableProps } from '@/types/datatable';

function visit(url: string, only: string[] | undefined): void {
    router.get(url, {}, {
        preserveState: true,
        preserveScroll: true,
        replace: true,
        only: only ?? ['users', 'filters'],
    });
}

function buildQuery(
    filters: DataTableFilters,
    changes: Partial<DataTableFilters>,
): Record<string, string | number> {
    const next = { ...filters, ...changes };
    const query: Record<string, string | number> = {
        per_page: next.per_page ?? 20,
        page: next.page ?? 1,
    };

    if (next.search) {
        query.search = next.search;
    }

    if (next.sort) {
        query.sort = next.sort;
    }

    if (next.direction) {
        query.direction = next.direction;
    }

    return query;
}

export function DataTable<TData, TValue>({
    columns,
    data,
    meta,
    filters,
    route,
    only,
    searchPlaceholder = 'Search…',
    enableSearch = true,
}: DataTableProps<TData, TValue>) {
    const [searchInput, setSearchInput] = useState(filters.search ?? '');
    const debouncedSearch = useDebouncedValue(searchInput, 300);

    const table = useReactTable({
        data,
        columns,
        getCoreRowModel: getCoreRowModel(),
    });

    useEffect(() => {
        setSearchInput(filters.search ?? '');
    }, [filters.search]);

    useEffect(() => {
        const trimmed = debouncedSearch.trim();
        const current = (filters.search ?? '').trim();

        if (trimmed === current) {
            return;
        }

        visit(
            route.url({
                query: buildQuery(filters, {
                    search: trimmed || undefined,
                    page: 1,
                }),
            }),
            only,
        );
    }, [debouncedSearch]);

    function goToSort(sortKey: string): void {
        const isActive = filters.sort === sortKey;
        const direction =
            isActive && filters.direction === 'asc' ? 'desc' : 'asc';

        visit(
            route.url({
                query: buildQuery(filters, {
                    sort: sortKey,
                    direction,
                    page: 1,
                }),
            }),
            only,
        );
    }

    function goPrevious(): void {
        if (!meta.prev_page_url) {
            return;
        }

        visit(meta.prev_page_url, only);
    }

    function goNext(): void {
        if (!meta.next_page_url) {
            return;
        }

        visit(meta.next_page_url, only);
    }

    return (
        <div className="w-full space-y-4">
            {enableSearch && (
                <Input
                    type="search"
                    placeholder={searchPlaceholder}
                    value={searchInput}
                    onChange={(event) => setSearchInput(event.target.value)}
                    className="max-w-sm"
                />
            )}

            <div className="overflow-hidden rounded-md border">
                <Table>
                    <TableHeader>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => {
                                    const sortKey =
                                        header.column.columnDef.meta?.sortKey;
                                    const isSortable =
                                        header.column.columnDef.meta
                                            ?.sortable === true &&
                                        typeof sortKey === 'string';
                                    const isActive = filters.sort === sortKey;

                                    return (
                                        <TableHead key={header.id}>
                                            {header.isPlaceholder ? null : isSortable ? (
                                                <button
                                                    type="button"
                                                    className="flex items-center gap-1 font-medium hover:text-foreground"
                                                    onClick={() => goToSort(sortKey)}
                                                >
                                                    {flexRender(
                                                        header.column.columnDef
                                                            .header,
                                                        header.getContext(),
                                                    )}
                                                    {isActive &&
                                                    filters.direction === 'asc' ? (
                                                        <ArrowUp className="size-4" />
                                                    ) : isActive &&
                                                      filters.direction ===
                                                          'desc' ? (
                                                        <ArrowDown className="size-4" />
                                                    ) : (
                                                        <ArrowUpDown className="size-4 opacity-50" />
                                                    )}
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
                        {table.getRowModel().rows?.length ? (
                            table.getRowModel().rows.map((row) => (
                                <TableRow key={row.id}>
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell key={cell.id}>
                                            {flexRender(
                                                cell.column.columnDef.cell,
                                                cell.getContext(),
                                            )}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell
                                    colSpan={columns.length}
                                    className="h-24 text-center"
                                >
                                    No results.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            <div className="flex items-center justify-between gap-4">
                <div className="text-sm text-muted-foreground">
                    {meta.current_page != null && `Page ${meta.current_page}`}
                    {meta.from != null && meta.to != null && (
                        <span
                            className={
                                meta.current_page != null ? 'ml-2' : undefined
                            }
                        >
                            {meta.from}–{meta.to}
                        </span>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={goPrevious}
                        disabled={!meta.prev_page_url}
                    >
                        <ChevronLeft className="size-4" />
                        Previous
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={goNext}
                        disabled={!meta.next_page_url}
                    >
                        Next
                        <ChevronRight className="size-4" />
                    </Button>
                </div>
            </div>
        </div>
    );
}
