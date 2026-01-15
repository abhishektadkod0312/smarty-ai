'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Send, ImagePlus } from 'lucide-react';
import { detectType } from '@/lib/detect'; // Optional: client-side preview

export default function PasteInput({ onSave }: { onSave?: () => void }) {
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const processFile = (file: File) => {
    if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (event) => {
          if (typeof event.target?.result === 'string') {
            setImagePreview(event.target.result);
          }
        };
        reader.readAsDataURL(file);
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData.items;
    for (const item of items) {
      if (item.type.indexOf('image') !== -1) {
        e.preventDefault();
        const blob = item.getAsFile();
        if (blob) processFile(blob);
        return;
      }
    }
  };

  const handleDrop = (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      
      const files = e.dataTransfer.files;
      if (files.length > 0) {
          processFile(files[0]);
      }
  };

  const handleSave = async () => {
    if (!content.trim() && !imagePreview) return;

    setIsLoading(true);
    try {
      const body = {
        content: imagePreview || content,
        // If image exists, the text content is the title/caption
        title: imagePreview ? content : undefined,
        tags: tags.split(',').map(t => t.trim()).filter(Boolean)
      };

      const res = await fetch('/api/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        setContent('');
        setTags('');
        setImagePreview(null);
        router.refresh();
        if (onSave) onSave();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`w-full max-w-2xl mx-auto mb-8 bg-white dark:bg-zinc-800 rounded-xl shadow-sm border dark:border-zinc-700 overflow-hidden transition-colors ${isDragOver ? 'border-blue-500 ring-2 ring-blue-500/20' : ''}`}>
      <div 
        className="relative"
        onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
      >
        {imagePreview && (
          <div className="p-4 border-b dark:border-zinc-700 bg-gray-50 dark:bg-zinc-900/30 relative">
             {/* eslint-disable-next-line @next/next/no-img-element */}
             <img src={imagePreview} alt="Preview" className="max-h-60 rounded mx-auto shadow-sm" />
             <button 
               onClick={() => setImagePreview(null)}
               className="absolute top-2 right-2 bg-black/50 text-white rounded-full p-1 hover:bg-black/70"
             >
               <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
             </button>
          </div>
        )}
        <textarea
          className="w-full p-4 pr-12 text-lg border-0 focus:ring-0 min-h-[120px] resize-y bg-transparent"
          placeholder={imagePreview ? "Add a caption (optional)..." : "Paste anything here... (URL, Code, Text, Image)"}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onPaste={handlePaste}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
              handleSave();
            }
          }}
        />
        <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="image/*"
            onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) processFile(file);
            }}
        />
        <div className="absolute bottom-4 right-4 flex items-center space-x-2 z-10">
            <button
                onClick={() => fileInputRef.current?.click()}
                className="p-2 text-gray-500 hover:text-blue-600 bg-gray-100 dark:bg-zinc-700/50 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-full transition-colors"
                title="Upload Image"
            >
                <ImagePlus className="w-5 h-5" />
            </button>
            <button
                onClick={handleSave}
                disabled={isLoading || (!content.trim() && !imagePreview)}
                className="p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
            </button>
        </div>
      </div>
      <div className="border-t dark:border-zinc-700 px-4 py-2 bg-gray-50 dark:bg-zinc-900/50">
        <input 
          type="text" 
          placeholder="Add tags (comma separated)..." 
          className="w-full bg-transparent text-sm outline-none text-gray-600 dark:text-gray-400 placeholder:text-gray-400"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSave();
            }
          }}
        />
      </div>
    </div>
  );
}
