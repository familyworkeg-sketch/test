import { Form } from '@inertiajs/react';

import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { store, update } from '@/routes/users';

type UserFormValues = {
    id: number;
    name: string;
    email: string;
};

type UserFormDialogProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    mode: 'create' | 'edit';
    user?: UserFormValues;
};

export function UserFormDialog({
    open,
    onOpenChange,
    mode,
    user,
}: UserFormDialogProps) {
    const isEdit = mode === 'edit' && user != null;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>
                        {isEdit ? 'Edit user' : 'Create user'}
                    </DialogTitle>
                    <DialogDescription>
                        {isEdit
                            ? 'Update name, email, or leave password blank to keep it unchanged.'
                            : 'Add a new user to the system.'}
                    </DialogDescription>
                </DialogHeader>

                <Form
                    {...(isEdit ? update.form(user.id) : store.form())}
                    options={{ preserveScroll: true }}
                    onSuccess={() => onOpenChange(false)}
                    className="space-y-4"
                >
                    {({ processing, errors }) => (
                        <>
                            <div className="space-y-2">
                                <Label htmlFor="user-name">Name</Label>
                                <Input
                                    id="user-name"
                                    name="name"
                                    defaultValue={user?.name}
                                    required
                                    autoComplete="name"
                                />
                                <InputError message={errors.name} />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="user-email">Email</Label>
                                <Input
                                    id="user-email"
                                    name="email"
                                    type="email"
                                    defaultValue={user?.email}
                                    required
                                    autoComplete="email"
                                />
                                <InputError message={errors.email} />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="user-password">
                                    Password
                                    {isEdit && (
                                        <span className="font-normal text-muted-foreground">
                                            {' '}
                                            (optional)
                                        </span>
                                    )}
                                </Label>
                                <Input
                                    id="user-password"
                                    name="password"
                                    type="password"
                                    required={!isEdit}
                                    autoComplete="new-password"
                                />
                                <InputError message={errors.password} />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="user-password-confirmation">
                                    Confirm password
                                </Label>
                                <Input
                                    id="user-password-confirmation"
                                    name="password_confirmation"
                                    type="password"
                                    required={!isEdit}
                                    autoComplete="new-password"
                                />
                            </div>

                            <DialogFooter>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => onOpenChange(false)}
                                >
                                    Cancel
                                </Button>
                                <Button type="submit" disabled={processing}>
                                    {processing && <Spinner />}
                                    {isEdit ? 'Save changes' : 'Create user'}
                                </Button>
                            </DialogFooter>
                        </>
                    )}
                </Form>
            </DialogContent>
        </Dialog>
    );
}
