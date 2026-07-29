const db = require('../db');

// Get Author Profile and Dashboard Stats
const getProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get User Details
    const userResult = await db.query(
      'SELECT id, full_name, username, email, bio, profile_image, created_at FROM Users WHERE id = $1',
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    const user = userResult.rows[0];

    // Get Dashboard Stats using raw SQL aggregation
    const statsResult = await db.query(
      `SELECT 
        COUNT(*) as total_blogs,
        SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) as draft_blogs,
        SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END) as published_blogs,
        SUM(CASE WHEN status = 'archived' THEN 1 ELSE 0 END) as archived_blogs
       FROM Blogs 
       WHERE user_id = $1`,
      [userId]
    );

    const stats = statsResult.rows[0];

    // Get Author's Blogs for the dashboard table
    const blogsResult = await db.query(
      'SELECT id, title, slug, status, visibility, created_at FROM Blogs WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    );

    res.status(200).json({
      user,
      stats: {
        total: parseInt(stats.total_blogs) || 0,
        draft: parseInt(stats.draft_blogs) || 0,
        published: parseInt(stats.published_blogs) || 0,
        archived: parseInt(stats.archived_blogs) || 0
      },
      blogs: blogsResult.rows
    });
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

// Update Profile
const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { full_name, bio } = req.body;
    let profileImage = req.file ? `/uploads/${req.file.filename}` : null;

    let query = 'UPDATE Users SET full_name = $1, bio = $2';
    let params = [full_name, bio];

    if (profileImage) {
      query += ', profile_image = $3 WHERE id = $4';
      params.push(profileImage, userId);
    } else {
      query += ' WHERE id = $3';
      params.push(userId);
    }

    await db.query(query, params);

    // Fetch updated user
    const updatedUser = await db.query(
      'SELECT id, full_name, username, email, bio, profile_image FROM Users WHERE id = $1',
      [userId]
    );

    res.status(200).json({ message: 'Profile updated', user: updatedUser.rows[0] });
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

module.exports = {
  getProfile,
  updateProfile
};
