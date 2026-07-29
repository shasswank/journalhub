# JournalHub

JournalHub is a Full Stack blogging platform designed to allow authors to publish, edit, and manage their journals while giving visitors the ability to read and interact with public posts.

## Project Overview

Built as a final-year engineering student project, JournalHub showcases a solid understanding of fundamental full-stack web development principles. It purposely avoids over-engineering (no ORMs, no overly complex abstractions) and focuses on raw SQL queries, clean API routes, and a responsive frontend.

## Features

- **Authentication**: JWT-based Register, Login, and protected routes.
- **Author Dashboard**: Statistics for total, draft, published, and archived blogs.
- **Blog Management**: Full CRUD operations for blogs with a Rich Text Editor (Quill.js).
- **Drafts & Visibility**: Save blogs as drafts and toggle between public/private visibility.
- **Image Upload**: Upload cover images and profile pictures using Multer.
- **Interaction**: Read blogs, add comments, and 'Like' blogs.
- **Profile**: Authors can manage their bio and profile pictures.
- **Unit Testing**: Automated API endpoint testing using Jest and Supertest.

## Folder Structure

\`\`\`
blogging/
├── backend/
│   ├── controllers/      # Route logic
│   ├── db/               # database.sql and PostgreSQL connection
│   ├── middleware/       # JWT verification
│   ├── routes/           # API endpoints
│   ├── __tests__/        # Unit tests
│   ├── uploads/          # Stored images
│   ├── server.js         # Entry point
│   └── package.json
└── frontend/
    ├── src/
    │   ├── assets/       
    │   ├── components/   # Navbar, Footer
    │   ├── pages/        # Vue Views
    │   ├── router/       # Vue Router configuration
    │   ├── services/     # Axios API configuration
    │   ├── App.vue
    │   └── main.js
    └── package.json
\`\`\`

## Installation

### Prerequisites
- Node.js (v14+)
- PostgreSQL (v12+)

### Database Setup
1. Create a database named \`journalhub\` in PostgreSQL.
2. Run the SQL script found in \`backend/db/database.sql\` to create all the necessary tables.

### Backend Setup
1. Navigate to the \`backend\` folder.
2. Install dependencies: \`npm install\`
3. Configure \`.env\`: Use your PostgreSQL credentials and a JWT secret.
4. Run server: \`npm run dev\` (runs on port 5000)

### Frontend Setup
1. Navigate to the \`frontend\` folder.
2. Install dependencies: \`npm install\`
3. Run app: \`npm run dev\`

### Running Tests
To run backend unit tests, navigate to the \`backend\` folder and execute: \`npm test\`

## API Endpoints

- \`POST /api/auth/register\` - Register user
- \`POST /api/auth/login\` - Login user
- \`GET /api/blogs\` - Get public published blogs
- \`GET /api/blogs/:slug\` - Get single blog details
- \`POST /api/blogs\` - Create blog
- \`PUT /api/blogs/:id\` - Update blog
- \`DELETE /api/blogs/:id\` - Delete blog
- \`GET /api/profile\` - Get user profile and dashboard stats
- \`PUT /api/profile\` - Update profile

## Future Improvements

- Implementation of Pagination for the blogs list.
- Addition of a rich Admin Panel.
- Setup OAuth (Google/GitHub login).
- Implement WebSockets for real-time notifications on comments and likes.
