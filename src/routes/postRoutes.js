const router = require('express').Router();
const protect = require('../middleware/authMiddleware');
const posts = require('../controllers/postController');
const comments = require('../controllers/commentController');

router.route('/').get(posts.listPosts).post(protect, posts.createPost);
router.route('/:postId').get(posts.getPost).patch(protect, posts.updatePost).delete(protect, posts.deletePost);
router.post('/:postId/comments', protect, comments.createComment);
router.patch('/:postId/comments/:commentId', protect, comments.updateComment);
router.delete('/:postId/comments/:commentId', protect, comments.deleteComment);

module.exports = router;
