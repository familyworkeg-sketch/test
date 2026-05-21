import { Form, Link, useHttp } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { useRef } from 'react';
import GetFakePostData from '@/actions/App/Http/Controllers/GetFakePostData';
import ImageUploader, {
    type ImageUploaderHandle,
} from '@/components/image-uploader';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { dashboard } from '@/routes';
import { index as postsIndex, store } from '@/routes/posts';

type FakePostImage = {
    data: string;
    mime: string;
    filename: string;
};

type FakePostData = {
    title: string;
    content: string;
    image?: FakePostImage;
};

function fileFromFakeImage(image: FakePostImage): File {
    const bytes = Uint8Array.from(atob(image.data), (char) => char.charCodeAt(0));

    return new File([bytes], image.filename, { type: image.mime });
}

export default function CreatePost() {
    const { processing: fakeDataProcessing, submit } = useHttp();
    const coverUploaderRef = useRef<ImageUploaderHandle>(null);

    const getFakeData = async () => {
        await submit(GetFakePostData(), {
            onSuccess: (response) => {
                const data = response as FakePostData;

                document.querySelector<HTMLInputElement>(
                    'input[name=title]',
                )!.value = data.title ?? '';
                document.querySelector<HTMLTextAreaElement>(
                    'textarea[name=content]',
                )!.value = data.content ?? '';

                if (data.image) {
                    coverUploaderRef.current?.loadFile(
                        fileFromFakeImage(data.image),
                    );
                }
            },
        });
    };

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
                        New post
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Add a cover image and content. Covers are saved as AVIF
                        for fast page loads.
                    </p>
                </div>
            </header>

            <Form
                action={store()}
                encType="multipart/form-data"
                options={{ preserveScroll: true }}
                className="flex flex-col gap-6"
            >
                {({ processing, errors }) => (
                    <>
                        <div className="space-y-2">
                            <Label>Cover image</Label>
                            <ImageUploader
                                ref={coverUploaderRef}
                                error={errors.cover}
                            />
                            <InputError message={errors.cover} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="title">Title</Label>
                            <Input id="title" name="title" />
                            <InputError message={errors.title} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="content">Content</Label>
                            <Textarea id="content" name="content" rows={8} />
                            <InputError message={errors.content} />
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <Button type="submit" disabled={processing}>
                                {processing && <Spinner />}
                                Publish post
                            </Button>
                            <Button
                                onClick={getFakeData}
                                type="button"
                                variant="outline"
                            >
                                {fakeDataProcessing && <Spinner />}
                                Fill sample data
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

CreatePost.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Posts', href: postsIndex() },
        { title: 'New post', href: '#' },
    ],
};
