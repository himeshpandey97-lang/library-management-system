const mongoose = require('mongoose');

const seedInMemoryDB = async () => {
  try {
    const Book = require('../models/Book');
    const User = require('../models/User');
    const Borrow = require('../models/Borrow');
    
    const booksCount = await Book.countDocuments();
    if (booksCount > 0) return; // Already seeded

    console.log('Seeding in-memory database with expanded 18-book catalog and category covers...');
    
    // Default users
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

    // Seed default users
    for (const u of users) {
      await User.create(u);
    }
    
    // Seed default books with dynamic cover image URLs or specific static assets
    const fs = require('fs');
    const path = require('path');
    const uploadDir = path.join(__dirname, '..', 'public', 'uploads');

    const isbnToFilename = {
      '9780132350884': 'clean_code.jpg',
      '9780135957059': 'pragmatic_programmer.jpg',
      '9780262033848': 'intro_algorithms.jpg',
      '9780553380163': 'brief_history_time.jpg',
      '9780199291151': 'selfish_gene.jpg',
      '9780345331359': 'cosmos.jpg',
      '9780393317558': 'guns_germs_steel.jpg',
      '9780062316097': 'sapiens.jpg',
      '9780374275631': 'thinking_fast_slow.jpg',
      '9780714832470': 'story_of_art.jpg',
      '9780140135153': 'ways_of_seeing.jpg',
      '9780140449143': 'republic.jpg',
      '9781451648539': 'steve_jobs.jpg',
      '9780307594006': 'diary_young_girl.jpg',
      '9780316548182': 'long_walk_freedom.jpg',
      '9780547928227': 'hobbit.jpg',
      '9780446310789': 'mockingbird.jpg',
      '9780451524935': '1984_novel.jpg'
    };

    const seededBooks = books.map(b => {
      const bookId = new mongoose.Types.ObjectId();
      const filename = isbnToFilename[b.isbn.trim()];
      let coverImage = `/api/books/${bookId}/cover`;

      if (filename && fs.existsSync(path.join(uploadDir, filename))) {
        coverImage = `/uploads/${filename}`;
      } else {
        const pngFilename = filename ? filename.replace('.jpg', '.png') : null;
        if (pngFilename && fs.existsSync(path.join(uploadDir, pngFilename))) {
          coverImage = `/uploads/${pngFilename}`;
        }
      }

      return {
        ...b,
        _id: bookId,
        coverImage
      };
    });
    await Book.insertMany(seededBooks);

    // Create a sample overdue borrow record for the default student user to test fines
    const studentUser = await User.findOne({ email: 'student@library.com' });
    const cleanCodeBook = await Book.findOne({ isbn: '9780132350884' });

    if (studentUser && cleanCodeBook) {
      const borrowDate = new Date();
      borrowDate.setDate(borrowDate.getDate() - 20); // Borrowed 20 days ago
      
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() - 6); // Due 6 days ago (14 days borrow period)

      await Borrow.create({
        bookId: cleanCodeBook._id,
        userId: studentUser._id,
        borrowDate,
        dueDate,
        status: 'borrowed'
      });

      // Update available copies
      cleanCodeBook.availableCopies -= 1;
      await cleanCodeBook.save();

      // Increment user borrow count
      studentUser.borrowCount += 1;
      await studentUser.save();
    }

    console.log('Seeded database successfully with default user (admin@library.com / admin123) and student (student@library.com / student123)!');
  } catch (error) {
    console.error('Seeding in-memory database failed:', error.message);
  }
};

let mongoServerInstance = null;

const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/library';
  
  try {
    // Attempt real MongoDB connection
    const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 2000 });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    // Auto-seed the database if empty
    await seedInMemoryDB();
    return;
  } catch (error) {
    console.warn(`Real MongoDB connection failed on ${uri}: ${error.message}`);
    console.log('Attempting to spin up an in-memory MongoDB server fallback...');
  }

  try {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    mongoServerInstance = await MongoMemoryServer.create();
    const memoryUri = mongoServerInstance.getUri();
    
    console.log(`Starting in-memory database: ${memoryUri}`);
    await mongoose.connect(memoryUri);
    console.log('MongoDB (In-Memory) Connected successfully!');

    // Automatically seed the database
    await seedInMemoryDB();
  } catch (memError) {
    console.error(`In-Memory database startup failed: ${memError.message}`);
    console.log('Verify internet access for downloading the in-memory binary, or run a local MongoDB server.');
  }
};

// Clean up in-memory MongoDB on process exit
const cleanup = async () => {
  try {
    if (mongoServerInstance) {
      console.log('Stopping in-memory MongoDB server...');
      await mongoServerInstance.stop();
    }
  } catch (err) {
    console.error('Error stopping in-memory MongoDB server:', err.message);
  }
};

process.on('SIGINT', async () => {
  await cleanup();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await cleanup();
  process.exit(0);
});

module.exports = connectDB;
