import { Head } from '@inertiajs/react';
import type { User } from '@/types';

type WelcomeProps = {
    users: User[];
};

export default function Welcome({ users }: WelcomeProps) {
    return (
        <>
            <Head title="Welcome" />
            <div>
                {users.map((user) => (
                    <div>
                        <div key={user.id}>
                            {user.name} - {user.email}
                        </div>
                    </div>
                ))}
            </div>
        </>
    );
}
