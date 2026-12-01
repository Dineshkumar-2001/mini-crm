const express = require('express');
const { body } = require('express-validator');
const {
  createCompany,
  getCompanies,
  getCompanyById,
} = require('../controllers/companyController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(getCompanies)
  .post(
    [
      body('name').trim().notEmpty().withMessage('Company name is required'),
      body('industry').trim().notEmpty().withMessage('Industry is required'),
      body('location').trim().notEmpty().withMessage('Location is required'),
    ],
    createCompany
  );

router.get('/:id', getCompanyById);

module.exports = router;