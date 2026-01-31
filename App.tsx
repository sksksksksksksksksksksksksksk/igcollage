
import React, { useState, useMemo, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import BookCard from './components/BookCard';
import { Book, ViewType, Transaction, BookCategory, AvailabilityStatus } from './types';
import { CATEGORIES } from './constants';
import { geminiService } from './services/geminiService';
import { supabaseService } from './services/supabaseService';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewType>('DASHBOARD');
  const [books, setBooks] = useState<Book[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Filtering & Searching State
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<BookCategory | 'All'>('All');

  // Issue Form State
  const [issueForm, setIssueForm] = useState({
    studentName: '',
    registerNumber: '',
    bookId: '',
    issueDate: new Date().toISOString().split('T')[0],
    returnDate: '',
  });

  // Return Form State
  const [returnForm, setReturnForm] = useState({
    registerNumber: '',
    bookId: '',
    returnDate: new Date().toISOString().split('T')[0],
  });

  // AI State
  const [aiInterest, setAiInterest] = useState('');
  const [aiRecs, setAiRecs] = useState<{title: string; author: string; reason: string}[]>([]);
  const [isAiLoading, setIsAiLoading] = useState(false);

  // Load Initial Data from Supabase
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [fetchedBooks, fetchedTransactions] = await Promise.all([
        supabaseService.fetchBooks(),
        supabaseService.fetchTransactions()
      ]);
      setBooks(fetchedBooks);
      setTransactions(fetchedTransactions);
    } catch (error) {
      console.error("Failed to fetch data:", error);
      alert("Error connecting to database. Please check your Supabase setup.");
    } finally {
      setIsLoading(false);
    }
  };

  const filteredBooks = useMemo(() => {
    return books.filter((book) => {
      const matchesSearch = book.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          book.author.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = activeCategory === 'All' || book.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [books, searchQuery, activeCategory]);

  const stats = useMemo(() => ({
    total: books.length,
    available: books.filter(b => b.status === AvailabilityStatus.AVAILABLE).length,
    issued: books.filter(b => b.status === AvailabilityStatus.ISSUED).length,
    maintenance: books.filter(b => b.status === AvailabilityStatus.MAINTENANCE).length,
  }), [books]);

  const handleIssueBook = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetBook = books.find(b => b.id === issueForm.bookId);
    if (!targetBook || targetBook.status !== AvailabilityStatus.AVAILABLE) {
      alert("Book not found or unavailable");
      return;
    }

    try {
      setIsLoading(true);
      await supabaseService.issueBook({
        studentName: issueForm.studentName,
        registerNumber: issueForm.registerNumber,
        bookName: targetBook.name,
        issueDate: issueForm.issueDate,
        returnDate: issueForm.returnDate,
      }, issueForm.bookId);

      await loadData();
      setIssueForm({
        studentName: '',
        registerNumber: '',
        bookId: '',
        issueDate: new Date().toISOString().split('T')[0],
        returnDate: '',
      });
      alert("Book issued successfully and saved to Supabase!");
      setCurrentView('DASHBOARD');
    } catch (error) {
      alert("Error issuing book. Check console.");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReturnBook = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetBook = books.find(b => b.id === returnForm.bookId);
    if (!targetBook || targetBook.status !== AvailabilityStatus.ISSUED) {
      alert("Book not found or wasn't issued");
      return;
    }

    try {
      setIsLoading(true);
      await supabaseService.returnBook(
        returnForm.registerNumber,
        returnForm.bookId,
        returnForm.returnDate,
        targetBook.name
      );

      await loadData();
      setReturnForm({
        registerNumber: '',
        bookId: '',
        returnDate: new Date().toISOString().split('T')[0],
      });
      alert("Book returned successfully and updated in Supabase!");
      setCurrentView('DASHBOARD');
    } catch (error) {
      alert("Error returning book.");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const getAiRecommendations = async () => {
    if (!aiInterest.trim()) return;
    setIsAiLoading(true);
    const recs = await geminiService.getBookRecommendations(aiInterest);
    setAiRecs(recs);
    setIsAiLoading(false);
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar currentView={currentView} onViewChange={setCurrentView} />

      <main className="flex-1 p-8 relative">
        {isLoading && (
          <div className="absolute inset-0 bg-white/50 backdrop-blur-[2px] z-50 flex items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-sm font-semibold text-slate-600">Syncing with Supabase...</p>
            </div>
          </div>
        )}

        <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
              {currentView === 'DASHBOARD' && 'Library Dashboard'}
              {currentView === 'BOOKS' && 'Explore Library'}
              {currentView === 'ISSUE' && 'Issue New Book'}
              {currentView === 'RETURN' && 'Return Book'}
              {currentView === 'AI_ASSISTANT' && 'AI Reading Assistant'}
            </h1>
            <p className="text-slate-500 mt-1">
              {currentView === 'DASHBOARD' && 'Real-time monitoring from Supabase.'}
              {currentView === 'BOOKS' && 'Browse through our live collection.'}
              {currentView === 'AI_ASSISTANT' && 'Personalized intelligence for your reading.'}
            </p>
          </div>
          
          <div className="flex items-center gap-3">
             <div className="p-2 bg-white border border-slate-200 rounded-lg flex items-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                <span className="text-xs font-medium text-slate-600">Database Connected</span>
             </div>
          </div>
        </header>

        {currentView === 'DASHBOARD' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[
                { label: 'Total Books', val: stats.total, color: 'bg-indigo-600', icon: '📚' },
                { label: 'Available', val: stats.available, color: 'bg-emerald-500', icon: '✅' },
                { label: 'Issued', val: stats.issued, color: 'bg-orange-500', icon: '📤' },
                { label: 'Under Repair', val: stats.maintenance, color: 'bg-rose-500', icon: '🔧' },
              ].map((stat, i) => (
                <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">{stat.label}</p>
                    <h3 className="text-2xl font-bold text-slate-900 mt-1">{stat.val}</h3>
                  </div>
                  <div className={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center text-xl text-white shadow-lg`}>
                    {stat.icon}
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-bold text-slate-800">Recent Transactions (Supabase)</h3>
                <button onClick={loadData} className="text-sm text-indigo-600 font-semibold hover:underline">Refresh Data</button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 border-b border-slate-100">
                    <tr>
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Student</th>
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Book</th>
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {transactions.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-6 py-12 text-center text-slate-400">No transactions in database.</td>
                      </tr>
                    ) : (
                      transactions.slice(0, 8).map((txn) => (
                        <tr key={txn.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4">
                            <p className="text-sm font-semibold text-slate-800">{txn.studentName}</p>
                            <p className="text-xs text-slate-400">{txn.registerNumber}</p>
                          </td>
                          <td className="px-6 py-4">
                            <p className="text-sm text-slate-800">{txn.bookName}</p>
                            <p className="text-xs text-slate-400">{txn.bookId}</p>
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-500">{txn.issueDate}</td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-widest ${txn.type === 'ISSUE' ? 'bg-indigo-50 text-indigo-700' : 'bg-emerald-50 text-emerald-700'}`}>
                              {txn.type}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {currentView === 'BOOKS' && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <input 
                  type="text" 
                  placeholder="Search by book name or author..." 
                  className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all shadow-sm"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xl">🔍</span>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0">
                <button 
                  onClick={() => setActiveCategory('All')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${activeCategory === 'All' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'}`}
                >
                  All
                </button>
                {CATEGORIES.map(cat => (
                  <button 
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${activeCategory === cat ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {filteredBooks.length === 0 ? (
              <div className="py-20 text-center space-y-4">
                <div className="text-6xl">🏜️</div>
                <h3 className="text-xl font-bold text-slate-800">No books found</h3>
                <p className="text-slate-500">Try adjusting your search or category filter.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredBooks.map(book => (
                  <BookCard key={book.id} book={book} />
                ))}
              </div>
            )}
          </div>
        )}

        {currentView === 'ISSUE' && (
          <div className="max-w-2xl mx-auto">
            <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl">
              <form onSubmit={handleIssueBook} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700">Student Full Name</label>
                    <input 
                      required
                      type="text" 
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                      value={issueForm.studentName}
                      onChange={(e) => setIssueForm({...issueForm, studentName: e.target.value})}
                      placeholder="e.g. John Doe"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700">Register Number</label>
                    <input 
                      required
                      type="text" 
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                      value={issueForm.registerNumber}
                      onChange={(e) => setIssueForm({...issueForm, registerNumber: e.target.value})}
                      placeholder="e.g. REG12345"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Select Book</label>
                  <select 
                    required
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                    value={issueForm.bookId}
                    onChange={(e) => setIssueForm({...issueForm, bookId: e.target.value})}
                  >
                    <option value="">-- Choose an Available Book --</option>
                    {books.filter(b => b.status === AvailabilityStatus.AVAILABLE).map(b => (
                      <option key={b.id} value={b.id}>{b.name} ({b.id})</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700">Issue Date</label>
                    <input 
                      required
                      type="date" 
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                      value={issueForm.issueDate}
                      onChange={(e) => setIssueForm({...issueForm, issueDate: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700">Expected Return Date</label>
                    <input 
                      required
                      type="date" 
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                      value={issueForm.returnDate}
                      onChange={(e) => setIssueForm({...issueForm, returnDate: e.target.value})}
                    />
                  </div>
                </div>

                <button 
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  🚀 Confirm Book Issue
                </button>
              </form>
            </div>
          </div>
        )}

        {currentView === 'RETURN' && (
          <div className="max-w-2xl mx-auto">
             <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl">
              <form onSubmit={handleReturnBook} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Student Register Number</label>
                  <input 
                    required
                    type="text" 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                    value={returnForm.registerNumber}
                    onChange={(e) => setReturnForm({...returnForm, registerNumber: e.target.value})}
                    placeholder="Enter student ID"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Select Issued Book</label>
                  <select 
                    required
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                    value={returnForm.bookId}
                    onChange={(e) => setReturnForm({...returnForm, bookId: e.target.value})}
                  >
                    <option value="">-- Choose a Book to Return --</option>
                    {books.filter(b => b.status === AvailabilityStatus.ISSUED).map(b => (
                      <option key={b.id} value={b.id}>{b.name} ({b.id})</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Actual Return Date</label>
                  <input 
                    required
                    type="date" 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                    value={returnForm.returnDate}
                    onChange={(e) => setReturnForm({...returnForm, returnDate: e.target.value})}
                  />
                </div>

                <button 
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-200 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  📥 Mark as Returned
                </button>
              </form>
            </div>
          </div>
        )}

        {currentView === 'AI_ASSISTANT' && (
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="bg-indigo-600 p-8 rounded-3xl text-white shadow-xl shadow-indigo-100 relative overflow-hidden">
               <div className="relative z-10 space-y-4">
                  <h2 className="text-2xl font-bold">What should you read next?</h2>
                  <p className="text-indigo-100 max-w-xl">Tell Lumina AI about your interests, hobbies, or mood, and get personalized reading suggestions powered by Gemini.</p>
                  
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="I want something about deep space and adventure..." 
                      className="flex-1 px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder:text-white/60 focus:bg-white/20 outline-none transition-all"
                      value={aiInterest}
                      onChange={(e) => setAiInterest(e.target.value)}
                    />
                    <button 
                      onClick={getAiRecommendations}
                      disabled={isAiLoading}
                      className="px-6 py-3 bg-white text-indigo-600 font-bold rounded-xl hover:bg-indigo-50 transition-all disabled:opacity-50"
                    >
                      {isAiLoading ? 'Thinking...' : 'Get Recs'}
                    </button>
                  </div>
               </div>
               <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {aiRecs.map((rec, i) => (
                <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3 animate-in fade-in slide-in-from-bottom-4 duration-500" style={{ animationDelay: `${i * 150}ms` }}>
                  <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center font-bold">
                    {i + 1}
                  </div>
                  <h4 className="font-bold text-slate-800 leading-tight">{rec.title}</h4>
                  <p className="text-sm text-slate-500">by {rec.author}</p>
                  <div className="h-px bg-slate-100 w-full"></div>
                  <p className="text-xs text-slate-600 leading-relaxed italic">"{rec.reason}"</p>
                </div>
              ))}
              {!isAiLoading && aiRecs.length === 0 && (
                <div className="col-span-3 py-12 text-center text-slate-400">
                  <span className="text-4xl block mb-2">✨</span>
                  Ask the assistant for a recommendation to see results here.
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
