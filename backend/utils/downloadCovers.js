const fs = require('fs');
const path = require('path');
const https = require('https');

const uploadDir = path.join(__dirname, '..', 'public', 'uploads');

// Ensure upload directory exists
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const books = [
  { title: 'Clean Code: A Handbook of Agile Software Craftsmanship', isbn: '9780132350884', filename: 'clean_code.jpg' },
  { title: 'The Pragmatic Programmer: Your Journey to Mastery', isbn: '9780135957059', filename: 'pragmatic_programmer.jpg' },
  { title: 'Introduction to Algorithms', isbn: '9780262033848', filename: 'intro_algorithms.jpg' },
  { title: 'A Brief History of Time', isbn: '9780553380163', filename: 'brief_history_time.jpg' },
  { title: 'The Selfish Gene', isbn: '9780199291151', filename: 'selfish_gene.jpg' },
  { title: 'Cosmos', isbn: '9780345331359', filename: 'cosmos.jpg' },
  { title: 'Guns, Germs, and Steel', isbn: '9780393317558', filename: 'guns_germs_steel.jpg' },
  { title: 'Sapiens: A Brief History of Humankind', isbn: '9780062316097', filename: 'sapiens.jpg' },
  { title: 'Thinking, Fast and Slow', isbn: '9780374275631', filename: 'thinking_fast_slow.jpg' },
  { title: 'The Story of Art', isbn: '9780714832470', filename: 'story_of_art.jpg' },
  { title: 'Ways of Seeing', isbn: '9780140135153', filename: 'ways_of_seeing.jpg' },
  { title: 'The Republic', isbn: '9780140449143', filename: 'republic.jpg' },
  { title: 'Steve Jobs', isbn: '9781451648539', filename: 'steve_jobs.jpg' },
  { title: 'The Diary of a Young Girl', isbn: '9780307594006', filename: 'diary_young_girl.jpg' },
  { title: 'Long Walk to Freedom', isbn: '9780316548182', filename: 'long_walk_freedom.jpg' },
  { title: 'The Hobbit', isbn: '9780547928227', filename: 'hobbit.jpg' },
  { title: 'To Kill a Mockingbird', isbn: '9780446310789', filename: 'mockingbird.jpg' },
  { title: '1984', isbn: '9780451524935', filename: '1984_novel.jpg' }
];

const downloadImage = (url, dest) => {
  return new Promise((resolve, reject) => {
    // We add default=false to get 404 status code if cover does not exist
    const finalUrl = `${url}?default=false`;
    
    https.get(finalUrl, (response) => {
      // Handle redirects
      if (response.statusCode === 301 || response.statusCode === 302) {
        downloadImage(response.headers.location, dest).then(resolve).catch(reject);
        return;
      }

      if (response.statusCode !== 200) {
        reject(new Error(`Failed to get image, status code: ${response.statusCode}`));
        return;
      }

      const file = fs.createWriteStream(dest);
      response.pipe(file);
      file.on('finish', () => {
        file.close();
        resolve();
      });
    }).on('error', (err) => {
      fs.unlink(dest, () => {}); // Delete temp file
      reject(err);
    });
  });
};

const run = async () => {
  console.log(`Starting to download ${books.length} book covers from Open Library...`);
  
  for (const book of books) {
    const dest = path.join(uploadDir, book.filename);
    const url = `https://covers.openlibrary.org/b/isbn/${book.isbn}-L.jpg`;
    
    console.log(`Downloading: "${book.title}" (${book.isbn}) ...`);
    try {
      await downloadImage(url, dest);
      console.log(`Successfully saved cover: ${book.filename}`);
    } catch (err) {
      console.error(`Failed to download cover for "${book.title}": ${err.message}`);
    }
  }
  console.log('Cover download task complete!');
};

run();
