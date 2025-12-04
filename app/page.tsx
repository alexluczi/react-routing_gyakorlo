'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface Item {
  id: string;
  name: string;
  price: number;
}

export default function Home() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    async function fetchItems(attempt = 1) {
      const maxRetries = 10;
      const retryDelay = 2000; // 2 seconds

      try {
        setLoading(true);
        const response = await fetch('http://192.168.40.153:3005/items', {
          mode: 'cors',
          headers: {
            'Content-Type': 'application/json',
          },
        });
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Check if data and data.data exist
        if (!data || !data.data) {
          throw new Error('Cannot convert undefined or null to object');
        }
        
        // Convert the object to an array
        const itemsArray = Object.values(data.data) as Item[];
        setItems(itemsArray);
        setError(null); // Clear any previous errors
        setLoading(false);
      } catch (err) {
        console.error(`Fetch error (attempt ${attempt}):`, err);
        setRetryCount(attempt);
        
        if (attempt < maxRetries) {
          // Continue loading and retry after delay
          setTimeout(() => {
            fetchItems(attempt + 1);
          }, retryDelay);
        } else {
          // Only show error after all retries failed
          setError(err instanceof Error ? err.message : 'Hiba történt az adatok betöltése során');
          setLoading(false);
        }
      }
    }

    fetchItems();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-700">Termékek betöltése...</h2>
          <p className="text-gray-500 mt-2">
            {retryCount > 0 ? `Újrapróbálás (${retryCount}/10)` : 'Kérjük várjon egy pillanatot'}
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center bg-white rounded-2xl shadow-xl p-8 max-w-md">
          <div className="w-16 h-16 bg-red-100 rounded-full mx-auto mb-4 flex items-center justify-center">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-red-600 mb-4">Hiba történt</h1>
          <p className="text-gray-600 mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Újrapróbálás
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-4xl font-bold text-center text-gray-800">
            Írószerek
          </h1>
        </div>
      </header>
      
      <main className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <p className="text-lg text-gray-700">
            {items.length} írószer
          </p>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {items.map((item) => (
            <Link
              key={item.id}
              href={`/item/${item.id}`}
              className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 p-6 border border-gray-200 hover:border-blue-300 transform hover:-translate-y-1"
            >
              <div className="flex flex-col h-full">
                <h2 className="text-lg font-semibold text-gray-800 mb-4 flex-grow">
                  {item.name}
                </h2>
                <div className="mt-auto">
                  <span className="text-2xl font-bold text-blue-600">
                    {item.price.toLocaleString('hu-HU')} Ft
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
