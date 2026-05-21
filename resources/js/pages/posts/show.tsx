import { Head, Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { edit, index } from '@/routes/posts';

type User = {
    id: number;
    name: string;
    email: string;
};

type Post = {
    id: number;
    title: string;
    content: string;
    user: User;
    cover_url: string | null;
    cover_thumb_url: string | null;
};

type ShowPostPageProps = {
    post: Post;
    can: { update: boolean; delete: boolean };
};

export default function ShowPost({ post, can }: ShowPostPageProps) {
    const initials = post.user?.name
        ? post.user.name
              .split(' ')
              .map((n) => n[0])
              .join('')
              .slice(0, 2)
        : 'U';

    return (
        <>
            <Head title={post.title} />
            <article className="min-h-screen bg-background">
                <div className="mx-auto max-w-2xl px-6 py-8 sm:px-10 sm:py-12">
                    <header className="mb-8 flex items-center justify-between gap-4">
                        <Link
                            href={index()}
                            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                        >
                            <ArrowLeft className="size-4" aria-hidden />
                            All posts
                        </Link>
                        {can.update && (
                            <Button asChild size="sm">
                                <Link href={edit(post.id)}>Edit post</Link>
                            </Button>
                        )}
                    </header>

                    <span className="inline-flex rounded-md bg-primary/10 px-2.5 py-1 text-xs font-semibold tracking-wide text-primary uppercase dark:bg-primary/20">
                        Post
                    </span>

                    {post.cover_url && (
                        <div className="mt-6 overflow-hidden rounded-xl border border-border bg-muted/30 shadow-sm dark:shadow-black/20">
                            <img
                                src={post.cover_url}
                                alt=""
                                className="aspect-video w-full object-cover"
                                fetchPriority="high"
                                decoding="async"
                            />
                        </div>
                    )}

                    <h1 className="mt-8 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                        {post.title}
                    </h1>

                    <div className="mt-8 flex items-center gap-3 border-b border-border pb-8">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-semibold text-muted-foreground ring-1 ring-border">
                            {initials}
                        </div>
                        <div>
                            <p className="text-sm font-medium text-foreground">
                                {post.user?.name || 'Unknown'}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                Author
                            </p>
                        </div>
                    </div>

                    <p className="pt-8 text-base leading-relaxed whitespace-pre-wrap text-muted-foreground">
                        {post.content}
                    </p>
                </div>
            </article>
        </>
    );
}
