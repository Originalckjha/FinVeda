import Feedback from "../model/feedback.js";

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;
const VALID_RATINGS = ["1", "2", "3", "4", "5"];
const DEFAULT_PAGE_SIZE = 20;

export async function saveFeedback(req, res) {
    try {
        const { name, email, rating, comments } = req.body;

        if (!name || !email || !rating || !comments) {
            return res.status(400).json({ message: "All fields are required." });
        }

        if (!EMAIL_REGEX.test(email)) {
            return res.status(400).json({ message: "Please enter a valid email address." });
        }

        if (!VALID_RATINGS.includes(String(rating))) {
            return res.status(400).json({ message: "Rating must be between 1 and 5." });
        }

        if (name.length > 100) {
            return res.status(400).json({ message: "Name must be 100 characters or fewer." });
        }
        if (comments.length > 500) {
            return res.status(400).json({ message: "Comments must be 500 characters or fewer." });
        }

        const newFeedback = new Feedback({ name, email, rating, comments });
        await newFeedback.save();

        res.status(201).json({ message: "Feedback submitted successfully!" });
    } catch (error) {
        console.error("Error saving feedback:", error);
        res.status(500).json({ message: "Failed to submit feedback." });
    }
}

export const getAllFeedback = async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || DEFAULT_PAGE_SIZE));
        const skip = (page - 1) * limit;

        const [feedbackList, total] = await Promise.all([
            Feedback.find().sort({ createdAt: -1 }).skip(skip).limit(limit),
            Feedback.countDocuments(),
        ]);

        res.status(200).json({
            data: feedbackList,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        console.error("Error fetching feedback:", error);
        res.status(500).json({ message: "Failed to retrieve feedback." });
    }
};
