import Contact from "../model/contact.js";
import { sendMailToAdmin } from "../utils/sendMail.js";

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

export async function saveContact(req, res) {
    try {
        const { name, email, subject, message } = req.body;

        if (!name || !email || !subject || !message) {
            return res.status(400).json({ message: "All fields are required." });
        }

        if (!EMAIL_REGEX.test(email)) {
            return res.status(400).json({ message: "Please enter a valid email address." });
        }

        if (name.length > 100) {
            return res.status(400).json({ message: "Name must be 100 characters or fewer." });
        }
        if (subject.length > 200) {
            return res.status(400).json({ message: "Subject must be 200 characters or fewer." });
        }
        if (message.length > 2000) {
            return res.status(400).json({ message: "Message must be 2000 characters or fewer." });
        }

        const newContact = new Contact({ name, email, subject, message });
        await newContact.save();

        // Send email asynchronously — don't block the response
        sendMailToAdmin(newContact);

        res.status(201).json({ message: "Contact form submitted successfully!" });
    } catch (error) {
        console.error("Error saving contact form:", error);
        res.status(500).json({ message: "Failed to submit contact form." });
    }
}

export async function getContact(req, res) {
    res.status(405).json({ message: "Method not allowed." });
}
