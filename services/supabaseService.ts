
import { createClient } from '@supabase/supabase-js';
import { Book, Transaction, AvailabilityStatus } from '../types';

const SUPABASE_URL = 'https://zidjidhweawbwfxiteto.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InppZGppZGh3ZWF3YndmeGl0ZXRvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk3OTczMzMsImV4cCI6MjA4NTM3MzMzM30.R6HGML0Z1z-13074XxIHbdt7muGAxjLvkolAkVo_XZg';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export const supabaseService = {
  async fetchBooks(): Promise<Book[]> {
    const { data, error } = await supabase
      .from('books')
      .select('*')
      .order('name', { ascending: true });
    
    if (error) throw error;
    
    return (data || []).map(b => ({
      ...b,
      coverImage: b.cover_image, // Mapping snake_case to camelCase
      status: b.status as AvailabilityStatus
    }));
  },

  async fetchTransactions(): Promise<Transaction[]> {
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    
    return (data || []).map(t => ({
      id: t.id,
      studentName: t.student_name,
      registerNumber: t.register_number,
      bookId: t.book_id,
      bookName: t.book_name,
      issueDate: t.issue_date,
      returnDate: t.return_date || '',
      type: t.type as 'ISSUE' | 'RETURN'
    }));
  },

  async issueBook(transaction: Partial<Transaction>, bookId: string) {
    // 1. Create Transaction
    const { error: txnError } = await supabase
      .from('transactions')
      .insert([{
        student_name: transaction.studentName,
        register_number: transaction.registerNumber,
        book_id: bookId,
        book_name: transaction.bookName,
        issue_date: transaction.issueDate,
        return_date: transaction.returnDate,
        type: 'ISSUE'
      }]);

    if (txnError) throw txnError;

    // 2. Update Book Status
    const { error: bookError } = await supabase
      .from('books')
      .update({ status: AvailabilityStatus.ISSUED })
      .eq('id', bookId);

    if (bookError) throw bookError;
  },

  async returnBook(registerNumber: string, bookId: string, returnDate: string, bookName: string) {
    // 1. Create Transaction
    const { error: txnError } = await supabase
      .from('transactions')
      .insert([{
        student_name: 'Returning Student', // In a real app we'd fetch the name
        register_number: registerNumber,
        book_id: bookId,
        book_name: bookName,
        issue_date: returnDate,
        type: 'RETURN'
      }]);

    if (txnError) throw txnError;

    // 2. Update Book Status
    const { error: bookError } = await supabase
      .from('books')
      .update({ status: AvailabilityStatus.AVAILABLE })
      .eq('id', bookId);

    if (bookError) throw bookError;
  }
};
