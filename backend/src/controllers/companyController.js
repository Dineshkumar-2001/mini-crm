const { validationResult } = require('express-validator');
const Company = require('../models/Company');
const { Lead } = require('../models/Lead');

const createCompany = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { name, industry, location } = req.body;
    const company = await Company.create({
      name: name.trim(),
      industry: industry.trim(),
      location: location.trim(),
      createdBy: req.user._id,
    });

    res.status(201).json({ company });
  } catch (error) {
    next(error);
  }
};

const getCompanies = async (req, res, next) => {
  try {
    const companies = await Company.find().sort({ createdAt: -1 });
    res.json({ companies });
  } catch (error) {
    next(error);
  }
};

const getCompanyById = async (req, res, next) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    const leads = await Lead.find({
      company: company._id,
      isDeleted: false,
    })
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 });

    res.json({ company, leads });
  } catch (error) {
    next(error);
  }
};

module.exports = { createCompany, getCompanies, getCompanyById };