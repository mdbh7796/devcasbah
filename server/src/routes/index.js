const { Router } = require('express');
const authRoutes = require('./auth');
const postRoutes = require('./posts');
const commentRoutes = require('./comments');
const categoryRoutes = require('./categories');
const userRoutes = require('./users');
const tagRoutes = require('./tags');

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'devcasbah-api', time: new Date().toISOString() });
});

router.use('/auth', authRoutes);
router.use('/posts', postRoutes);
router.use('/comments', commentRoutes);
router.use('/categories', categoryRoutes);
router.use('/users', userRoutes);
router.use('/tags', tagRoutes);

module.exports = router;
