import { PrismaClient, UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Clear existing data
  await prisma.videoProgress.deleteMany();
  await prisma.review.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.video.deleteMany();
  await prisma.lecture.deleteMany();
  await prisma.enrollment.deleteMany();
  await prisma.course.deleteMany();
  await prisma.user.deleteMany();

  console.log('🧹 Cleared existing data');

  // Create users with different roles
  const hashedPassword = await bcrypt.hash('password123', 10);

  const users = await Promise.all([
    // Teachers
    prisma.user.create({
      data: {
        email: 'sarah.johnson@learnhub.com',
        name: 'Sarah Johnson',
        password: hashedPassword,
        role: UserRole.TEACHER,
      },
    }),
    prisma.user.create({
      data: {
        email: 'mike.chen@learnhub.com',
        name: 'Mike Chen',
        password: hashedPassword,
        role: UserRole.TEACHER,
      },
    }),
    prisma.user.create({
      data: {
        email: 'emma.davis@learnhub.com',
        name: 'Emma Davis',
        password: hashedPassword,
        role: UserRole.TEACHER,
      },
    }),
    prisma.user.create({
      data: {
        email: 'kaviskarviraj@gmail.com',
        name: 'Viraj Kaviskar',
        password: hashedPassword,
        role: UserRole.TEACHER,
      },
    }),
    // Students
    prisma.user.create({
      data: {
        email: 'john.student@learnhub.com',
        name: 'John Student',
        password: hashedPassword,
        role: UserRole.STUDENT,
      },
    }),
    prisma.user.create({
      data: {
        email: 'lisa.learner@learnhub.com',
        name: 'Lisa Learner',
        password: hashedPassword,
        role: UserRole.STUDENT,
      },
    }),
  ]);

  console.log('👥 Created sample users');

  // Count users by role
  const teacherCount = users.filter(u => u.role === UserRole.TEACHER).length;
  const studentCount = users.filter(u => u.role === UserRole.STUDENT).length;

  console.log('📚 No courses created yet - ready for your YouTube playlist content!');
  console.log('✅ Database seeding completed successfully!');
  console.log('');
  console.log('📊 Sample Data Created:');
  console.log(`- ${teacherCount} Teacher${teacherCount !== 1 ? 's' : ''}`);
  console.log(`- ${studentCount} Student${studentCount !== 1 ? 's' : ''}`);
  console.log('- 0 Courses (ready for your content!)');
  console.log('- 0 Lectures');
  console.log('- 0 Enrollments');
  console.log('- 0 Reviews');
  console.log('- 0 Comments');
  console.log('');
  console.log('🔑 Test Accounts:');
  console.log(`Teacher 1: sarah.johnson@learnhub.com / password123`);
  console.log(`Teacher 2: mike.chen@learnhub.com / password123`);
  console.log(`Teacher 3: emma.davis@learnhub.com / password123`);
  console.log(`Student 1: john.student@learnhub.com / password123`);
  console.log(`Student 2: lisa.learner@learnhub.com / password123`);
  console.log('');
  console.log('🎯 Ready to add your YouTube playlist content!');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
