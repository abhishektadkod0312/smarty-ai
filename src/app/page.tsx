import { getItems, getAllTags } from '@/lib/items';
import PasteInput from '@/components/PasteInput';
import SearchableItemList from '@/components/SearchableItemList';
import Link from 'next/link';
import { Settings } from 'lucide-react';

// Ensure dynamic rendering so we see new items and don't cache static page
export const dynamic = 'force-dynamic';

export default async function Home() {
  let items: any[] = [];
  let tags: string[] = [];
  let error = null;
  
  try {
    [items, tags] = await Promise.all([getItems(), getAllTags()]);
  } catch (e) {
    console.error("Failed to load items. Is the database running?", e);
    error = "Failed to connect to database. Please ensure PostgreSQL is running.";
  }

  return (
    <main className="min-h-screen p-8 max-w-6xl mx-auto bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-gray-100">
      <header className="mb-10 text-center relative">
        <Link 
          href="/settings" 
          className="absolute right-0 top-0 p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
          title="Settings"
        >
          <Settings className="w-5 h-5" />
        </Link>
        <h1 className="text-4xl font-bold mb-2 tracking-tight">Recall</h1>
        <p className="text-gray-500 dark:text-gray-400">Just save it. AI handles the rest.</p>
      </header>
      
      <PasteInput />
      
      <div className="mt-12">
        {error ? (
            <div className="p-4 bg-red-50 text-red-600 rounded-lg border border-red-100">
                {error}
            </div>
        ) : (
            <SearchableItemList initialItems={items} initialTags={tags} />
        )}
      </div>
    </main>
  );
}
