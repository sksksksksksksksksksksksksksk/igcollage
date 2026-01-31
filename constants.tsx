
import { Book, BookCategory, AvailabilityStatus } from './types';

export const INITIAL_BOOKS: Book[] = [
  {
    id: 'BK001',
    name: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    category: BookCategory.FICTION,
    publisher: 'Scribner',
    status: AvailabilityStatus.AVAILABLE,
    description: 'A story of wealth, love, and the American Dream in the roaring twenties.',
    coverImage: 'https://picsum.photos/seed/gatsby/400/600'
  },
  {
    id: 'BK002',
    name: 'A Brief History of Time',
    author: 'Stephen Hawking',
    category: BookCategory.SCIENCE,
    publisher: 'Bantam Books',
    status: AvailabilityStatus.AVAILABLE,
    description: 'A landmark volume in scientific writing by one of the great minds of our time.',
    coverImage: 'https://picsum.photos/seed/time/400/600'
  },
  {
    id: 'BK003',
    name: 'Clean Code',
    author: 'Robert C. Martin',
    category: BookCategory.TECHNOLOGY,
    publisher: 'Prentice Hall',
    status: AvailabilityStatus.ISSUED,
    description: 'A handbook of agile software craftsmanship.',
    coverImage: 'https://picsum.photos/seed/code/400/600'
  },
  {
    id: 'BK004',
    name: 'Sapiens',
    author: 'Yuval Noah Harari',
    category: BookCategory.HISTORY,
    publisher: 'Harper',
    status: AvailabilityStatus.AVAILABLE,
    description: 'A brief history of humankind from the Stone Age to the present.',
    coverImage: 'https://picsum.photos/seed/sapiens/400/600'
  },
  {
    id: 'BK005',
    name: 'Dune',
    author: 'Frank Herbert',
    category: BookCategory.FANTASY,
    publisher: 'Chilton Books',
    status: AvailabilityStatus.AVAILABLE,
    description: 'Set on the desert planet Arrakis, Dune is the story of the boy Paul Atreides.',
    coverImage: 'https://picsum.photos/seed/dune/400/600'
  },
  {
    id: 'BK006',
    name: 'Thinking, Fast and Slow',
    author: 'Daniel Kahneman',
    category: BookCategory.NON_FICTION,
    publisher: 'Farrar, Straus and Giroux',
    status: AvailabilityStatus.AVAILABLE,
    description: 'The two systems that drive the way we think.',
    coverImage: 'https://picsum.photos/seed/thinking/400/600'
  }
];

export const CATEGORIES = Object.values(BookCategory);
