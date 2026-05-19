const express = require('express');
const router = express.Router();

// @desc    Handle chatbot messages using Gemini AI
// @route   POST /api/chatbot
// @access  Public
router.post('/', async (req, res) => {
    try {
        const { message } = req.body;

        if (!message || !message.trim()) {
            return res.status(400).json({ reply: "Please send a message." });
        }

        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            return res.status(500).json({ reply: "AI service is not configured." });
        }

        // System prompt — makes it feel like a trained PetNest bot
        const systemPrompt = `You are PetNest AI, a friendly and knowledgeable pet care assistant for PetNest Marketplace — a premium online platform for pet adoption, pet products, veterinary appointments, and pet medications.

Your role:
- Answer questions about pet care, feeding, health, grooming, and training
- Guide users about adopting pets from PetNest
- Help users find products in the PetNest shop (food, toys, accessories)
- Explain how to book vet appointments on PetNest
- Answer questions about pet medications and health records
- Be warm, friendly, and use emojis occasionally 🐾
- Keep responses concise (2-4 sentences max unless more detail is needed)
- If someone asks something completely unrelated to pets or PetNest, politely redirect them

PetNest Features you know about:
- Pet Adoption: Dogs, cats, birds, rabbits available for adoption
- Shop: Premium pet food, toys, accessories, grooming products
- Vet Appointments: Book grooming, checkup, vaccination, dental care appointments
- Medications: Track and manage pet medication schedules
- Vendor System: Multiple verified pet stores on the platform

Always respond in the same language the user uses (Urdu or English).`;

        const fullPrompt = `${systemPrompt}\n\nUser: ${message}\n\nAssistant:`;

        // Call Pollinations AI (Free OpenAI-compatible endpoint)
        const response = await fetch('https://text.pollinations.ai/openai', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: message }
                ],
                temperature: 0.7,
                max_tokens: 300,
            })
        });

        const data = await response.json();

        if (!response.ok) {
            console.error("AI API Error:", data);
            return res.status(500).json({ reply: "I'm having trouble thinking right now. Please try again! 🐾" });
        }

        const reply = data?.choices?.[0]?.message?.content || "I couldn't understand that. Could you rephrase? 🐾";

        res.json({ reply: reply.trim() });

    } catch (error) {
        console.error("Chatbot error:", error);
        res.status(500).json({ reply: "Something went wrong. Please try again! 🐾" });
    }
});

module.exports = router;
