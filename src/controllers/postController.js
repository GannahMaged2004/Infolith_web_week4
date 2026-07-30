const Post = require('../models/Post');
const Comment = require('../models/Comment');
const ApiError = require('../utils/ApiError');

async function listPosts(req, res) {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 50);
  const [posts, total] = await Promise.all([
    Post.find().populate('author', 'name').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Post.countDocuments()
  ]);
  res.json({ posts, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
}

async function getPost(req, res) {
  const post = await Post.findById(req.params.postId).populate('author', 'name');
  if (!post) throw new ApiError(404, 'Post not found');
  const comments = await Comment.find({ post: post.id })
    .populate('author', 'name')
    .sort({ createdAt: 1 });
  res.json({ post, comments });
}

async function createPost(req, res) {
  const { title, content } = req.body;
  if (!title || !content) throw new ApiError(400, 'Title and content are required');
  const post = await Post.create({ title, content, author: req.user.id });
  await post.populate('author', 'name');
  res.status(201).json({ post });
}

async function updatePost(req, res) {
  const post = await Post.findById(req.params.postId);
  if (!post) throw new ApiError(404, 'Post not found');
  if (post.author.toString() !== req.user.id) throw new ApiError(403, 'You can only edit your own posts');

  if (req.body.title !== undefined) post.title = req.body.title;
  if (req.body.content !== undefined) post.content = req.body.content;
  await post.save();
  await post.populate('author', 'name');
  res.json({ post });
}

async function deletePost(req, res) {
  const post = await Post.findById(req.params.postId);
  if (!post) throw new ApiError(404, 'Post not found');
  if (post.author.toString() !== req.user.id) throw new ApiError(403, 'You can only delete your own posts');

  await Promise.all([post.deleteOne(), Comment.deleteMany({ post: post.id })]);
  res.status(204).send();
}

module.exports = { listPosts, getPost, createPost, updatePost, deletePost };
