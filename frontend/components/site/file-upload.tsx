'use client';

import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, CloudUpload, File as FileIcon, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const MAX_SIZE_BYTES = 10 * 1024 * 1024;
const ACCEPT_HINT = 'Wheat image: PNG, JPG/JPEG or TIFF · max 10 MB';

export function FileUpload({ onFileChange, imageOnly = true }: { onFileChange: (file: File | null) => void; imageOnly?: boolean }) {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    if (!file || !file.type.startsWith('image/')) { setPreview(null); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const acceptFile = useCallback((candidate: File) => {
    const extOk = /\.(tiff?|png|jpe?g)$/i.test(candidate.name);
    const typeOk = ['image/tiff', 'image/png', 'image/jpeg'].includes(candidate.type) || extOk;
    if (!typeOk || (imageOnly && !extOk && !candidate.type.startsWith('image/'))) {
      setError(imageOnly ? ACCEPT_HINT : 'Unsupported file type.'); setFile(null); onFileChange(null); return;
    }
    if (candidate.size > MAX_SIZE_BYTES) { setError('File is larger than the 10 MB limit.'); setFile(null); onFileChange(null); return; }
    if (!candidate.size) { setError('File is empty.'); setFile(null); onFileChange(null); return; }
    setError(null); setFile(candidate); onFileChange(candidate);
  }, [imageOnly, onFileChange]);

  const reset = () => { setFile(null); setError(null); onFileChange(null); };
  return <div className="space-y-3">
    <div role="button" tabIndex={0} aria-label="Choose image file" onClick={(e) => (e.currentTarget.querySelector('input') as HTMLInputElement | null)?.click()}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') (e.currentTarget.querySelector('input') as HTMLInputElement | null)?.click(); }}
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }} onDragLeave={() => setDragOver(false)}
      onDrop={(e) => { e.preventDefault(); setDragOver(false); const f = e.dataTransfer.files?.[0]; if (f) acceptFile(f); }}
      className={cn('flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-6 text-center', dragOver ? 'border-primary bg-secondary/60' : 'border-input hover:bg-muted/50')}>
      <input type="file" className="sr-only" onClick={(e) => e.stopPropagation()} accept=".tif,.tiff,.png,.jpg,.jpeg,image/tiff,image/png,image/jpeg" onChange={(e) => { const f = e.target.files?.[0]; if (f) acceptFile(f); }} />
      {file ? <><FileIcon className="h-8 w-8 text-primary"/><p className="text-sm font-medium">{file.name}</p><p className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(0)} KB</p></> : <><CloudUpload className="h-8 w-8 text-muted-foreground"/><p className="text-sm font-medium">Drop an image here, or <span className="text-primary">browse</span></p><p className="text-xs text-muted-foreground">{ACCEPT_HINT}</p></>}
    </div>
    {preview && <div className="overflow-hidden rounded-lg border"><img src={preview} alt="Selected wheat image preview" className="max-h-64 w-full object-contain bg-muted"/></div>}
    {error && <p role="alert" className="flex gap-2 text-sm text-destructive"><AlertCircle className="h-4 w-4 shrink-0"/>{error}</p>}
    {file && <div className="flex items-center justify-between"><p className="flex items-center gap-1.5 text-sm text-muted-foreground"><CheckCircle2 className="h-4 w-4 text-green-600"/>Image selected</p><Button type="button" variant="ghost" size="sm" onClick={reset}><RotateCcw className="mr-1.5 h-3.5 w-3.5"/>Remove</Button></div>}
  </div>;
}
