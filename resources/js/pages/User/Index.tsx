import { ColumnDef } from '@tanstack/react-table';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';

import { DataTable } from '@/components/datatable';
import { DeleteUserDialog } from '@/components/users/delete-user-dialog';
import { UserFormDialog } from '@/components/users/user-form-dialog';
import { Button } from '@/components/ui/button';
import { dashboard } from '@/routes';
import { index as usersIndex } from '@/routes/users';
import type { User } from '@/types';
import type { DataTableFilters, DataTableMeta } from '@/types/datatable';

type UserRow = Pick<User, 'id' | 'name' | 'email' | 'created_at'>;

type UsersIndexProps = {
    users: {
        data: UserRow[];
    } & DataTableMeta;
    filters: DataTableFilters;
};

export default function Index({ users, filters }: UsersIndexProps) {
    const [formOpen, setFormOpen] = useState(false);
    const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
    const [selectedUser, setSelectedUser] = useState<UserRow | undefined>();
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [userToDelete, setUserToDelete] = useState<UserRow | undefined>();

    function openCreate(): void {
        setFormMode('create');
        setSelectedUser(undefined);
        setFormOpen(true);
    }

    function openEdit(user: UserRow): void {
        setFormMode('edit');
        setSelectedUser(user);
        setFormOpen(true);
    }

    function openDelete(user: UserRow): void {
        setUserToDelete(user);
        setDeleteOpen(true);
    }

    const columns = useMemo<ColumnDef<UserRow>[]>(
        () => [
            {
                accessorKey: 'name',
                header: 'Name',
                meta: {
                    sortable: true,
                    sortKey: 'name',
                },
            },
            {
                accessorKey: 'email',
                header: 'Email',
                meta: {
                    sortable: true,
                    sortKey: 'email',
                },
            },
            {
                accessorKey: 'created_at',
                header: 'Created',
                cell: ({ row }) =>
                    new Date(row.original.created_at).toLocaleDateString(),
                meta: {
                    sortable: true,
                    sortKey: 'created_at',
                },
            },
            {
                id: 'actions',
                header: () => <span className="sr-only">Actions</span>,
                cell: ({ row }) => (
                    <div className="flex justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => openEdit(row.original)}
                        >
                            <Pencil className="size-4" />
                            Edit
                        </Button>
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
                        Users
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Server-side search, sort, and pagination.
                    </p>
                </div>
                <Button type="button" onClick={openCreate}>
                    <Plus className="size-4" />
                    New user
                </Button>
            </div>

            <DataTable
                columns={columns}
                data={users.data}
                meta={users}
                filters={filters}
                route={usersIndex}
                only={['users', 'filters']}
                searchPlaceholder="Search by name or email…"
            />

            <UserFormDialog
                open={formOpen}
                onOpenChange={setFormOpen}
                mode={formMode}
                user={selectedUser}
            />

            {userToDelete && (
                <DeleteUserDialog
                    open={deleteOpen}
                    onOpenChange={setDeleteOpen}
                    user={userToDelete}
                />
            )}
        </div>
    );
}

Index.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Users', href: usersIndex() },
    ],
};
