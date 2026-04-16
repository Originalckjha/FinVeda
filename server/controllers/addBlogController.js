import BlogPost from '../model/addBlog.js';
import multer from 'multer';
import path from 'path';

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const DEFAULT_PAGE_SIZE = 20;

const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (_req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, uniqueSuffix + path.extname(file.originalname).toLowerCase());
    },
});

function fileFilter(_req, file, cb) {
    if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error("Only JPEG, PNG, WebP, and GIF images are allowed."), false);
    }
}

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: MAX_FILE_SIZE_BYTES },
});

export async function saveBlog(req, res) {
    try {
        const { title, excerpt } = req.body;

        if (!title || !excerpt) {
            return res.status(400).json({ message: "Title and excerpt are required." });
        }

        if (title.length > 200) {
            return res.status(400).json({ message: "Title must be 200 characters or fewer." });
        }
        if (excerpt.length > 1000) {
            return res.status(400).json({ message: "Excerpt must be 1000 characters or fewer." });
        }

        const imagePath = req.file ? req.file.path : null;

        const newBlog = new BlogPost({ title, excerpt, featuredImage: imagePath });
        await newBlog.save();

        res.status(201).json({ message: "Blog post created successfully!", data: newBlog });
    } catch (error) {
        console.error("Error saving blog post:", error);
        res.status(500).json({ message: "Failed to create blog post." });
    }
}

export async function getAllBlog(req, res) {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || DEFAULT_PAGE_SIZE));
        const skip = (page - 1) * limit;

        const [blogs, total] = await Promise.all([
            BlogPost.find().sort({ createdAt: -1 }).skip(skip).limit(limit),
            BlogPost.countDocuments(),
        ]);

        res.status(200).json({
            data: blogs,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        console.error("Error retrieving blog posts:", error);
        res.status(500).json({ message: "Failed to retrieve blog posts." });
    }
}

export async function getBlog(req, res) {
    try {
        const { id } = req.params;

        // Basic ObjectId format check to avoid unnecessary DB calls
        if (!/^[a-f\d]{24}$/i.test(id)) {
            return res.status(400).json({ message: "Invalid blog post ID." });
        }

        const blog = await BlogPost.findById(id);
        if (!blog) {
            return res.status(404).json({ message: "Blog post not found." });
        }

        res.status(200).json(blog);
    } catch (error) {
        console.error("Error retrieving blog post:", error);
        res.status(500).json({ message: "Failed to retrieve blog post." });
    }
}

export { upload };
