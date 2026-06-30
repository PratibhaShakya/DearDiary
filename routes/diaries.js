const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Diary = require('../models/Diary');

const JWT_SECRET = process.env.JWT_SECRET || 'secretkey';

// Middleware to verify token
const auth = (req, res, next) => {
    const token = req.header('x-auth-token') || req.header('Authorization')?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ msg: 'No token, authorization denied' });

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded.user;
        next();
    } catch (err) {
        res.status(401).json({ msg: 'Token is not valid' });
    }
};

// @route   GET /api/diaries
// @desc    Get all diaries for a user
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        const diaries = await Diary.find({ user: req.user.id }).sort({ createdAt: -1 });
        res.json(diaries);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST /api/diaries
// @desc    Create a new diary collection
// @access  Private
router.post('/', auth, async (req, res) => {
    const { name, startDate, endDate, color } = req.body;

    try {
        const newDiary = new Diary({
            user: req.user.id,
            name,
            startDate,
            endDate,
            color
        });

        const diary = await newDiary.save();
        res.json(diary);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   DELETE /api/diaries/:id
// @desc    Delete a diary collection
// @access  Private
router.delete('/:id', auth, async (req, res) => {
    try {
        const diary = await Diary.findById(req.params.id);

        if (!diary) {
            return res.status(404).json({ msg: 'Diary not found' });
        }

        // Check user
        if (diary.user.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'User not authorized' });
        }

        await Diary.findByIdAndDelete(req.params.id);

        res.json({ msg: 'Diary removed' });
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Diary not found' });
        }
        res.status(500).send('Server Error');
    }
});

module.exports = router;
