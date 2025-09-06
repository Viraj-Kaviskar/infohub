# InfoHub - Online Course Platform

A comprehensive online learning platform where teachers can create video lectures and students can watch, comment, and review them.

## Features

### For Teachers
- Create and manage video lectures
- Add detailed descriptions to lectures
- Upload YouTube video URLs
- View student engagement through comments and reviews

### For Students
- Browse available lectures
- Watch video lectures with embedded YouTube player
- Add comments on lectures
- Rate and review lectures (1-5 stars)
- View other students' comments and reviews

### Authentication
- Separate login/signup for students and teachers
- Role-based access control
- Secure password hashing with bcrypt

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: Tailwind CSS
- **Authentication**: NextAuth.js
- **Database**: Prisma ORM with SQLite
- **Validation**: Zod schema validation
- **Password Hashing**: bcrypt

## Prerequisites

- Node.js 18+ 
- npm or yarn

## Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Viraj-Kaviskar/infohub.git
   cd infohub
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env` file in the root directory:
   ```env
   DATABASE_URL="file:./dev.db"
   NEXTAUTH_SECRET="your-secret-key-here"
   NEXTAUTH_URL="http://localhost:3000"
   ```

4. **Set up the database**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Usage

### Getting Started

1. **First Visit**: You'll see the landing page with a "Get Started" button
2. **Sign Up**: Click "Get Started" and choose to sign up as either a Student or Teacher
3. **Create Account**: Fill in your name, email, password, and select your role

### For Teachers

1. **Create Lectures**: After logging in, click the "Create Lecture" button
2. **Fill Details**: Provide title, description, and YouTube video URL
3. **Optional**: Add a custom thumbnail URL (YouTube thumbnails are used by default)
4. **Publish**: Click "Create Lecture" to publish your lecture

### For Students

1. **Browse Lectures**: View all available lectures on the main page
2. **Watch Lectures**: Click "Watch Lecture" to open the full lecture view
3. **Interact**: Add comments and reviews to lectures
4. **Rate**: Give 1-5 star ratings with optional comments

## API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `GET/POST /api/auth/[...nextauth]` - NextAuth.js endpoints

### Lectures
- `GET /api/lectures` - Fetch all lectures
- `POST /api/lectures` - Create new lecture (teachers only)

### Comments
- `GET /api/lectures/[id]/comments` - Fetch comments for a lecture
- `POST /api/lectures/[id]/comments` - Add comment (students only)

### Reviews
- `GET /api/lectures/[id]/reviews` - Fetch reviews for a lecture
- `POST /api/lectures/[id]/reviews` - Add review (students only)

## Database Schema

The platform uses the following main entities:

- **User**: Students and teachers with role-based access
- **Lecture**: Video lectures with metadata and teacher association
- **Comment**: Student comments on lectures
- **Review**: Student ratings and reviews of lectures

## Security Features

- Password hashing with bcrypt
- Role-based access control
- Input validation with Zod schemas
- Protected API routes
- Session management with NextAuth.js

## Customization

### Adding New Video Platforms

To support video platforms other than YouTube, modify the `getVideoId` function in `LectureCard.tsx` and update the video player accordingly.

### Styling

The platform uses Tailwind CSS. Modify the classes in the component files to customize the appearance.

### Database

To use a different database (PostgreSQL, MySQL), update the `datasource` in `prisma/schema.prisma` and install the appropriate database driver.

## Troubleshooting

### Common Issues

1. **Database Connection Error**: Ensure your `.env` file has the correct `DATABASE_URL`
2. **Authentication Issues**: Check that `NEXTAUTH_SECRET` is set and unique
3. **Video Not Playing**: Verify the YouTube URL is correct and accessible

### Development

- **Reset Database**: `npx prisma db push --force-reset`
- **View Database**: `npx prisma studio`
- **Generate Prisma Client**: `npx prisma generate`

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please open an issue in the repository.
