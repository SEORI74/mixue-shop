const express = require('express');
const controller = require('../controllers/productController');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.get('/', asyncHandler(controller.listProducts));
router.get('/:id', asyncHandler(controller.getProduct));
router.post('/', asyncHandler(controller.createProduct));
router.put('/:id', asyncHandler(controller.updateProduct));
router.delete('/:id', asyncHandler(controller.deleteProduct));

module.exports = router;
