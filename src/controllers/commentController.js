const Post = require('../models/Post');
const Comment = require('../models/Comment');
const ApiError = require('../utils/ApiError');

async function createComment(req, res) {
  if (!req.body.content) throw new ApiError(400, 'Comment content is required');
  if (!(await Post.exists({ _id: req.params.postId }))) throw new ApiError(404, 'Post not found');

  const comment = await Comment.create({
    content: req.body.content,
    post: req.params.postId,
    author: req.user.id
  });
  await comment.populate('author', 'name');
  res.status(201).json({ comment });
}

async function updateComment(req, res) {
  const comment = await Comment.findOne({ _id: req.params.commentId, post: req.params.postId });
  if (!comment) throw new ApiError(404, 'Comment not found');
  if (comment.author.toString() !== req.user.id) throw new ApiError(403, 'You can only edit your own comments');
  if (!req.body.content) throw new ApiError(400, 'Comment content is required');

  comment.content = req.body.content;
  await comment.save();
  await comment.populate('author', 'name');
  res.json({ comment });
}

async function deleteComment(req, res) {
  const comment = await Comment.findOne({ _id: req.params.commentId, post: req.params.postId });
  if (!comment) throw new ApiError(404, 'Comment not found');
  if (comment.author.toString() !== req.user.id) throw new ApiError(403, 'You can only delete your own comments');
  await comment.deleteOne();
  res.status(204).send();
}

module.exports = { createComment, updateComment, deleteComment };
