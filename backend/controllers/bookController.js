const Book = require('../models/Book');
const Review = require('../models/Review');

// Recalculate book rating statistics helper
const updateBookRatings = async (bookId) => {
  const reviews = await Review.find({ bookId });
  const totalReviews = reviews.length;
  let averageRating = 0;

  if (totalReviews > 0) {
    const sum = reviews.reduce((acc, rev) => acc + rev.rating, 0);
    averageRating = Number((sum / totalReviews).toFixed(1));
  }

  await Book.findByIdAndUpdate(bookId, {
    averageRating,
    totalReviews
  });
};

// Get all books (Search, filter, sort, paginate)
const getBooks = async (req, res) => {
  try {
    const {
      search,
      title,
      author,
      isbn,
      category,
      publisher,
      language,
      sort,
      page = 1,
      limit = 10
    } = req.query;

    const query = {};

    // General keyword search across Title, Author, ISBN, Publisher, Category
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$or = [
        { title: searchRegex },
        { author: searchRegex },
        { isbn: searchRegex },
        { category: searchRegex },
        { publisher: searchRegex }
      ];
    }

    // Explicit field filters
    if (title) query.title = new RegExp(title, 'i');
    if (author) query.author = new RegExp(author, 'i');
    if (isbn) query.isbn = isbn.trim();
    if (category) query.category = category;
    if (publisher) query.publisher = new RegExp(publisher, 'i');
    if (language) query.language = language;

    // Sorting
    let sortOption = { createdAt: -1 }; // Default: Newest first
    if (sort) {
      if (sort === 'rating') sortOption = { averageRating: -1 };
      else if (sort === 'title_asc') sortOption = { title: 1 };
      else if (sort === 'title_desc') sortOption = { title: -1 };
      else if (sort === 'year_new') sortOption = { publicationYear: -1 };
      else if (sort === 'year_old') sortOption = { publicationYear: 1 };
    }

    const total = await Book.countDocuments(query);
    const books = await Book.find(query)
      .sort(sortOption)
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    res.status(200).json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      books
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get single book details + populated reviews
const getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ success: false, message: 'Book not found' });
    }

    // Get reviews and populate reviewer name
    const reviews = await Review.find({ bookId: book._id })
      .populate('userId', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      book,
      reviews
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Create a book (Admin/Librarian)
const createBook = async (req, res) => {
  try {
    const {
      title,
      author,
      isbn,
      category,
      publisher,
      description,
      quantity,
      publicationYear,
      language,
      shelfLocation
    } = req.body;

    const bookExists = await Book.findOne({ isbn });
    if (bookExists) {
      return res.status(400).json({ success: false, message: 'Book with this ISBN already exists' });
    }

    // Cover image path
    let coverImage = '';
    if (req.file) {
      coverImage = `/uploads/${req.file.filename}`;
    }

    const book = await Book.create({
      title,
      author,
      isbn,
      category,
      publisher,
      description,
      quantity: Number(quantity),
      availableCopies: Number(quantity), // Initially all copies are available
      coverImage,
      publicationYear: publicationYear ? Number(publicationYear) : undefined,
      language,
      shelfLocation
    });

    res.status(201).json({ success: true, message: 'Book added successfully', book });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update a book (Admin/Librarian)
const updateBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ success: false, message: 'Book not found' });
    }

    const updates = { ...req.body };

    // Handle quantity changes
    if (updates.quantity !== undefined) {
      const newQuantity = Number(updates.quantity);
      const diff = newQuantity - book.quantity;
      const newAvailable = book.availableCopies + diff;

      if (newAvailable < 0) {
        return res.status(400).json({
          success: false,
          message: `Cannot decrease quantity. ${Math.abs(newAvailable)} copies are currently borrowed.`
        });
      }
      updates.quantity = newQuantity;
      updates.availableCopies = newAvailable;
    }

    // Handle new cover upload
    if (req.file) {
      updates.coverImage = `/uploads/${req.file.filename}`;
    }

    const updatedBook = await Book.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    });

    res.status(200).json({ success: true, message: 'Book updated successfully', book: updatedBook });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete a book (Admin/Librarian)
const deleteBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ success: false, message: 'Book not found' });
    }

    // Verify copies are not currently borrowed
    if (book.availableCopies !== book.quantity) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete. Some copies of this book are currently issued to students.'
      });
    }

    await Book.findByIdAndDelete(req.params.id);
    // Delete associated reviews
    await Review.deleteMany({ bookId: req.params.id });

    res.status(200).json({ success: true, message: 'Book deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Add or edit review
const reviewBook = async (req, res) => {
  const { rating, reviewText } = req.body;
  const bookId = req.params.id;
  const userId = req.user._id;

  if (!rating || rating < 1 || rating > 5) {
    return res.status(400).json({ success: false, message: 'Provide rating between 1 and 5' });
  }

  try {
    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ success: false, message: 'Book not found' });
    }

    // Check if user already reviewed
    let review = await Review.findOne({ bookId, userId });

    if (review) {
      // Update review
      review.rating = Number(rating);
      review.reviewText = reviewText || '';
      await review.save();
    } else {
      // Create new review
      review = await Review.create({
        bookId,
        userId,
        rating: Number(rating),
        reviewText: reviewText || ''
      });
    }

    // Recalculate Book ratings
    await updateBookRatings(bookId);

    res.status(200).json({ success: true, message: 'Review saved successfully', review });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete review
const deleteReview = async (req, res) => {
  const bookId = req.params.id;
  const userId = req.user._id;

  try {
    const review = await Review.findOneAndDelete({ bookId, userId });

    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    // Recalculate Book ratings
    await updateBookRatings(bookId);

    res.status(200).json({ success: true, message: 'Review deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get dynamic book cover SVG
const getBookCover = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).send('Book not found');
    }

    const escapeHTML = (str) => {
      return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
    };

    const title = book.title;
    const author = book.author;
    const category = book.category;
    const isbn = book.isbn ? book.isbn.trim() : '';

    // Select dynamic design motif based on ISBN
    let gradientStart = '#3b82f6';
    let gradientEnd = '#1d4ed8';
    let icon = '';

    switch (isbn) {
      // 1. Computer Science
      case '9780132350884': // Clean Code
        gradientStart = '#0f172a'; // Deep slate
        gradientEnd = '#22c55e'; // Green
        icon = `<text x="50%" y="150" font-family="monospace" font-size="54" font-weight="900" fill="#22c55e" fill-opacity="0.15" text-anchor="middle">&lt;clean&gt;</text>
               <circle cx="200" cy="135" r="45" fill="none" stroke="white" stroke-width="2" stroke-opacity="0.1" />`;
        break;
      case '9780135957059': // The Pragmatic Programmer
        gradientStart = '#2e1065'; // Deep violet
        gradientEnd = '#3b82f6'; // Blue
        icon = `<path d="M170 120 L230 120 L200 160 Z" fill="none" stroke="white" stroke-width="3" stroke-opacity="0.2"/>
               <circle cx="200" cy="133" r="30" fill="none" stroke="white" stroke-width="2" stroke-opacity="0.15" />`;
        break;
      case '9780262033848': // Introduction to Algorithms
        gradientStart = '#172554'; // Dark blue
        gradientEnd = '#0d9488'; // Teal
        icon = `<circle cx="150" cy="100" r="8" fill="white" fill-opacity="0.2" />
               <circle cx="250" cy="100" r="8" fill="white" fill-opacity="0.2" />
               <circle cx="200" cy="160" r="8" fill="white" fill-opacity="0.2" />
               <line x1="150" y1="100" x2="200" y2="160" stroke="white" stroke-width="2" stroke-opacity="0.2" />
               <line x1="250" y1="100" x2="200" y2="160" stroke="white" stroke-width="2" stroke-opacity="0.2" />`;
        break;

      // 2. Natural Sciences
      case '9780553380163': // A Brief History of Time
        gradientStart = '#09090b'; // Black
        gradientEnd = '#581c87'; // Space purple
        icon = `<path d="M 200, 130 A 40,20 0 1,0 200,131" fill="none" stroke="white" stroke-width="2" stroke-opacity="0.25" />
               <circle cx="200" cy="130" r="5" fill="white" fill-opacity="0.6" />
               <circle cx="260" cy="110" r="2" fill="white" fill-opacity="0.5" />
               <circle cx="140" cy="150" r="3" fill="white" fill-opacity="0.4" />`;
        break;
      case '9780199291151': // The Selfish Gene
        gradientStart = '#022c22'; // Dark green
        gradientEnd = '#84cc16'; // Lime
        icon = `<path d="M160 90 Q180 120 200 90 T240 90 M160 150 Q180 120 200 150 T240 150" fill="none" stroke="white" stroke-width="3" stroke-opacity="0.2" />
               <line x1="180" y1="105" x2="180" y2="135" stroke="white" stroke-width="2" stroke-opacity="0.2" />
               <line x1="220" y1="105" x2="220" y2="135" stroke="white" stroke-width="2" stroke-opacity="0.2" />`;
        break;
      case '9780345331359': // Cosmos
        gradientStart = '#030712'; // Dark navy
        gradientEnd = '#d97706'; // Star gold
        icon = `<circle cx="200" cy="130" r="35" fill="none" stroke="white" stroke-width="1" stroke-dasharray="5,5" stroke-opacity="0.3" />
               <circle cx="200" cy="130" r="50" fill="none" stroke="white" stroke-width="1.5" stroke-opacity="0.2" />
               <circle cx="230" cy="90" r="8" fill="white" fill-opacity="0.3" />`;
        break;

      // 3. Social Sciences
      case '9780393317558': // Guns, Germs, and Steel
        gradientStart = '#451a03'; // Dark bronze
        gradientEnd = '#991b1b'; // Crimson
        icon = `<circle cx="200" cy="130" r="30" fill="none" stroke="white" stroke-width="4" stroke-opacity="0.15" />
               <path d="M 200,85 L 200,175 M 155,130 L 245,130" stroke="white" stroke-width="3" stroke-opacity="0.15" />`;
        break;
      case '9780062316097': // Sapiens
        gradientStart = '#1c1917'; // Charcoal
        gradientEnd = '#78716c'; // Grey
        icon = `<circle cx="200" cy="130" r="40" fill="none" stroke="white" stroke-width="2" stroke-opacity="0.15" />
               <path d="M 175 145 C 190 120, 210 120, 225 145" fill="none" stroke="white" stroke-width="4" stroke-opacity="0.2" stroke-linecap="round"/>`;
        break;
      case '9780374275631': // Thinking, Fast and Slow
        gradientStart = '#4a044e'; // Deep magenta
        gradientEnd = '#f59e0b'; // Gold
        icon = `<circle cx="175" cy="130" r="25" fill="white" fill-opacity="0.12" />
               <circle cx="225" cy="130" r="25" fill="white" fill-opacity="0.12" />`;
        break;

      // 4. Arts & Humanities
      case '9780714832470': // The Story of Art
        gradientStart = '#1e293b'; // Slate
        gradientEnd = '#eab308'; // Gold
        icon = `<path d="M 160 90 H 240 M 170 90 V 160 M 230 90 V 160 M 160 160 H 240" stroke="white" stroke-width="3" stroke-opacity="0.2" fill="none" />`;
        break;
      case '9780140135153': // Ways of Seeing
        gradientStart = '#881337'; // Crimson
        gradientEnd = '#4c1d95'; // Purple
        icon = `<path d="M140 130 Q200 90 260 130 Q200 170 140 130 Z" fill="none" stroke="white" stroke-width="3" stroke-opacity="0.2" />
               <circle cx="200" cy="130" r="15" fill="white" fill-opacity="0.15" />`;
        break;
      case '9780140449143': // The Republic
        gradientStart = '#14532d'; // Forest
        gradientEnd = '#64748b'; // Slate
        icon = `<path d="M150 160 L150 100 L250 100 L250 160 Z M175 100 L175 160 M200 100 L200 160 M225 100 L225 160" stroke="white" stroke-width="2" stroke-opacity="0.2" fill="none" />`;
        break;

      // 5. Biography
      case '9781451648539': // Steve Jobs
        gradientStart = '#09090b'; // Matte black
        gradientEnd = '#71717a'; // Silver
        icon = `<circle cx="200" cy="135" r="35" fill="none" stroke="white" stroke-width="4" stroke-opacity="0.15" />
               <circle cx="200" cy="135" r="5" fill="white" fill-opacity="0.2" />`;
        break;
      case '9780307594006': // The Diary of a Young Girl
        gradientStart = '#4c0519'; // Burgundy
        gradientEnd = '#cbd5e1'; // Parchment
        icon = `<rect x="160" y="95" width="80" height="70" rx="5" fill="none" stroke="white" stroke-width="3" stroke-opacity="0.2" />
               <line x1="200" y1="95" x2="200" y2="165" stroke="white" stroke-width="2" stroke-opacity="0.2" />`;
        break;
      case '9780316548182': // Long Walk to Freedom
        gradientStart = '#451a03'; // Brown
        gradientEnd = '#f97316'; // Orange
        icon = `<path d="M160 150 C160 110, 240 110, 240 150" fill="none" stroke="white" stroke-width="4" stroke-opacity="0.2" stroke-linecap="round" />
               <circle cx="200" cy="100" r="10" fill="white" fill-opacity="0.2" />`;
        break;

      // 6. Fiction
      case '9780547928227': // The Hobbit
        gradientStart = '#064e3b'; // Forest green
        gradientEnd = '#15803d'; // Green
        icon = `<circle cx="200" cy="130" r="35" fill="none" stroke="white" stroke-width="4" stroke-opacity="0.2" />
               <path d="M 180 130 Q 200 115 220 130" fill="none" stroke="white" stroke-width="2" stroke-opacity="0.2" />`;
        break;
      case '9780446310789': // To Kill a Mockingbird
        gradientStart = '#78350f'; // Rust
        gradientEnd = '#1e293b'; // Charcoal
        icon = `<path d="M150 140 Q170 110 200 130 T250 120" fill="none" stroke="white" stroke-width="3" stroke-opacity="0.2" stroke-linecap="round" />`;
        break;
      case '9780451524935': // 1984
        gradientStart = '#7f1d1d'; // Crimson red
        gradientEnd = '#18181b'; // Charcoal dark
        icon = `<circle cx="200" cy="130" r="25" fill="none" stroke="white" stroke-width="6" stroke-opacity="0.2" />
               <circle cx="200" cy="130" r="8" fill="white" fill-opacity="0.3" />`;
        break;

      default:
        // Default category fallback
        switch (category) {
          case 'Computer Science':
            gradientStart = '#0f172a';
            gradientEnd = '#2563eb';
            icon = `<text x="50%" y="150" font-family="'Courier New', monospace" font-size="64" font-weight="bold" fill="white" fill-opacity="0.15" text-anchor="middle">&lt;/&gt;</text>`;
            break;
          case 'Natural Sciences':
            gradientStart = '#064e3b';
            gradientEnd = '#059669';
            icon = `<circle cx="200" cy="140" r="40" fill="none" stroke="white" stroke-width="4" stroke-opacity="0.15" />`;
            break;
          case 'Social Sciences':
            gradientStart = '#7c2d12';
            gradientEnd = '#ea580c';
            icon = `<circle cx="200" cy="130" r="25" fill="none" stroke="white" stroke-width="4" stroke-opacity="0.15" />`;
            break;
          case 'Arts & Humanities':
            gradientStart = '#581c87';
            gradientEnd = '#db2777';
            icon = `<path d="M130 160 C 130 110, 270 110, 270 160" fill="none" stroke="white" stroke-width="4" stroke-opacity="0.15" />`;
            break;
          case 'Biography':
            gradientStart = '#18181b';
            gradientEnd = '#52525b';
            icon = `<circle cx="200" cy="120" r="20" fill="white" fill-opacity="0.15" />`;
            break;
          case 'Fiction':
            gradientStart = '#1e1b4b';
            gradientEnd = '#4338ca';
            icon = `<rect x="170" y="110" width="60" height="40" rx="5" fill="none" stroke="white" stroke-width="4" stroke-opacity="0.15" />`;
            break;
          default:
            gradientStart = '#3b82f6';
            gradientEnd = '#1d4ed8';
        }
    }

    // Split title into lines for display on the cover
    const words = title.split(' ');
    let lines = [];
    let currentLine = '';
    words.forEach(word => {
      if ((currentLine + ' ' + word).length > 20) {
        lines.push(currentLine.trim());
        currentLine = word;
      } else {
        currentLine += ' ' + word;
      }
    });
    if (currentLine) lines.push(currentLine.trim());
    lines = lines.slice(0, 4);

    let titleGroup = '';
    let startY = 220 - (lines.length - 1) * 15;
    lines.forEach((line, index) => {
      titleGroup += `<text x="50%" y="${startY + index * 32}" font-family="system-ui, -apple-system, sans-serif" font-size="22" font-weight="800" fill="#ffffff" text-anchor="middle" letter-spacing="-0.5">${escapeHTML(line)}</text>\n`;
    });

    // Title hashing function for color-shifting and motif layout updates to guarantee cover uniqueness
    const hashTitle = (str) => {
      let hash = 0;
      for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
      }
      return Math.abs(hash);
    };
    const titleHash = hashTitle(title);
    const hueRotation = titleHash % 360; // Hue shift between 0-360 degrees
    const scaleFactor = 0.85 + (titleHash % 4) * 0.1; // Scale between 0.85 and 1.15
    const translateX = (titleHash % 30) - 15; // X-offset -15 to 15px
    const translateY = (titleHash % 20) - 10; // Y-offset -10 to 10px

    // Select background image based on category
    let bgImage = 'cs_bg.png';
    switch (category) {
      case 'Computer Science': bgImage = 'cs_bg.png'; break;
      case 'Natural Sciences': bgImage = 'science_bg.png'; break;
      case 'Social Sciences': bgImage = 'social_bg.png'; break;
      case 'Arts & Humanities': bgImage = 'arts_bg.png'; break;
      case 'Biography': bgImage = 'biography_bg.png'; break;
      case 'Fiction': bgImage = 'fiction_bg.png'; break;
      default: bgImage = 'cs_bg.png';
    }

    const host = req.get('host');
    const protocol = req.protocol;
    const baseUrl = `${protocol}://${host}`;

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600" width="100%" height="100%">
      <defs>
        <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="8" stdDeviation="6" flood-color="#000000" flood-opacity="0.3"/>
        </filter>
        <linearGradient id="overlayGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#000000" stop-opacity="0.1" />
          <stop offset="60%" stop-color="#000000" stop-opacity="0.4" />
          <stop offset="100%" stop-color="#000000" stop-opacity="0.75" />
        </linearGradient>
        <filter id="hueShift">
          <feColorMatrix type="hueRotate" values="${hueRotation}" />
        </filter>
      </defs>

      <!-- Background Image from static assets with dynamic hue filter -->
      <image href="${baseUrl}/uploads/${bgImage}" width="400" height="600" preserveAspectRatio="xMidYMid slice" clip-path="inset(0% round 20px)" filter="url(#hueShift)" />

      <!-- Translucent Overlay to ensure perfect text readability -->
      <rect width="400" height="600" rx="20" fill="url(#overlayGrad)" />

      <!-- Cover Pattern Overlay -->
      <rect width="400" height="600" rx="20" fill="black" fill-opacity="0.05" />

      <!-- Inner Border -->
      <rect x="20" y="20" width="360" height="560" rx="12" fill="none" stroke="white" stroke-width="2" stroke-opacity="0.15" />

      <!-- Corner accents -->
      <path d="M 35 20 L 20 20 L 20 35" fill="none" stroke="white" stroke-width="4" stroke-opacity="0.3" stroke-linecap="round"/>
      <path d="M 365 20 L 380 20 L 380 35" fill="none" stroke="white" stroke-width="4" stroke-opacity="0.3" stroke-linecap="round"/>
      <path d="M 20 565 L 20 580 L 35 580" fill="none" stroke="white" stroke-width="4" stroke-opacity="0.3" stroke-linecap="round"/>
      <path d="M 380 565 L 380 580 L 365 580" fill="none" stroke="white" stroke-width="4" stroke-opacity="0.3" stroke-linecap="round"/>

      <!-- Decorative Category Icon (dynamically shifted and scaled) -->
      <g transform="translate(${translateX}, ${translateY}) scale(${scaleFactor})" transform-origin="200 130">
        ${icon}
      </g>

      <!-- Book Title -->
      <g filter="url(#shadow)">
        ${titleGroup}
      </g>

      <!-- Horizontal Divider -->
      <line x1="150" y1="${startY + lines.length * 32 + 10}" x2="250" y2="${startY + lines.length * 32 + 10}" stroke="white" stroke-width="2" stroke-opacity="0.3" stroke-linecap="round" />

      <!-- Book Author -->
      <text x="50%" y="${startY + lines.length * 32 + 45}" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="600" fill="#f3f4f6" text-anchor="middle" letter-spacing="1">${escapeHTML(author.toUpperCase())}</text>

      <!-- Bottom Category Label -->
      <rect x="110" y="515" width="180" height="30" rx="15" fill="white" fill-opacity="0.12" />
      <text x="50%" y="533" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="700" fill="#ffffff" text-anchor="middle" letter-spacing="1.5">${escapeHTML(category.toUpperCase())}</text>
    </svg>`;

    res.setHeader('Content-Type', 'image/svg+xml');
    res.send(svg);
  } catch (error) {
    res.status(500).send(error.message);
  }
};

module.exports = {
  getBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
  reviewBook,
  deleteReview,
  getBookCover
};
