process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';

const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const jwt = require('jsonwebtoken');

const app = require('../src/app');
const User = require('../src/models/User');
const Post = require('../src/models/Post');
const Comment = require('../src/models/Comment');

function stub(object, method, implementation) {
  const original = object[method];
  object[method] = implementation;
  return () => {
    object[method] = original;
  };
}

test('POST /api/auth/register returns a token and public user data', async () => {
  const restore = stub(User, 'create', async ({ name, email }) => ({
    id: 'user-123',
    name,
    email
  }));

  try {
    const response = await request(app).post('/api/auth/register').send({
      name: 'Alex',
      email: 'alex@example.com',
      password: 'Password123!'
    });

    assert.equal(response.status, 201);
    assert.equal(response.body.user.name, 'Alex');
    assert.equal(response.body.user.email, 'alex@example.com');
    assert.equal(typeof response.body.token, 'string');
  } finally {
    restore();
  }
});

test('POST /api/posts rejects requests without a bearer token', async () => {
  const response = await request(app).post('/api/posts').send({
    title: 'Blocked post',
    content: 'This should fail without auth.'
  });

  assert.equal(response.status, 401);
  assert.equal(response.body.error.message, 'Authentication token is required');
});

test('GET /api/posts returns paginated posts', async () => {
  const restoreFind = stub(Post, 'find', () => {
    const chain = {
      populate() {
        return chain;
      },
      sort() {
        return chain;
      },
      skip() {
        return chain;
      },
      limit() {
        return Promise.resolve([
          {
            _id: 'post-1',
            title: 'Hello world',
            content: 'A seeded post'
          }
        ]);
      }
    };
    return chain;
  });
  const restoreCount = stub(Post, 'countDocuments', async () => 1);

  try {
    const response = await request(app).get('/api/posts?page=1&limit=10');

    assert.equal(response.status, 200);
    assert.equal(response.body.posts.length, 1);
    assert.equal(response.body.pagination.total, 1);
    assert.equal(response.body.pagination.pages, 1);
  } finally {
    restoreFind();
    restoreCount();
  }
});

test('POST /api/posts/:postId/comments creates a nested comment for an authenticated user', async () => {
  const restoreVerify = stub(jwt, 'verify', () => ({ sub: 'user-123' }));
  const restoreUser = stub(User, 'findById', async () => ({
    id: 'user-123',
    name: 'Alex',
    email: 'alex@example.com'
  }));
  const restoreExists = stub(Post, 'exists', async () => true);
  const restoreCreate = stub(Comment, 'create', async ({ content, post, author }) => ({
    _id: 'comment-1',
    content,
    post,
    author,
    async populate() {
      return this;
    }
  }));

  try {
    const response = await request(app)
      .post('/api/posts/post-1/comments')
      .set('Authorization', 'Bearer token-value')
      .send({ content: 'Nice post!' });

    assert.equal(response.status, 201);
    assert.equal(response.body.comment.content, 'Nice post!');
    assert.equal(response.body.comment.post, 'post-1');
  } finally {
    restoreVerify();
    restoreUser();
    restoreExists();
    restoreCreate();
  }
});
