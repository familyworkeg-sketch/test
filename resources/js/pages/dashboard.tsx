import { Head, Link } from '@inertiajs/react';
import { FileText, Users } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
    Card,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { dashboard } from '@/routes';
import { index as postsIndex } from '@/routes/posts';
import { index as usersIndex } from '@/routes/users';

export default function Dashboard() {
    return (
        <>
            <Head title="Dashboard" />
            <div className="flex flex-1 flex-col gap-6">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Dashboard
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Quick access to manage users and posts.
                    </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Users className="size-5" />
                                Users
                            </CardTitle>
                            <CardDescription>
                                Search, sort, and manage user accounts.
                            </CardDescription>
                        </CardHeader>
                        <div className="px-6 pb-6">
                            <Button asChild>
                                <Link href={usersIndex()}>Open users</Link>
                            </Button>
                        </div>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <FileText className="size-5" />
                                Posts
                            </CardTitle>
                            <CardDescription>
                                Create, edit, and delete posts from one table.
                            </CardDescription>
                        </CardHeader>
                        <div className="px-6 pb-6">
                            <Button asChild>
                                <Link href={postsIndex()}>Open posts</Link>
                            </Button>
                        </div>
                    </Card>
                </div>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
