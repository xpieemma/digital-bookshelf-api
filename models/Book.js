import mongoose from 'mongoose';

const bookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
  },
  author: {
    type: String,
    required: [true, 'Author is required'],
    trim: true,
  },
  isbn: {
    type: String,
    unique: true,
    sparse: true, // allows multiple null/undefined values but still enforces uniqueness on non-null values
    trim: true,
  },
  publishedDate: {
    type: Date,
  },
  inStock: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true, // adds createdAt and updatedAt automatically
});

const Book = mongoose.model('Book', bookSchema);

export default Book;