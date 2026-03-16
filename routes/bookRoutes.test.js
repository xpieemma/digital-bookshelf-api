import request from 'supertest';
import mongoose from 'mongoose';
import app from '../app.js';
import Book from '../models/Book.js';


describe('Book API Endpoints', () => {
  beforeAll(async () => {
    const mongoUri = process.env.MONGO_URL;
    await mongoose.connect(mongoUri);
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    // Clear the database before each test
    await Book.deleteMany({});
  });

  describe('POST /api/books', () => {
    it('should create a new book', async () => {
      const newBook = {
        title: 'The Great Gatsby',
        author: 'F. Scott Fitzgerald',
        isbn: '9780743273565',
        publishedDate: '1925-04-10'
      };

      const res = await request(app)
        .post('/api/books')
        .send(newBook)
        .expect(201);

      expect(res.body).toHaveProperty('_id');
      expect(res.body.title).toBe(newBook.title);
      expect(res.body.author).toBe(newBook.author);
      expect(res.body.isbn).toBe(newBook.isbn);
      expect(res.body.inStock).toBe(true); 
    });

    it('should return 400 if title is missing', async () => {
      const invalidBook = {
        author: 'Missing title',
        isbn: '1234567890'
      };

      const res = await request(app)
        .post('/api/books')
        .send(invalidBook)
        .expect(400);

      expect(res.body.message).toMatch(/title.*required/i);
    });

    it('should return 400 if ISBN is duplicate', async () => {
      const book = {
        title: 'Book 1',
        author: 'Author 1',
        isbn: '1111111111'
      };
      await Book.create(book); // insert first

      const duplicate = {
        title: 'Book 2',
        author: 'Author 2',
        isbn: '1111111111'
      };

      const res = await request(app)
        .post('/api/books')
        .send(duplicate)
        .expect(400);

      expect(res.body.message).toBe('ISBN must be unique');
    });
  });

  describe('GET /api/books', () => {
    it('should return an empty array initially', async () => {
      const res = await request(app)
        .get('/api/books')
        .expect(200);

      expect(res.body).toEqual([]);
    });

    it('should return all books', async () => {
      const books = [
        { title: 'Book 1', author: 'Author 1', isbn: '111' },
        { title: 'Book 2', author: 'Author 2', isbn: '222' }
      ];
      await Book.insertMany(books);

      const res = await request(app)
        .get('/api/books')
        .expect(200);

      expect(res.body).toHaveLength(2);
      expect(res.body[0].title).toBe('Book 1');
      expect(res.body[1].title).toBe('Book 2');
    });
  });

  describe('GET /api/books/:id', () => {
    it('should return a single book by ID', async () => {
      const book = await Book.create({
        title: 'Test Book',
        author: 'Test Author',
        isbn: '999'
      });

      const res = await request(app)
        .get(`/api/books/${book._id}`)
        .expect(200);

      expect(res.body.title).toBe(book.title);
      expect(res.body.author).toBe(book.author);
    });

    it('should return 404 if book not found', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .get(`/api/books/${fakeId}`)
        .expect(404);

      expect(res.body.message).toBe('Book not found');
    });

    it('should return 500 for invalid ID format (or 400 depending on your implementation)', async () => {
      
      const res = await request(app)
        .get('/api/books/invalid-id')
        .expect(500); 

      expect(res.body.message).toBeDefined();
    });
  });

  describe('PUT /api/books/:id', () => {
    it('should update a book', async () => {
      const book = await Book.create({
        title: 'Old Title',
        author: 'Old Author',
        isbn: '123'
      });

      const updates = {
        title: 'New Title',
        inStock: false
      };

      const res = await request(app)
        .put(`/api/books/${book._id}`)
        .send(updates)
        .expect(200);

      expect(res.body.title).toBe('New Title');
      expect(res.body.inStock).toBe(false);
      expect(res.body.author).toBe('Old Author'); 
    });

    it('should return 404 if book not found', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .put(`/api/books/${fakeId}`)
        .send({ title: 'Anything' })
        .expect(404);

      expect(res.body.message).toBe('Book not found');
    });

    it('should return 400 if trying to update to a duplicate ISBN', async () => {
      const book1 = await Book.create({
        title: 'Book 1',
        author: 'Author 1',
        isbn: '111'
      });
      const book2 = await Book.create({
        title: 'Book 2',
        author: 'Author 2',
        isbn: '222'
      });

      const res = await request(app)
        .put(`/api/books/${book2._id}`)
        .send({ isbn: '111' }) // try to set duplicate ISBN
        .expect(400);

      expect(res.body.message).toBe('ISBN must be unique');
    });
  });

  describe('DELETE /api/books/:id', () => {
    it('should delete a book', async () => {
      const book = await Book.create({
        title: 'To Delete',
        author: 'Delete Author',
        isbn: '999'
      });

      const res = await request(app)
        .delete(`/api/books/${book._id}`)
        .expect(200);

      expect(res.body.message).toBe('Book deleted successfully');

      // Verify it's gone
      const deletedBook = await Book.findById(book._id);
      expect(deletedBook).toBeNull();
    });

    it('should return 404 if book not found', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .delete(`/api/books/${fakeId}`)
        .expect(404);

      expect(res.body.message).toBe('Book not found');
    });
  });
});