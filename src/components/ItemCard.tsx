'use client';

import { Item, ContentType } from '@/types';
import { FileText, Link as LinkIcon, Code, Image as ImageIcon, Trash2, ExternalLink } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useState } from 'react';

const icons: Record<ContentType, React.ComponentType<{ className?: string }>> = {
  text: FileText,
  url: LinkIcon,
  code: Code,
  image: ImageIcon,
};

interface ItemCardProps {
  item: Item;
  onDelete: (id: string) => void;
  similarity?: number;
}

export default function ItemCard({ item, onDelete, similarity }: ItemCardProps) {
  const Icon = icons[item.content_type] || FileText;
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click
    if (!confirm('Are you sure?')) return;
    
    setIsDeleting(true);
    await onDelete(item.id);
    setIsDeleting(false);
  };

  return (
    <div className="group border rounded-lg p-4 bg-white dark:bg-zinc-800 dark:border-zinc-700 hover:shadow-md transition-shadow relative">
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center space-x-2 text-gray-500">
          <Icon className="w-4 h-4" />
          <span className="text-xs uppercase font-semibold">{item.content_type}</span>
          {similarity !== undefined && (
            <span className="text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-1.5 py-0.5 rounded">
              {Math.round(similarity * 100)}% match
            </span>
          )}
        </div>
        <div className="flex items-center space-x-2">
           <span className="text-xs text-gray-400">
            {formatDistanceToNow(new Date(item.created_at), { addSuffix: true })}
          </span>
          <button 
            onClick={handleDelete}
            disabled={isDeleting}
            className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <h3 className="font-medium mb-1 truncate pr-6">{item.title || 'Untitled'}</h3>
      
      <div className="text-sm text-gray-600 dark:text-gray-300 mb-3 break-words">
        {item.content_type === 'image' ? (
           <div className="relative w-full h-32 bg-gray-100 dark:bg-zinc-900 rounded overflow-hidden">
             {/* eslint-disable-next-line @next/next/no-img-element */}
             <img 
               src={item.content} 
               alt={item.title || 'Saved image'} 
               className="object-cover w-full h-full"
             />
           </div>
        ) : (
          <div className="line-clamp-3">
             {item.content}
          </div>
        )}
      </div>

      {item.content_type === 'url' && item.url && (
        <a 
          href={item.url} 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-blue-500 text-xs flex items-center hover:underline mb-2"
        >
          {item.url} <ExternalLink className="w-3 h-3 ml-1" />
        </a>
      )}

      {item.tags && item.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {item.tags.map(tag => (
            <span key={tag} className="px-2 py-0.5 bg-gray-100 dark:bg-zinc-700 text-xs rounded-full">
              #{tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
