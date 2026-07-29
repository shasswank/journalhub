const request = require('supertest');
const app = require('../server');
const db = require('../db');

// Mock the database module
jest.mock('../db', () => ({
  query: jest.fn(),
}));

describe('JournalHub API Endpoints', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /', () => {
    it('should return API is running message', async () => {
      const res = await request(app).get('/');
      expect(res.statusCode).toEqual(200);
      expect(res.text).toBe('JournalHub API is running...');
    });
  });

  describe('GET /api/blogs', () => {
    it('should fetch all public blogs successfully', async () => {
      const mockBlogs = [
        { id: 1, title: 'Test Blog', slug: 'test-blog', visibility: 'public', status: 'published' }
      ];
      
      // Mock db.query to return the mock blogs
      db.query.mockResolvedValueOnce({ rows: mockBlogs });

      const res = await request(app).get('/api/blogs');
      expect(res.statusCode).toEqual(200);
      expect(res.body).toEqual(mockBlogs);
      expect(db.query).toHaveBeenCalledTimes(1);
    });

    it('should handle database errors gracefully', async () => {
      // Mock db.query to throw an error
      db.query.mockRejectedValueOnce(new Error('Database error'));

      const res = await request(app).get('/api/blogs');
      expect(res.statusCode).toEqual(500);
      expect(res.body.message).toBe('Internal Server Error');
    });
  });
});
