const { Router } = require('express');
const tagController = require('../controllers/tagController');

const router = Router();

router.get('/popular', tagController.popularTags);

module.exports = router;
