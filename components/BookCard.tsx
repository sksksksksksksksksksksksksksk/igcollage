
import React, { useState } from 'react';
import { Book, AvailabilityStatus } from '../types';
import { geminiService } from '../services/geminiService';

interface BookCardProps {
  book: Book;
}

const BookCard: React.FC<BookCardProps> = ({ book }) => {
  const [showSummary, setShowSummary] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchSummary = async () => {
    if (summary) {
      setShowSummary(!showSummary);
      return;
    }
    setLoading(true);
    const result = await geminiService.summarizeBook(book.name, book.author);
    setSummary(result);
    setLoading(false);
    setShowSummary(true);
  };

  const statusColors = {
    [AvailabilityStatus.AVAILABLE]: 'bg-emerald-100 text-emerald-700',
    [AvailabilityStatus.ISSUED]: 'bg-orange-100 text-orange-700',
    [AvailabilityStatus.MAINTENANCE]: 'bg-rose-100 text-rose-700',
  };

  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 group">
      <div className="relative h-48 overflow-hidden">
        <img 
          src={book.coverImage} 
          alt={book.name} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-4 right-4">
          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${statusColors[book.status]}`}>
            {book.status}
          </span>
        </div>
      </div>
      
      <div className="p-5 space-y-3">
        <div>
          <span className="text-xs font-medium text-indigo-600 uppercase tracking-wide">{book.category}</span>
          <h3 className="text-lg font-bold text-slate-800 leading-tight line-clamp-1">{book.name}</h3>
          <p className="text-sm text-slate-500 italic">by {book.author}</p>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs text-slate-500">
          <div className="flex flex-col">
            <span className="font-semibold text-slate-400">ID</span>
            <span className="text-slate-700">{book.id}</span>
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-slate-400">Publisher</span>
            <span className="text-slate-700">{book.publisher}</span>
          </div>
        </div>

        <button 
          onClick={fetchSummary}
          className="w-full mt-2 py-2 text-xs font-semibold text-indigo-600 border border-indigo-100 rounded-lg hover:bg-indigo-50 transition-colors flex items-center justify-center gap-2"
        >
          {loading ? (
            <span className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></span>
          ) : (
            '✨ Learn More'
          )}
        </button>

        {showSummary && summary && (
          <div className="mt-3 p-3 bg-indigo-50 rounded-lg animate-in fade-in slide-in-from-top-2 duration-300">
            <p className="text-xs text-indigo-800 leading-relaxed italic">{summary}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookCard;
