import NewsLetter from "../model/Newsletter.js";
import { sendMailToSubscriber } from "../utils/sendNewsletter.js";

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

export async function saveNewsletter(req, res) {
    try {
        const { name, email } = req.body;

        if (!name || !email) {
            return res.status(400).json({ message: "Name and email are required." });
        }

        if (!EMAIL_REGEX.test(email)) {
            return res.status(400).json({ message: "Please enter a valid email address." });
        }

        if (name.length > 100) {
            return res.status(400).json({ message: "Name must be 100 characters or fewer." });
        }

        const existing = await NewsLetter.findOne({ email: email.toLowerCase().trim() });
        if (existing) {
            return res.status(409).json({ message: "This email is already subscribed." });
        }

        const newNewsLetter = new NewsLetter({ name, email });
        await newNewsLetter.save();

        // Send welcome email asynchronously — don't block the response
        sendMailToSubscriber(newNewsLetter);

        res.status(201).json({ message: "Successfully subscribed to the newsletter!" });
    } catch (error) {
        console.error("Error saving newsletter subscription:", error);
        res.status(500).json({ message: "Failed to subscribe. Please try again later." });
    }
}

export async function getNewsletter(req, res) {
    res.status(405).json({ message: "Method not allowed." });
}
