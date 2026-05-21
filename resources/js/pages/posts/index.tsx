import { Link } from '@inertiajs/react';
import { ColumnDef } from '@tanstack/react-table';
import { ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';

import { DataTable } from '@/components/datatable';
import { DeletePostDialog } from '@/components/posts/delete-post-dialog';
import { Button } from '@/components/ui/button';
import { dashboard } from '@/routes';
import { create, edit, index as postsIndex, show } from '@/routes/posts';
import type { DataTableFilters, DataTableMeta } from '@/types/datatable';

type PostRow = {
    id: number;
    title: string;
    content: string;
    created_at: string;
    user: { id: number; name: string } | null;
    cover_thumb_url: string | null;
    can: {
        update: boolean;
        delete: boolean;
    };
};

type PostsIndexProps = {
    posts: {
        data: PostRow[];
    } & DataTableMeta;
    filters: DataTableFilters;
    can: {
        create: boolean;
    };
};

export default function Index({ posts, filters, can }: PostsIndexProps) {
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [postToDelete, setPostToDelete] = useState<PostRow | undefined>();

    function openDelete(post: PostRow): void {
        setPostToDelete(post);
        setDeleteOpen(true);
    }

    const columns = useMemo<ColumnDef<PostRow>[]>(
        () => [
            {
                accessorKey: 'title',
                header: 'Title',
                meta: { sortable: true, sortKey: 'title' },
                cell: ({ row }) => (
                    <div className="max-w-xs space-y-1">
                        <div className="font-medium">{row.original.title}</div>
                        <p className="line-clamp-2 text-xs text-muted-foreground">
                            {row.original.content}
                        </p>
                    </div>
                ),
            },
            {
                id: 'author',
                header: 'Author',
                cell: ({ row }) => row.original.user?.name ?? '—',
            },
            {
                accessorKey: 'created_at',
                header: 'Created',
                meta: { sortable: true, sortKey: 'created_at' },
                cell: ({ row }) =>
                    new Date(row.original.created_at).toLocaleDateString(),
            },
            {
                id: 'actions',
                header: () => <span className="sr-only">Actions</span>,
                cell: ({ row }) => (
                    <div className="flex justify-end gap-2">
                        <Button variant="outline" size="sm" asChild>
                            <Link href={show(row.original.id)}>
                                <ExternalLink className="size-4" />
                                View
                            </Link>
                        </Button>
                        {row.original.can.update && (
                            <Button variant="outline" size="sm" asChild>
                                <Link href={edit(row.original.id)}>
                                    <Pencil className="size-4" />
                                    Edit
                                </Link>
                            </Button>
                        )}
                        {row.original.can.delete && (
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="text-destructive hover:text-destructive"
                                onClick={() => openDelete(row.original)}
                            >
                                <Trash2 className="size-4" />
                                Delete
                            </Button>
                        )}
                    </div>
                ),
            },
        ],
        [],
    );

    return (
        <div className="w-full space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Posts
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Manage posts with search, sort, and pagination.
                    </p>
                </div>
                {can.create && (
                    <Button asChild>
                        <Link href={create()}>
                            <Plus className="size-4" />
                            New post
                        </Link>
                    </Button>
                )}
            </div>

            <DataTable
                columns={columns}
                data={posts.data}
                meta={posts}
                filters={filters}
                route={postsIndex}
                only={['posts', 'filters', 'can']}
                searchPlaceholder="Search posts…"
            />

            {postToDelete && (
                <DeletePostDialog
                    open={deleteOpen}
                    onOpenChange={setDeleteOpen}
                    post={postToDelete}
                />
            )}
        </div>
    );
}

Index.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Posts', href: postsIndex() },
    ],
};
