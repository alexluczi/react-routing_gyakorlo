'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';

interface Item {
  id: string;
  name: string;
  price: number;
}

export default function ItemDetail() {
  const { id } = useParams();
  const [item, setItem] = useState<Item | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    async function fetchItem(attempt = 1) {
      const maxRetries = 10;
      const retryDelay = 2000; // 2 seconds

      try {
        setLoading(true);
        const response = await fetch(`http://192.168.40.153:3005/items/${id}`, {
          mode: 'cors',
          headers: {
            'Content-Type': 'application/json',
          },
        });
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Check if data exists and has the expected structure
        if (!data || data.found === undefined) {
          throw new Error('A termék nem található');
        }
        
        if (data.found && data.item) {
          setItem(data.item);
          setError(null); // Clear any previous errors
          setLoading(false);
        } else {
          throw new Error('A termék nem található');
        }
      } catch (err) {
        console.error(`Fetch error (attempt ${attempt}):`, err);
        setRetryCount(attempt);
        
        if (attempt < maxRetries) {
          // Continue loading and retry after delay
          setTimeout(() => {
            fetchItem(attempt + 1);
          }, retryDelay);
        } else {
          // Only show error after all retries failed
          setError(err instanceof Error ? err.message : 'Hiba történt az adatok betöltése során');
          setLoading(false);
        }
      }
    }

    if (id) {
      fetchItem();
    }
  }, [id]);  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-700">Termék betöltése...</h2>
          <p className="text-gray-500 mt-2">
            {retryCount > 0 ? `Újrapróbálás (${retryCount}/10)` : 'Kérjük várjon egy pillanatot'}
          </p>
        </div>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center bg-white rounded-2xl shadow-xl p-8 max-w-md">
          <div className="w-16 h-16 bg-red-100 rounded-full mx-auto mb-4 flex items-center justify-center">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>          <h1 className="text-2xl font-bold text-red-600 mb-4">Termék nem található</h1>
          <p className="text-gray-600 mb-6">{error || 'A keresett termék nem létezik.'}</p>
          <Link 
            href="/" 
            className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Vissza a főoldalra
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <Link 
            href="/" 
            className="inline-flex items-center text-blue-600 hover:text-blue-800 font-medium"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
            </svg>
            Vissza a terméklistára
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-2xl mx-auto">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-800 mb-6">
              {item.name}
            </h1>

            <div className="mb-8">
              <span className="text-5xl font-bold text-blue-600">
                {item.price.toLocaleString('hu-HU')} Ft
              </span>
            </div>

            <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl p-6 mb-8">
              <h2 className="text-xl font-semibold text-gray-700 mb-4">Termék információk</h2>
              <div className="space-y-3 text-left max-w-md mx-auto">
                <div className="flex justify-between items-center py-2 border-b border-gray-200">
                  <span className="text-gray-600 font-medium">Termék azonosító:</span>
                  <span className="font-semibold text-gray-800">{item.id}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-200">
                  <span className="text-gray-600 font-medium">Név:</span>
                  <span className="font-semibold text-gray-800">{item.name}</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-gray-600 font-medium">Ár:</span>
                  <span className="font-semibold text-blue-600">{item.price.toLocaleString('hu-HU')} Ft</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
