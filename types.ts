
export enum BookCategory {
  FICTION = 'Fiction',
  NON_FICTION = 'Non-Fiction',
  SCIENCE = 'Science',
  TECHNOLOGY = 'Technology',
  HISTORY = 'History',
  LITERATURE = 'Literature',
  FANTASY = 'Fantasy'
}

export enum AvailabilityStatus {
  AVAILABLE = 'Available',
  ISSUED = 'Issued',
  MAINTENANCE = 'Maintenance'
}

export interface Book {
  id: string;
  name: string;
  author: string;
  category: BookCategory;
  publisher: string;
  status: AvailabilityStatus;
  description?: string;
  coverImage: string;
}

export interface Transaction {
  id: string;
  studentName: string;
  registerNumber: string;
  bookId: string;
  bookName: string;
  issueDate: string;
  returnDate: string;
  type: 'ISSUE' | 'RETURN';
}

export type ViewType = 'DASHBOARD' | 'BOOKS' | 'ISSUE' | 'RETURN' | 'AI_ASSISTANT';
