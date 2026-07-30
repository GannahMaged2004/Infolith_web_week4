const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const authRoutes = require('./routes/authRoutes');
const postRoutes = require('./routes/postRoutes');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const app = express();

app.use(cors());
app.use(express.json({ limit: '100kb' }));
app.use(morgan(process.env.NODE_ENV === 'test' ? 'tiny' : 'dev'));

app.get('/', (_req, res) => {
  res.json({
    name: 'Blog REST API',
    status: 'ok',
    endpoints: {
      auth: '/api/auth',
      posts: '/api/posts',
      health: '/api/health'
    }
  });
});

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
