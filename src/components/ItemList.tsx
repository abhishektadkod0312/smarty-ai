'use client';

import { Item, SearchResult } from '@/types';
import ItemCard from './ItemCard';
import { useRouter } from 'next/navigation';

interface ItemListProps {
  items: (Item | SearchResult)[];
  showSimilarity?: boolean;
}

export default function ItemList({ items, showSimilarity = false }: ItemListProps) {
  const router = useRouter();
  
  const handleDelete = async (id: string) => {
    try {
        await fetch(`/api/items/${id}`, { method: 'DELETE' });
        router.refresh();
    } catch (error) {
        console.error("Failed to delete", error);
    }
  };

  if (items.length === 0) {
    return <div className="text-center text-gray-500 mt-10">No items found.</div>;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {items.map(item => (
        <ItemCard 
          key={item.id} 
          item={item} 
          onDelete={handleDelete}
          similarity={showSimilarity ? (item as SearchResult).similarity : undefined}
        />
      ))}
    </div>
  );
}
