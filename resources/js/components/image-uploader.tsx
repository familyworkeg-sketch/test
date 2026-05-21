import {
    Check,
    Crop,
    ImageIcon,
    RotateCw,
    Upload,
    X,
    ZoomIn,
    ZoomOut,
} from 'lucide-react';
import {
    forwardRef,
    useCallback,
    useEffect,
    useId,
    useImperativeHandle,
    useRef,
    useState,
} from 'react';
import { Cropper } from 'react-advanced-cropper';
import type { CropperRef } from 'react-advanced-cropper';
import 'react-advanced-cropper/dist/style.css';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_FILE_SIZE_MB = 10;
const DEFAULT_ASPECT_RATIO = 16 / 9;

const ASPECT_RATIO_PRESETS = [
    { id: 'hero', label: '16:9', value: 16 / 9 },
    { id: 'square', label: '1:1', value: 1 },
    { id: 'portrait', label: '4:5', value: 4 / 5 },
] as const;

export type ImageUploaderHandle = {
    /** Opens the cropper for the file (preferred for sample / imported images). */
    loadFile: (file: File) => void;
};

export type ImageUploaderProps = {
    name?: string;
    existingUrl?: string | null;
    error?: string;
    removeFieldName?: string;
};

const ImageUploader = forwardRef<ImageUploaderHandle, ImageUploaderProps>(
    function ImageUploader(
        {
            name = 'cover',
            existingUrl = null,
            error: externalError,
            removeFieldName = 'remove_cover',
        },
        ref,
    ) {
    const inputId = useId();
    const cropperRef = useRef<CropperRef>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const removeInputRef = useRef<HTMLInputElement>(null);
    const originalFileRef = useRef<File | null>(null);

    const [stage, setStage] = useState<'empty' | 'editing' | 'ready'>(
        existingUrl ? 'ready' : 'empty',
    );
    const [sourceUrl, setSourceUrl] = useState<string | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(existingUrl);
    const [fileName, setFileName] = useState<string | null>(null);
    const [localError, setLocalError] = useState<string | null>(null);
    const [isDragOver, setIsDragOver] = useState(false);
    const [aspectRatio, setAspectRatio] = useState(DEFAULT_ASPECT_RATIO);
    const [isConfirming, setIsConfirming] = useState(false);
    const [markedForRemoval, setMarkedForRemoval] = useState(false);
    const [canRecrop, setCanRecrop] = useState(false);

    const error = externalError ?? localError;

    const revokeBlobUrl = useCallback((url: string | null) => {
        if (url?.startsWith('blob:')) {
            URL.revokeObjectURL(url);
        }
    }, []);

    useEffect(() => {
        return () => {
            revokeBlobUrl(sourceUrl);
            revokeBlobUrl(previewUrl);
        };
    }, [previewUrl, revokeBlobUrl, sourceUrl]);

    const syncFileInput = (file: File | null) => {
        const input = fileInputRef.current;

        if (!input) {
            return;
        }

        const dataTransfer = new DataTransfer();

        if (file) {
            dataTransfer.items.add(file);
        }

        input.files = dataTransfer.files;
    };

    const syncRemoveFlag = (remove: boolean) => {
        const input = removeInputRef.current;

        if (input) {
            input.value = remove ? '1' : '0';
        }
    };

    const validateFile = useCallback((file: File): boolean => {
        if (!ACCEPTED_TYPES.includes(file.type)) {
            setLocalError('Use a JPEG, PNG, WebP, or GIF image.');

            return false;
        }

        if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
            setLocalError(`Image must be smaller than ${MAX_FILE_SIZE_MB} MB.`);

            return false;
        }

        return true;
    }, []);

    const loadFile = useCallback(
        (file: File) => {
            setLocalError(null);
            setMarkedForRemoval(false);
            syncRemoveFlag(false);

            if (!validateFile(file)) {
                return;
            }

            originalFileRef.current = file;
            setCanRecrop(true);

            revokeBlobUrl(sourceUrl);
            revokeBlobUrl(previewUrl);
            setPreviewUrl(null);
            syncFileInput(null);

            setSourceUrl(URL.createObjectURL(file));
            setFileName(file.name);
            setStage('editing');
        },
        [previewUrl, revokeBlobUrl, sourceUrl, validateFile],
    );

    const startRecrop = useCallback(() => {
        const file = originalFileRef.current;

        if (!file) {
            return;
        }

        loadFile(file);
    }, [loadFile]);

    useImperativeHandle(ref, () => ({ loadFile }), [loadFile]);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];

        if (file) {
            loadFile(file);
        }

        event.target.value = '';
    };

    const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        setIsDragOver(false);

        const file = event.dataTransfer.files?.[0];

        if (file) {
            loadFile(file);
        }
    };

    const cancelEditing = () => {
        revokeBlobUrl(sourceUrl);
        setSourceUrl(null);
        setFileName(null);
        setStage(previewUrl && !markedForRemoval ? 'ready' : 'empty');
    };

    const confirmCrop = async () => {
        const cropper = cropperRef.current;

        if (!cropper) {
            return;
        }

        setIsConfirming(true);

        const canvas = cropper.getCanvas();

        if (!canvas) {
            setLocalError('Could not process the crop. Try again.');
            setIsConfirming(false);

            return;
        }

        const blob = await new Promise<Blob | null>((resolve) => {
            canvas.toBlob((result) => resolve(result), 'image/jpeg', 0.92);
        });

        if (!blob) {
            setLocalError('Could not export the image. Try again.');
            setIsConfirming(false);

            return;
        }

        const file = new File(
            [blob],
            `${fileName?.replace(/\.[^.]+$/, '') ?? 'post-cover'}.jpg`,
            { type: 'image/jpeg' },
        );

        revokeBlobUrl(sourceUrl);
        revokeBlobUrl(previewUrl);

        setSourceUrl(null);
        setPreviewUrl(URL.createObjectURL(blob));
        setStage('ready');
        syncFileInput(file);
        syncRemoveFlag(false);
        setMarkedForRemoval(false);
        setIsConfirming(false);
    };

    const removeCover = () => {
        revokeBlobUrl(sourceUrl);
        revokeBlobUrl(previewUrl);
        setSourceUrl(null);
        setPreviewUrl(null);
        setFileName(null);
        originalFileRef.current = null;
        setCanRecrop(false);
        setStage('empty');
        syncFileInput(null);
        syncRemoveFlag(Boolean(existingUrl));
        setMarkedForRemoval(Boolean(existingUrl));
    };

    return (
        <div className="space-y-3 overflow-hidden">
            {stage === 'empty' && (
                <DropZone
                    inputId={inputId}
                    isDragOver={isDragOver}
                    onBrowse={() => fileInputRef.current?.click()}
                    onDragEnter={() => setIsDragOver(true)}
                    onDragLeave={() => setIsDragOver(false)}
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={handleDrop}
                />
            )}

            {stage === 'editing' && sourceUrl && (
                <CropStage
                    aspectRatio={aspectRatio}
                    cropperRef={cropperRef}
                    fileName={fileName}
                    isConfirming={isConfirming}
                    onAspectRatioChange={setAspectRatio}
                    onCancel={cancelEditing}
                    onConfirm={confirmCrop}
                    sourceUrl={sourceUrl}
                />
            )}

            {stage === 'ready' && previewUrl && !markedForRemoval && (
                <ReadyStage
                    canRecrop={canRecrop}
                    onRecrop={startRecrop}
                    onRemove={removeCover}
                    onReplace={() => fileInputRef.current?.click()}
                    previewUrl={previewUrl}
                />
            )}

            {markedForRemoval && (
                <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-800 dark:text-amber-200">
                    Cover will be removed when you save.
                </p>
            )}

            <input
                ref={fileInputRef}
                id={inputId}
                name={name}
                type="file"
                accept={ACCEPTED_TYPES.join(',')}
                className="sr-only"
                onChange={handleFileChange}
            />

            {existingUrl && (
                <input
                    ref={removeInputRef}
                    type="hidden"
                    name={removeFieldName}
                    defaultValue="0"
                />
            )}

            {error && (
                <p
                    role="alert"
                    className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
                >
                    {error}
                </p>
            )}
        </div>
    );
    },
);

export default ImageUploader;

type DropZoneProps = {
    inputId: string;
    isDragOver: boolean;
    onBrowse: () => void;
    onDragEnter: () => void;
    onDragLeave: () => void;
    onDragOver: (event: React.DragEvent<HTMLDivElement>) => void;
    onDrop: (event: React.DragEvent<HTMLDivElement>) => void;
};

function DropZone({
    inputId,
    isDragOver,
    onBrowse,
    onDragEnter,
    onDragLeave,
    onDragOver,
    onDrop,
}: DropZoneProps) {
    return (
        <div
            role="button"
            tabIndex={0}
            onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onBrowse();
                }
            }}
            onClick={onBrowse}
            onDragEnter={onDragEnter}
            onDragLeave={onDragLeave}
            onDragOver={onDragOver}
            onDrop={onDrop}
            className={cn(
                'group flex min-h-44 cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-8 text-center transition-all duration-300',
                isDragOver
                    ? 'border-primary bg-primary/5'
                    : 'border-muted-foreground/25 bg-muted/20 hover:border-primary/50 hover:bg-muted/40',
            )}
        >
            <div
                className={cn(
                    'flex size-12 items-center justify-center rounded-xl transition-colors',
                    isDragOver
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-background text-muted-foreground shadow-sm group-hover:text-primary',
                )}
            >
                <Upload className="size-6" aria-hidden />
            </div>
            <div className="space-y-0.5">
                <p className="text-sm font-medium">
                    Add a post cover — drop or{' '}
                    <label
                        htmlFor={inputId}
                        className="text-primary underline-offset-4 hover:underline"
                        onClick={(event) => event.stopPropagation()}
                    >
                        browse
                    </label>
                </p>
                <p className="text-muted-foreground text-xs">
                    Optimized to AVIF on save · up to {MAX_FILE_SIZE_MB} MB
                </p>
            </div>
        </div>
    );
}

type CropStageProps = {
    sourceUrl: string;
    fileName: string | null;
    aspectRatio: number;
    cropperRef: React.RefObject<CropperRef | null>;
    isConfirming: boolean;
    onAspectRatioChange: (value: number) => void;
    onCancel: () => void;
    onConfirm: () => void;
};

function topAlignedDefaultSize(
    aspectRatio: number,
): (state: { imageSize: { width: number; height: number } }) => {
    width: number;
    height: number;
} {
    return ({ imageSize }) => {
        const width = imageSize.width;
        const height = Math.min(width / aspectRatio, imageSize.height);

        return { width, height };
    };
}

function topAlignedDefaultPosition(
    aspectRatio: number,
): (state: { imageSize: { width: number; height: number } }) => {
    left: number;
    top: number;
} {
    return ({ imageSize }) => {
        const width = imageSize.width;

        return {
            left: (imageSize.width - width) / 2,
            top: 0,
        };
    };
}

function CropStage({
    sourceUrl,
    fileName,
    aspectRatio,
    cropperRef,
    isConfirming,
    onAspectRatioChange,
    onCancel,
    onConfirm,
}: CropStageProps) {
    return (
        <div className="space-y-3 overflow-hidden">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap gap-1.5">
                    {ASPECT_RATIO_PRESETS.map((preset) => (
                        <Button
                            key={preset.id}
                            type="button"
                            size="sm"
                            variant={
                                aspectRatio === preset.value
                                    ? 'default'
                                    : 'outline'
                            }
                            className="min-w-12"
                            onClick={() => onAspectRatioChange(preset.value)}
                        >
                            {preset.label}
                        </Button>
                    ))}
                </div>
                <CropToolbar cropperRef={cropperRef} />
            </div>

            <div className="image-uploader-cropper-shell overflow-hidden rounded-xl border bg-muted/30">
                <Cropper
                    key={sourceUrl}
                    ref={cropperRef}
                    src={sourceUrl}
                    className="image-uploader-cropper"
                    defaultSize={topAlignedDefaultSize(aspectRatio)}
                    defaultPosition={topAlignedDefaultPosition(aspectRatio)}
                    stencilProps={{
                        aspectRatio,
                        movable: true,
                        resizable: true,
                        grid: true,
                    }}
                    backgroundClassName="!bg-muted/50"
                />
            </div>

            <p className="text-muted-foreground text-xs">
                Drag the frame or image to adjust. Default crop starts at the top.
            </p>

            {fileName && (
                <p className="text-muted-foreground flex items-center gap-2 text-xs">
                    <ImageIcon className="size-3.5 shrink-0" aria-hidden />
                    <span className="truncate">{fileName}</span>
                </p>
            )}

            <div className="flex flex-wrap justify-end gap-2">
                <Button type="button" variant="outline" size="sm" onClick={onCancel}>
                    Cancel
                </Button>
                <Button
                    type="button"
                    size="sm"
                    disabled={isConfirming}
                    onClick={onConfirm}
                >
                    <Check className="size-4" />
                    {isConfirming ? 'Saving…' : 'Use cover'}
                </Button>
            </div>
        </div>
    );
}

function CropToolbar({
    cropperRef,
}: {
    cropperRef: React.RefObject<CropperRef | null>;
}) {
    return (
        <div className="flex items-center gap-1">
            <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-8"
                onClick={() =>
                    cropperRef.current?.zoomImage(0.85, { transitions: true })
                }
                aria-label="Zoom out"
            >
                <ZoomOut className="size-4" />
            </Button>
            <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-8"
                onClick={() =>
                    cropperRef.current?.zoomImage(1.15, { transitions: true })
                }
                aria-label="Zoom in"
            >
                <ZoomIn className="size-4" />
            </Button>
            <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-8"
                onClick={() =>
                    cropperRef.current?.rotateImage(90, { transitions: true })
                }
                aria-label="Rotate 90 degrees"
            >
                <RotateCw className="size-4" />
            </Button>
        </div>
    );
}

type ReadyStageProps = {
    previewUrl: string;
    canRecrop: boolean;
    onRecrop: () => void;
    onReplace: () => void;
    onRemove: () => void;
};

function ReadyStage({
    previewUrl,
    canRecrop,
    onRecrop,
    onReplace,
    onRemove,
}: ReadyStageProps) {
    return (
        <div className="space-y-2 overflow-hidden">
            <div className="relative overflow-hidden rounded-xl border bg-muted/20">
                <img
                    src={previewUrl}
                    alt="Post cover preview"
                    className="aspect-video w-full object-cover object-top"
                />
                <div className="absolute right-2 bottom-2 flex flex-wrap justify-end gap-2">
                    {canRecrop && (
                        <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            onClick={onRecrop}
                        >
                            <Crop className="size-4" />
                            Recrop
                        </Button>
                    )}
                    <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={onReplace}
                    >
                        Replace
                    </Button>
                    <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={onRemove}
                    >
                        <X className="size-4" />
                        Remove
                    </Button>
                </div>
            </div>
            <p className="text-muted-foreground text-xs">
                Will be converted to AVIF when you publish for fast loading.
            </p>
        </div>
    );
}
