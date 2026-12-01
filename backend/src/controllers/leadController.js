const { validationResult } = require('express-validator');
const { Lead, LEAD_STATUSES } = require('../models/Lead');
const User = require('../models/User');
const Company = require('../models/Company');

const createLead = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { name, email, phone, status, assignedTo, company } = req.body;

    const assignee = await User.findById(assignedTo);
    if (!assignee) {
      return res.status(400).json({ message: 'Assigned user does not exist' });
    }

    let companyId = null;
    if (company) {
      const foundCompany = await Company.findById(company);
      if (!foundCompany) {
        return res.status(400).json({ message: 'Selected company does not exist' });
      }
      companyId = foundCompany._id;
    }

    const lead = await Lead.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone.trim(),
      status: status || 'New',
      assignedTo: assignee._id,
      company: companyId,
      isDeleted: false,
      deletedAt: null,
    });

    const populated = await Lead.findById(lead._id)
      .populate('assignedTo', 'name email')
      .populate('company', 'name industry location');

    res.status(201).json({ lead: populated });
  } catch (error) {
    next(error);
  }
};

const getLeads = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 6, 1), 50);
    const search = (req.query.search || '').trim();
    const status = (req.query.status || '').trim();

    const filter = { isDeleted: false };

    if (status && status !== 'All') {
      if (!LEAD_STATUSES.includes(status)) {
        return res.status(400).json({ message: 'Invalid lead status filter' });
      }
      filter.status = status;
    }

    if (search) {
      const regex = new RegExp(search, 'i');
      filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
    }

    const totalItems = await Lead.countDocuments(filter);
    const totalPages = Math.max(Math.ceil(totalItems / limit), 1);
    const safePage = Math.min(page, totalPages);

    const leads = await Lead.find(filter)
      .populate('assignedTo', 'name email')
      .populate('company', 'name industry location')
      .sort({ createdAt: -1 })
      .skip((safePage - 1) * limit)
      .limit(limit);

    res.json({
      leads,
      pagination: {
        page: safePage,
        limit,
        totalItems,
        totalPages,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getLeadById = async (req, res, next) => {
  try {
    const lead = await Lead.findOne({ _id: req.params.id, isDeleted: false })
      .populate('assignedTo', 'name email')
      .populate('company', 'name industry location');

    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    res.json({ lead });
  } catch (error) {
    next(error);
  }
};

const updateLead = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const lead = await Lead.findOne({ _id: req.params.id, isDeleted: false });
    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    const { name, email, phone, status, assignedTo, company } = req.body;

    if (assignedTo) {
      const assignee = await User.findById(assignedTo);
      if (!assignee) {
        return res.status(400).json({ message: 'Assigned user does not exist' });
      }
      lead.assignedTo = assignee._id;
    }

    if (company !== undefined) {
      if (company === '' || company === null) {
        lead.company = null;
      } else {
        const foundCompany = await Company.findById(company);
        if (!foundCompany) {
          return res.status(400).json({ message: 'Selected company does not exist' });
        }
        lead.company = foundCompany._id;
      }
    }

    if (name !== undefined) lead.name = name.trim();
    if (email !== undefined) lead.email = email.toLowerCase().trim();
    if (phone !== undefined) lead.phone = phone.trim();
    if (status !== undefined) lead.status = status;

    await lead.save();

    const populated = await Lead.findById(lead._id)
      .populate('assignedTo', 'name email')
      .populate('company', 'name industry location');

    res.json({ lead: populated });
  } catch (error) {
    next(error);
  }
};

const updateLeadStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!LEAD_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    const lead = await Lead.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      { status },
      { new: true }
    )
      .populate('assignedTo', 'name email')
      .populate('company', 'name industry location');

    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    res.json({ lead });
  } catch (error) {
    next(error);
  }
};

const softDeleteLead = async (req, res, next) => {
  try {
    const lead = await Lead.findOne({ _id: req.params.id, isDeleted: false });
    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    lead.isDeleted = true;
    lead.deletedAt = new Date();
    await lead.save();

    res.json({ message: 'Lead soft deleted successfully', id: lead._id });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createLead,
  getLeads,
  getLeadById,
  updateLead,
  updateLeadStatus,
  softDeleteLead,
};