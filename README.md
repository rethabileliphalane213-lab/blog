# The Full-Stack Journal - Backend

This repository contains the backend API for **The Full-Stack Journal**, a full-stack blogging platform built with Node.js, Express.js, PostgreSQL, and Prisma.

The backend provides the API used by two separate React frontends:

- **Admin frontend:** Used to create, manage, publish, update, and delete blog posts.
- **User frontend:** Used by readers to view published posts and interact with them through comments.

The project was built to practise and understand how frontend applications, REST APIs, authentication, authorization, databases, file storage, and deployment work together in a complete application.

## Features

### Authentication

- User registration
- User login
- JWT-based authentication
- Protected API routes
- Password recovery
- OTP verification
- Password reset using Nodemailer

### Authorization

The API uses role-based authorization to distinguish between administrators and regular users.

- **Admin:** Can manage blog posts and access administrative operations.
- **User:** Can access the reader functionality and manage their own comments.

Authorization is enforced on the backend rather than relying only on the frontend.

### Blog Posts

The API supports complete CRUD functionality for blog posts:

- Create posts
- Read posts
- Update posts
- Delete posts
- Publish posts
- Manage draft/published content
- Upload post images
- Upload optional post videos

### Comments

Authenticated users can interact with blog posts through comments.

- Add comments
- Read comments
- Edit their own comments
- Delete their own comments

Comment ownership is checked by the backend so that users cannot modify or delete comments belonging to other users.

## Tech Stack

### Backend

- Node.js
- Express.js
- JavaScript

### Database

- PostgreSQL
- Prisma ORM

### Authentication & Security

- JSON Web Tokens (JWT)
- bcrypt
- Role-based authorization

### File Storage

- Supabase Storage

### Email

- Nodemailer
- OTP-based password recovery

### Deployment

- Render

## Architecture

The application uses a separate frontend and backend architecture.

```text
                    ┌─────────────────────┐
                    │   Admin Frontend    │
                    │       React         │
                    └──────────┬──────────┘
                               │
                               │ REST API
                               ▼
                    ┌─────────────────────┐
                    │     Express API     │
                    │      Node.js        │
                    └──────────┬──────────┘
                               │
             ┌─────────────────┼─────────────────┐
             ▼                 ▼                 ▼
       PostgreSQL        Supabase Storage    Nodemailer
         + Prisma         Images/Videos       Email
```

The user-facing React frontend communicates with the same API.

## Authentication Flow

Users authenticate through the frontend and receive a JWT after successful login.

Protected requests send the token using the `Authorization` header:

```http
Authorization: Bearer <token>
```

The backend verifies the token before allowing access to protected routes.

Authorization is then used to determine whether the authenticated user has permission to perform a particular operation.

This distinction became an important part of the project:

**Authentication determines who the user is.**

**Authorization determines what the user is allowed to do.**

## Environment Variables

Create a `.env` file in the backend project and provide the required environment variables.

Example:

```env
DATABASE_URL=your_postgresql_connection_string

JWT_SECRET=your_jwt_secret

SUPABASE_URL=your_supabase_url
SUPABASE_KEY=your_supabase_key

EMAIL_USER=your_email_address
EMAIL_PASSWORD=your_email_password
```

Do not commit your `.env` file or expose credentials, JWT secrets, email credentials, or API keys in the repository.

## Running Locally

Clone the repository:

```bash
git clone https://github.com/rethabileliphalane213-lab/blog.git
```

Move into the project directory:

```bash
cd blog
```

Install dependencies:

```bash
npm install
```

Create your `.env` file and configure the required environment variables.

Run the Prisma migrations or generate the Prisma client as required by the project:

```bash
npx prisma generate
```

Start the development server:

```bash
npm run dev
```

The API will then be available on the configured local port.

## API Responsibilities

The backend is responsible for:

- Handling authentication
- Verifying JWTs
- Authorizing users based on their roles
- Validating requests
- Managing blog posts
- Managing comments
- Communicating with PostgreSQL through Prisma
- Handling image and video uploads
- Sending password-recovery emails
- Returning API responses to the React frontends

## Deployment

The backend is deployed using Render.

**Live Backend:**

https://boilerplate-project-exercisetracker-1-2pto.onrender.com

The API is consumed by the deployed React frontends.

## Related Repositories

### Admin Frontend

https://github.com/rethabileliphalane213-lab/blog_owner

### User Frontend

https://github.com/rethabileliphalane213-lab/blog_users

## Project Purpose

The Full-Stack Journal is more than a blogging application. It is also the platform I use to document my development process.

Future posts will document the projects I build, including the features I implement, problems I encounter, debugging processes, and solutions I develop along the way.

The blog project itself became an opportunity to practise building and deploying a complete application rather than working on isolated features.

## Future Development

The core blog platform is complete. Future development will focus on using The Full-Stack Journal to document new projects and development experiences.

The next project will be **Where's Waldo?**, a game project that will be documented through the journal.

## Author

Built as part of my full-stack development journey while working through **The Odin Project**.
