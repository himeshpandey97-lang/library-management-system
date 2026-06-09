const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const mongoose = require('mongoose');
const Book = require('../models/Book');
const User = require('../models/User');
const Borrow = require('../models/Borrow');
const Review = require('../models/Review');
const Notification = require('../models/Notification');

const users = [
  {
    name: 'Default Admin',
    email: 'admin@library.com',
    phone: '1234567890',
    password: 'admin123',
    role: 'admin'
  },
  {
    name: 'Default Student',
    email: 'student@library.com',
    phone: '9876543210',
    password: 'student123',
    role: 'student'
  }
];

const books = [
  // 1. Computer Science
  {
    title: 'Clean Code: A Handbook of Agile Software Craftsmanship',
    author: 'Robert C. Martin',
    isbn: '9780132350884',
    category: 'Computer Science',
    publisher: 'Prentice Hall',
    description: 'Even bad code can function. But if code isn\'t clean, it can bring a development organization to its knees. Every year, countless hours and significant resources are lost because of poorly written code. This book is a handbook for crafting clean code.',
    quantity: 5,
    availableCopies: 5,
    coverImage: '/uploads/cs_cover.png',
    publicationYear: 2008,
    language: 'English',
    shelfLocation: 'Hall A, Rack 3'
  },
  {
    title: 'The Pragmatic Programmer: Your Journey to Mastery',
    author: 'David Thomas, Andrew Hunt',
    isbn: '9780135957059',
    category: 'Computer Science',
    publisher: 'Addison-Wesley',
    description: 'The Pragmatic Programmer cuts through the increasing specialization and technicalities of modern software development to examine the core process—taking a requirement and producing working, maintainable code.',
    quantity: 3,
    availableCopies: 3,
    coverImage: '/uploads/cs_cover.png',
    publicationYear: 2019,
    language: 'English',
    shelfLocation: 'Hall A, Rack 4'
  },
  {
    title: 'Introduction to Algorithms',
    author: 'Thomas H. Cormen, Charles E. Leiserson',
    isbn: '9780262033848',
    category: 'Computer Science',
    publisher: 'MIT Press',
    description: 'A comprehensive, classic textbook that covers a broad range of algorithms in depth, yet makes their design and analysis accessible to all levels of readers.',
    quantity: 4,
    availableCopies: 4,
    coverImage: '/uploads/cs_cover.png',
    publicationYear: 2009,
    language: 'English',
    shelfLocation: 'Hall A, Rack 5'
  },

  // 2. Natural Sciences
  {
    title: 'A Brief History of Time',
    author: 'Stephen Hawking',
    isbn: '9780553380163',
    category: 'Natural Sciences',
    publisher: 'Bantam Books',
    description: 'A landmark volume in science writing by Stephen Hawking exploring space, time, black holes, the Big Bang, and the secrets of the cosmos.',
    quantity: 4,
    availableCopies: 4,
    coverImage: '/uploads/science_cover.png',
    publicationYear: 1998,
    language: 'English',
    shelfLocation: 'Hall B, Rack 1'
  },
  {
    title: 'The Selfish Gene',
    author: 'Richard Dawkins',
    isbn: '9780199291151',
    category: 'Natural Sciences',
    publisher: 'Oxford University Press',
    description: 'An influential work on evolutionary biology that explains the gene-centric view of evolution and introduces the concept of the meme.',
    quantity: 3,
    availableCopies: 3,
    coverImage: '/uploads/science_cover.png',
    publicationYear: 2006,
    language: 'English',
    shelfLocation: 'Hall B, Rack 2'
  },
  {
    title: 'Cosmos',
    author: 'Carl Sagan',
    isbn: '9780345331359',
    category: 'Natural Sciences',
    publisher: 'Ballantine Books',
    description: 'A brilliant journey through space and time that explores the universe, the origins of science, and the future of human exploration.',
    quantity: 5,
    availableCopies: 5,
    coverImage: '/uploads/science_cover.png',
    publicationYear: 1980,
    language: 'English',
    shelfLocation: 'Hall B, Rack 3'
  },

  // 3. Social Sciences
  {
    title: 'Guns, Germs, and Steel',
    author: 'Jared Diamond',
    isbn: '9780393317558',
    category: 'Social Sciences',
    publisher: 'W. W. Norton & Company',
    description: 'A national bestseller that explores the environmental factors that shaped the modern world, arguing that geographical differences led to societal inequality.',
    quantity: 3,
    availableCopies: 3,
    coverImage: '/uploads/social_cover.png',
    publicationYear: 1997,
    language: 'English',
    shelfLocation: 'Hall B, Rack 5'
  },
  {
    title: 'Sapiens: A Brief History of Humankind',
    author: 'Yuval Noah Harari',
    isbn: '9780062316097',
    category: 'Social Sciences',
    publisher: 'Harper',
    description: 'A provocative history of humankind that describes how biological and cultural revolutions have shaped our species from ancient times to the present.',
    quantity: 6,
    availableCopies: 6,
    coverImage: '/uploads/social_cover.png',
    publicationYear: 2015,
    language: 'English',
    shelfLocation: 'Hall B, Rack 6'
  },
  {
    title: 'Thinking, Fast and Slow',
    author: 'Daniel Kahneman',
    isbn: '9780374275631',
    category: 'Social Sciences',
    publisher: 'Farrar, Straus and Giroux',
    description: 'A groundbreaking book on cognitive psychology that explains the two systems of thinking—fast, intuitive system and slow, logical system—and how they shape our judgments.',
    quantity: 4,
    availableCopies: 4,
    coverImage: '/uploads/social_cover.png',
    publicationYear: 2011,
    language: 'English',
    shelfLocation: 'Hall B, Rack 7'
  },

  // 4. Arts & Humanities
  {
    title: 'The Story of Art',
    author: 'E.H. Gombrich',
    isbn: '9780714832470',
    category: 'Arts & Humanities',
    publisher: 'Phaidon Press',
    description: 'One of the most famous and popular books on art ever written, offering a clear, accessible narrative of the history of art from prehistoric to modern periods.',
    quantity: 2,
    availableCopies: 2,
    coverImage: '/uploads/arts_cover.png',
    publicationYear: 1995,
    language: 'English',
    shelfLocation: 'Hall C, Rack 4'
  },
  {
    title: 'Ways of Seeing',
    author: 'John Berger',
    isbn: '9780140135153',
    category: 'Arts & Humanities',
    publisher: 'Penguin Books',
    description: 'A classic critique of Western art and society based on the BBC television series, showing how our perception of art is shaped by cultural constructs.',
    quantity: 3,
    availableCopies: 3,
    coverImage: '/uploads/arts_cover.png',
    publicationYear: 1972,
    language: 'English',
    shelfLocation: 'Hall C, Rack 5'
  },
  {
    title: 'The Republic',
    author: 'Plato',
    isbn: '9780140449143',
    category: 'Arts & Humanities',
    publisher: 'Penguin Classics',
    description: 'Plato\'s classic dialogue on justice, politics, education, and the nature of the soul, featuring the famous Allegory of the Cave.',
    quantity: 4,
    availableCopies: 4,
    coverImage: '/uploads/arts_cover.png',
    publicationYear: 2003,
    language: 'English',
    shelfLocation: 'Hall C, Rack 6'
  },

  // 5. Biography
  {
    title: 'Steve Jobs',
    author: 'Walter Isaacson',
    isbn: '9781451648539',
    category: 'Biography',
    publisher: 'Simon & Schuster',
    description: 'The exclusive, bestselling biography of Apple co-founder Steve Jobs, based on more than forty interviews with Jobs conducted over two years.',
    quantity: 4,
    availableCopies: 4,
    coverImage: '/uploads/biography_cover.png',
    publicationYear: 2011,
    language: 'English',
    shelfLocation: 'Hall D, Rack 1'
  },
  {
    title: 'The Diary of a Young Girl',
    author: 'Anne Frank',
    isbn: '9780307594006',
    category: 'Biography',
    publisher: 'Doubleday',
    description: 'The diary kept by Anne Frank while she hid with her family in Amsterdam during the Nazi occupation of the Netherlands.',
    quantity: 5,
    availableCopies: 5,
    coverImage: '/uploads/biography_cover.png',
    publicationYear: 1947,
    language: 'English',
    shelfLocation: 'Hall D, Rack 2'
  },
  {
    title: 'Long Walk to Freedom',
    author: 'Nelson Mandela',
    isbn: '9780316548182',
    category: 'Biography',
    publisher: 'Little, Brown and Company',
    description: 'The autobiography of Nelson Mandela, detailing his early life, 27 years of imprisonment, and role in ending apartheid in South Africa.',
    quantity: 3,
    availableCopies: 3,
    coverImage: '/uploads/biography_cover.png',
    publicationYear: 1994,
    language: 'English',
    shelfLocation: 'Hall D, Rack 3'
  },

  // 6. Fiction
  {
    title: 'The Hobbit',
    author: 'J.R.R. Tolkien',
    isbn: '9780547928227',
    category: 'Fiction',
    publisher: 'Houghton Mifflin Harcourt',
    description: 'A classic fantasy novel about Bilbo Baggins and his journey to win a share of the treasure guarded by Smaug the dragon.',
    quantity: 6,
    availableCopies: 6,
    coverImage: '/uploads/fiction_cover.png',
    publicationYear: 2012,
    language: 'English',
    shelfLocation: 'Hall C, Rack 2'
  },
  {
    title: 'To Kill a Mockingbird',
    author: 'Harper Lee',
    isbn: '9780446310789',
    category: 'Fiction',
    publisher: 'Grand Central Publishing',
    description: 'A Pulitzer Prize-winning novel set in the American South, examining racism and injustice through the eyes of a young girl named Scout.',
    quantity: 4,
    availableCopies: 4,
    coverImage: '/uploads/fiction_cover.png',
    publicationYear: 1988,
    language: 'English',
    shelfLocation: 'Hall C, Rack 3'
  },
  {
    title: '1984',
    author: 'George Orwell',
    isbn: '9780451524935',
    category: 'Fiction',
    publisher: 'Signet Classics',
    description: 'A dystopian masterpiece depicting a totalitarian state governed by Big Brother, exploring themes of surveillance, truth, and rebellion.',
    quantity: 5,
    availableCopies: 5,
    coverImage: '/uploads/fiction_cover.png',
    publicationYear: 1950,
    language: 'English',
    shelfLocation: 'Hall C, Rack 4'
  }
];

const seedDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/library';
  console.log(`Connecting database for seeding at: ${uri}`);
  
  try {
    await mongoose.connect(uri);
    console.log('Connected. Clearing collections...');

    await Book.deleteMany();
    await User.deleteMany();
    await Borrow.deleteMany();
    await Review.deleteMany();
    await Notification.deleteMany();

    console.log('Inserting default users...');
    for (const u of users) {
      await User.create(u);
    }
    console.log('Default users created successfully!');

    console.log('Inserting default books...');
    await Book.insertMany(books);
    console.log('Default books created successfully!');

    console.log('SEEDING SUCCESS: Database initialized successfully!');
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('SEEDING ERROR: Seeding process failed!');
    console.error(error.message);
    process.exit(1);
  }
};

seedDB();
