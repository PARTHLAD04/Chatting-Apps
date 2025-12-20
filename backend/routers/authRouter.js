const express = require('express');
const User = require('../models/User.js');
const router = express.Router();
const { authMiddleware, generateToken } = require('../middleware/authMiddleware.js');


// Create Person
router.post('/signup', async (req, res) => {
    try {
        const data = req.body;
        const newUser = new User(data);
        const response = await newUser.save();
        console.log('Person created successfully');

        

        // Generate JWT token
        const payload = {
            id: response.id,
            email: response.email
        };
        console.log('Payload for Token:', JSON.stringify(payload));
        const token = generateToken(payload);
        console.log('Generated Token:', token);
        res.status(201).json({ response: response, token: token });

    } catch (err) {
        console.error('Error creating person:', err);
        res.status(500).send({ error: 'Internal Server Error' });
    }
});


router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email: email });
        if (!user) {
            return res.status(401).json({ message: 'Authentication failed. User not found.' });
        }
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Authentication failed. Wrong password.' });
        }
        // Generate JWT token
        const payload = {
            id: user.id,
            email: user.email
        };
        console.log('Payload for Token:', JSON.stringify(payload));
        const token = generateToken(payload);
        console.log('Generated Token:', token);
        res.status(201).json({ response: user, token: token });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
});


router.get('/me', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(401).json({ message: 'Authentication failed. User not found.' });
        }
        res.json({ message: "fetch succesfully", res: user });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
});

module.exports = router;
