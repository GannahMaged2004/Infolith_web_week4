require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../src/models/User');
const Post = require('../src/models/Post');
const Comment = require('../src/models/Comment');

async function seed() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required');
  await mongoose.connect(process.env.MONGODB_URI);
  await Promise.all([User.deleteMany(), Post.deleteMany(), Comment.deleteMany()]);

  const [ada, sam] = await User.create([
    { name: 'Ada Developer', email: 'ada@example.com', password: 'Password123!' },
    { name: 'Sam Reader', email: 'sam@example.com', password: 'Password123!' }
  ]);
  const post = await Post.create({
    title: 'Welcome to the Blog API',
    content: 'This post was created by the seed script.',
    author: ada.id
  });
  await Comment.create({ content: 'The API is ready!', author: sam.id, post: post.id });
  console.log('Seed complete. Login: ada@example.com / Password123!');
}

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
