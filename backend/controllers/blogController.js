const db = require('../db');

// Create a new blog
const createBlog = async (req, res) => {
  try {
    const { title, content, visibility, status } = req.body;
    const userId = req.user.id;
    const coverImage = req.file ? `/uploads/${req.file.filename}` : null;
    
    // Create a simple slug from title
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now();

    const result = await db.query(
      `INSERT INTO Blogs (user_id, title, slug, content, cover_image, visibility, status) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [userId, title, slug, content, coverImage, visibility || 'public', status || 'draft']
    );

    res.status(201).json({ message: 'Blog created successfully', blog: result.rows[0] });
  } catch (error) {
    console.error('Error creating blog:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

// Get all public blogs
const getAllPublicBlogs = async (req, res) => {
  try {
    const { search } = req.query;
    
    let query = `
      SELECT b.*, u.full_name as author_name 
      FROM Blogs b 
      JOIN Users u ON b.user_id = u.id 
      WHERE b.visibility = 'public' AND b.status = 'published'
    `;
    const params = [];

    if (search) {
      query += ` AND b.title ILIKE $1`;
      params.push(`%${search}%`);
    }

    query += ` ORDER BY b.created_at DESC`;

    const result = await db.query(query, params);
    res.status(200).json(result.rows);
  } catch (error) {
    console.error('Error fetching blogs:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

// Get a single blog by slug
const getBlogById = async (req, res) => {
  try {
    const { slug } = req.params;
    const result = await db.query(
      `SELECT b.*, u.full_name as author_name 
       FROM Blogs b 
       JOIN Users u ON b.user_id = u.id 
       WHERE b.slug = $1`,
      [slug]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    const blog = result.rows[0];

    // Get Comments
    const commentsResult = await db.query(
      'SELECT * FROM Comments WHERE blog_id = $1 ORDER BY created_at DESC',
      [blog.id]
    );
    blog.comments = commentsResult.rows;

    res.status(200).json(blog);
  } catch (error) {
    console.error('Error fetching blog:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

// Get a single blog by ID for management
const getBlogByIdForManage = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const result = await db.query('SELECT * FROM Blogs WHERE id = $1 AND user_id = $2', [id, userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Blog not found or unauthorized' });
    }
    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching manage blog:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

// Update blog
const updateBlog = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, visibility, status } = req.body;
    const userId = req.user.id;

    // Check ownership
    const blogCheck = await db.query('SELECT user_id FROM Blogs WHERE id = $1', [id]);
    if (blogCheck.rows.length === 0) return res.status(404).json({ message: 'Blog not found' });
    if (blogCheck.rows[0].user_id !== userId) return res.status(403).json({ message: 'Unauthorized' });

    let coverImage = req.file ? `/uploads/${req.file.filename}` : null;
    let query = `UPDATE Blogs SET title = $1, content = $2, visibility = $3, status = $4, updated_at = CURRENT_TIMESTAMP`;
    let params = [title, content, visibility, status];

    if (coverImage) {
      query += `, cover_image = $5`;
      params.push(coverImage);
      query += ` WHERE id = $6`;
      params.push(id);
    } else {
      query += ` WHERE id = $5`;
      params.push(id);
    }

    const result = await db.query(query + ` RETURNING *`, params);
    res.status(200).json({ message: 'Blog updated successfully', blog: result.rows[0] });
  } catch (error) {
    console.error('Error updating blog:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

// Delete blog
const deleteBlog = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Check ownership
    const blogCheck = await db.query('SELECT user_id FROM Blogs WHERE id = $1', [id]);
    if (blogCheck.rows.length === 0) return res.status(404).json({ message: 'Blog not found' });
    if (blogCheck.rows[0].user_id !== userId) return res.status(403).json({ message: 'Unauthorized' });

    await db.query('DELETE FROM Blogs WHERE id = $1', [id]);
    res.status(200).json({ message: 'Blog deleted successfully' });
  } catch (error) {
    console.error('Error deleting blog:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

// Update Blog Status (Publish/Archive)
const updateBlogStatus = (status) => async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Check ownership
    const blogCheck = await db.query('SELECT user_id FROM Blogs WHERE id = $1', [id]);
    if (blogCheck.rows.length === 0) return res.status(404).json({ message: 'Blog not found' });
    if (blogCheck.rows[0].user_id !== userId) return res.status(403).json({ message: 'Unauthorized' });

    await db.query('UPDATE Blogs SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2', [status, id]);
    res.status(200).json({ message: `Blog status updated to ${status}` });
  } catch (error) {
    console.error('Error updating status:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

// Update Privacy
const updateBlogPrivacy = async (req, res) => {
  try {
    const { id } = req.params;
    const { visibility } = req.body;
    const userId = req.user.id;

    const blogCheck = await db.query('SELECT user_id FROM Blogs WHERE id = $1', [id]);
    if (blogCheck.rows.length === 0) return res.status(404).json({ message: 'Blog not found' });
    if (blogCheck.rows[0].user_id !== userId) return res.status(403).json({ message: 'Unauthorized' });

    await db.query('UPDATE Blogs SET visibility = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2', [visibility, id]);
    res.status(200).json({ message: 'Blog privacy updated successfully' });
  } catch (error) {
    console.error('Error updating privacy:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

// Add Comment
const addComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { user_name, comment } = req.body;

    const result = await db.query(
      'INSERT INTO Comments (blog_id, user_name, comment) VALUES ($1, $2, $3) RETURNING *',
      [id, user_name || 'Anonymous', comment]
    );

    res.status(201).json({ message: 'Comment added', comment: result.rows[0] });
  } catch (error) {
    console.error('Error adding comment:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

// Add Like
const addLike = async (req, res) => {
  try {
    const { id } = req.params;
    const ip_address = req.ip || req.connection.remoteAddress;

    // Use raw SQL to insert, ignore if IP already liked
    await db.query(
      'INSERT INTO Likes (blog_id, ip_address) VALUES ($1, $2) ON CONFLICT (blog_id, ip_address) DO NOTHING',
      [id, ip_address]
    );

    // Get updated like count
    const countResult = await db.query('SELECT COUNT(*) FROM Likes WHERE blog_id = $1', [id]);
    
    res.status(200).json({ message: 'Liked', likes: parseInt(countResult.rows[0].count) });
  } catch (error) {
    console.error('Error adding like:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

module.exports = {
  createBlog,
  getAllPublicBlogs,
  getBlogById,
  getBlogByIdForManage,
  updateBlog,
  deleteBlog,
  updateBlogStatus,
  updateBlogPrivacy,
  addComment,
  addLike
};
