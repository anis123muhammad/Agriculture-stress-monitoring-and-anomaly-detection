'use client';

import { useCallback, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  CloudUpload,
  File as FileIcon,
  Loader2,
  RotateCcw,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
const ACCEPTED_TYPES = [
  'image/tiff',
  'image/png',
  'image/jpeg',
  'application/json',
  'text/csv',
];

const ACCEPT_HINT =
  'GeoTIFF or PNG/JPEG imagery, JSON or CSV sensor export · max 10 MB';

interface UploadedFile {
  name: string;
  size: number;
  type: string;
}

function validate(file: File): string | null {
  const typeOk =
    ACCEPTED_TYPES.includes(file.type) ||
    /\.(tiff?|png|jpe?g|json|csv)$/i.test(file.name);
  if (!typeOk) return 'Unsupported file type. ' + ACCEPT_HINT;
  if (file.size > MAX_SIZE_BYTES) return 'File is larger than the 10 MB limit.';
  if (file.size === 0) return 'File is empty.';
  return null;
}

export function FileUpload({
  onFileChange,
}: {
  onFileChange: (f: UploadedFile | null) => void;
}) {
  const [file, setFile] = useState<UploadedFile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const acceptFile = useCallback(
    (candidate: File) => {
      const problem = validate(candidate);
      if (problem) {
        setError(problem);
        setFile(null);
        onFileChange(null);
        return;
      }
      setError(null);
      const next = { name: candidate.name, size: candidate.size, type: candidate.type };
      setFile(next);
      onFileChange(next);
    },
    [onFileChange]
  );

  const reset = () => {
    setFile(null);
    setError(null);
    onFileChange(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="space-y-3">
      <div
        role="button"
        tabIndex={0}
        aria-label="Upload data file"
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          const dropped = e.dataTransfer.files?.[0];
          if (dropped) acceptFile(dropped);
        }}
        className={cn(
          'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-8 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          dragOver ? 'border-primary bg-secondary/60' : 'border-input hover:bg-muted/50',
          (error || file) && 'py-6'
        )}
      >
        <input
          ref={inputRef}
          type="file"
          className="sr-only"
          aria-label="Data file"
          accept=".tif,.tiff,.png,.jpg,.jpeg,.json,.csv,image/tiff,image/png,image/jpeg,application/json,text/csv"
          onChange={(e) => {
            const picked = e.target.files?.[0];
            if (picked) acceptFile(picked);
          }}
        />
        {file ? (
          <>
            <FileIcon className="h-8 w-8 text-primary" aria-hidden />
            <div>
              <p className="text-sm font-medium">{file.name}</p>
              <p className="text-xs text-muted-foreground">
                {(file.size / 1024).toFixed(0)} KB — ready to attach to the analysis request
              </p>
            </div>
          </>
        ) : (
          <>
            <CloudUpload className="h-8 w-8 text-muted-foreground" aria-hidden />
            <div>
              <p className="text-sm font-medium">
                Drop a file here, or <span className="text-primary">browse</span>
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{ACCEPT_HINT}</p>
            </div>
          </>
        )}
      </div>

      {error && (
        <p role="alert" className="flex items-start gap-1.5 text-sm text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          {error}
        </p>
      )}
      {file && !error && (
        <div className="flex items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <CheckCircle2 className="h-4 w-4 text-green-600" aria-hidden />
            File validated
          </p>
          <Button type="button" variant="ghost" size="sm" onClick={reset}>
            <RotateCcw className="mr-1.5 h-3.5 w-3.5" aria-hidden />
            Remove
          </Button>
        </div>
      )}
      <Progress value={file ? 100 : 0} className="h-1" aria-hidden />
    </div>
  );
}
