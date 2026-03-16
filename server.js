import express from 'express';
import 'dotenv/config';
import connectDB from './db/connection.js';
import bookRoutes from './routes/bookRoutes.js';


const app = express();
const PORT = process.env.PORT || 7001;

// Middleware
app.use(express.json());

// Routes
app.use('/api/books', bookRoutes);

// Connect to database and start server
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});