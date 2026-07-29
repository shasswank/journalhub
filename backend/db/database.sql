-- SQL Database Setup for JournalHub

-- Drop existing tables to avoid errors on recreation
DROP TABLE IF EXISTS Likes CASCADE;
DROP TABLE IF EXISTS Comments CASCADE;
DROP TABLE IF EXISTS BlogTags CASCADE;
DROP TABLE IF EXISTS Tags CASCADE;
DROP TABLE IF EXISTS Blogs CASCADE;
DROP TABLE IF EXISTS Users CASCADE;

-- Create Users table
CREATE TABLE Users (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    bio TEXT,
    profile_image VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Blogs table
CREATE TABLE Blogs (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES Users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    content TEXT NOT NULL,
    cover_image VARCHAR(255),
    visibility VARCHAR(20) DEFAULT 'public', -- 'public' or 'private'
    status VARCHAR(20) DEFAULT 'draft',      -- 'draft', 'published', or 'archived'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Tags table
CREATE TABLE Tags (
    id SERIAL PRIMARY KEY,
    tag_name VARCHAR(50) UNIQUE NOT NULL
);

-- Create BlogTags table (Many-to-Many relationship)
CREATE TABLE BlogTags (
    blog_id INTEGER REFERENCES Blogs(id) ON DELETE CASCADE,
    tag_id INTEGER REFERENCES Tags(id) ON DELETE CASCADE,
    PRIMARY KEY (blog_id, tag_id)
);

-- Create Comments table
CREATE TABLE Comments (
    id SERIAL PRIMARY KEY,
    blog_id INTEGER REFERENCES Blogs(id) ON DELETE CASCADE,
    user_name VARCHAR(100) NOT NULL,
    comment TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Likes table
CREATE TABLE Likes (
    id SERIAL PRIMARY KEY,
    blog_id INTEGER REFERENCES Blogs(id) ON DELETE CASCADE,
    ip_address VARCHAR(50) NOT NULL,
    UNIQUE (blog_id, ip_address) -- Prevent same IP from liking the same blog multiple times
);
