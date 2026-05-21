import { Form, Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import ImageUploader from '@/components/image-uploader';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { dashboard } from '@/routes';
import { index as postsIndex, update } from '@/routes/posts';

type Post = {
    id: number;
    title: string;
    content: string;
    cover_url: string | null;
};

type EditPostPageProps = {
    post: Post;
};

export default function EditPost({ post }: EditPostPageProps) {
    return (
        <div className="mx-auto w-full max-w-2xl space-y-8">
            <header className="space-y-4">
                <Button variant="ghost" size="sm" className="-ml-2" asChild>
                    <Link href={postsIndex()}>
                        <ArrowLeft className="size-4" />
                        Back to posts
                    </Link>
                </Button>
                <div className="space-y-1">
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Edit post
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Update your cover or content. New covers are optimized
                        to AVIF.
                    </p>
                </div>
            </header>

            <Form
                action={update(post.id)}
                encType="multipart/form-data"
                options={{ preserveScroll: true }}
                className="flex flex-col gap-6"
            >
                {({ processing, errors }) => (
                    <>
                        <div className="space-y-2">
                            <Label>Cover image</Label>
                            <ImageUploader
                                existingUrl={post.cover_url}
                                error={errors.cover}
                            />
                            <InputError message={errors.cover} />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="title">Title</Label>
                            <Input
                                id="title"
                                name="title"
                                defaultValue={post.title}
                            />
                            <InputError message={errors.title} />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="content">Content</Label>
                            <Textarea
                                id="content"
                                name="content"
                                rows={8}
                                defaultValue={post.content}
                            />
                            <InputError message={errors.content} />
                        </div>

                        <div className="flex flex-wrap gap-3">
                            <Button type="submit" disabled={processing}>
                                {processing && <Spinner />}
                                Save changes
                            </Button>
                            <Button type="button" variant="outline" asChild>
                                <Link href={postsIndex()}>Cancel</Link>
                            </Button>
                        </div>
                    </>
                )}
            </Form>
        </div>
    );
}

EditPost.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Posts', href: postsIndex() },
        { title: 'Edit post', href: '#' },
    ],
};
