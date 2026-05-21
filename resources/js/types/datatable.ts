import type { ColumnDef } from '@tanstack/react-table';

export type DataTableMeta = {
    current_page?: number;
    per_page: number;
    from?: number | null;
    to?: number | null;
    prev_page_url: string | null;
    next_page_url: string | null;
};

export type DataTableFilters = {
    search?: string;
    sort?: string;
    direction?: 'asc' | 'desc';
    per_page?: number;
    page?: number;
};

export type DataTableRoute = {
    url: (options?: {
        query?: Record<string, string | number | undefined | null>;
    }) => string;
};

export type DataTableProps<TData, TValue> = {
    columns: ColumnDef<TData, TValue>[];
    data: TData[];
    meta: DataTableMeta;
    filters: DataTableFilters;
    route: DataTableRoute;
    only?: string[];
    searchPlaceholder?: string;
    enableSearch?: boolean;
};
