const express = require('express');
const router = express.Router();
const User = require('../models/User'); // Assuming these exist based on user context
const Role = require('../models/Role');
const { protect, authorize } = require('../middleware/auth');

/**
 * AI Tutor Configuration
 * Prefers Groq for speed, fallbacks to OpenAI or rule-based.
 */
let openai = null;
let aiProvider = 'none';
let aiModel = 'llama-3.1-8b-instant';

try {
    const { OpenAI } = require('openai');

    if (process.env.GROQ_API_KEY) {
        openai = new OpenAI({
            apiKey: process.env.GROQ_API_KEY,
            baseURL: 'https://api.groq.com/openai/v1'
        });
        aiProvider = 'groq';
        aiModel = 'llama-3.1-8b-instant';
        console.log('✅ AI Tutor: Using Groq API');
    } else if (process.env.OPENAI_API_KEY) {
        openai = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY
        });
        aiProvider = 'openai';
        aiModel = 'gpt-3.5-turbo';
        console.log('✅ AI Tutor: Using OpenAI API');
    } else {
        console.log('ℹ️ AI Tutor: No API key configured - using rule-based mode');
    }
} catch (error) {
    console.log('⚠️ AI Tutor initialization error:', error.message);
}

// @route   POST /api/tutor/recommend
// @desc    Get AI-powered learning recommendations
router.post('/recommend', protect, authorize('student'), async (req, res) => {
    try {
        const { roleId, skillGaps } = req.body;
        const user = await User.findById(req.user._id).populate('skills.skillId');

        if (!openai) {
            return res.json({
                recommendations: generateFallbackRecommendations(skillGaps || [], user),
                mode: 'rule-based'
            });
        }

        const userSkills = user.skills.map(s => ({
            name: s.skillId.name,
            sci: Math.round(s.sci),
            lastUsed: s.lastUsedDate
        }));

        const prompt = buildRecommendationPrompt(userSkills, skillGaps);
        const completion = await openai.chat.completions.create({
            model: aiModel,
            messages: [
                { role: "system", content: "You are an expert career coach and programming tutor." },
                { role: "user", content: prompt }
            ]
        });

        res.json({
            recommendations: completion.choices[0].message.content,
            mode: `ai-powered (${aiProvider})`
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// @route   POST /api/tutor/chat
// @desc    Interactive chat with AI tutor
router.post('/chat', protect, authorize('student'), async (req, res) => {
    try {
        const { message, conversationHistory } = req.body;
        const user = await User.findById(req.user._id).populate('skills.skillId');

        if (!openai) {
            return res.json({
                reply: "I'm currently in basic mode. Please configure API keys for full AI power.",
                mode: 'fallback'
            });
        }

        const messages = [
            { role: "system", content: `You are a helpful AI tutor for TalentBridge. User Context: ${buildUserContext(user)}` }
        ];

        if (conversationHistory) messages.push(...conversationHistory.slice(-6));
        messages.push({ role: "user", content: message });

        const completion = await openai.chat.completions.create({
            model: aiModel,
            messages
        });

        res.json({
            reply: completion.choices[0].message.content,
            mode: `ai-powered (${aiProvider})`
        });
    } catch (error) {
        res.status(500).json({ message: 'Error communicating with AI tutor' });
    }
});

function buildRecommendationPrompt(userSkills, skillGaps) {
    let prompt = "My situation:\n";
    userSkills.forEach(s => prompt += `- ${s.name}: SCI ${s.sci}\n`);
    return prompt;
}

function buildUserContext(user) {
    return `Name: ${user.profile?.name || 'Student'}, Skills: ${user.skills.length}`;
}

function generateFallbackRecommendations(skillGaps, user) {
    return "Fallback recommendations logic...";
}

module.exports = router;
