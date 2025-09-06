# Admin Panel Documentation

## Overview
The admin panel provides comprehensive site management capabilities for teachers. It allows you to manage users, courses, and view site statistics.

## Access
- **URL**: `/admin`
- **Access**: Only users with `TEACHER` role can access the admin panel
- **Navigation**: Admin link appears in the navigation bar for teachers

## Features

### 1. Overview Dashboard
- **Total Users**: Count of all registered users
- **Total Courses**: Count of all courses in the system
- **Total Lectures**: Count of all lectures across all courses
- **Total Enrollments**: Count of all course enrollments

### 2. User Management
- **View All Users**: See all registered users with their details
- **Role Management**: Change user roles between STUDENT and TEACHER
- **User Deletion**: Remove users from the system (with confirmation)
- **Search**: Filter users by name or email

### 3. Course Management
- **View All Courses**: See all courses with their details
- **Publication Control**: Publish/unpublish courses
- **Course Deletion**: Remove courses from the system (with confirmation)
- **Course Statistics**: View lecture counts and enrollment numbers
- **Search**: Filter courses by title or teacher name

### 4. Analytics
- **Course Statistics**: Published vs. draft course counts
- **Publish Rate**: Percentage of published courses
- **Recent Activity**: New users and courses in the last week/month

## API Endpoints

### Admin Users
- `GET /api/admin/users` - Fetch all users
- `PATCH /api/admin/users/[id]` - Update user role
- `DELETE /api/admin/users/[id]` - Delete user

### Admin Courses
- `GET /api/admin/courses` - Fetch all courses
- `PATCH /api/admin/courses/[id]` - Update course status
- `DELETE /api/admin/courses/[id]` - Delete course

### Admin Stats
- `GET /api/admin/stats` - Fetch site statistics

## Security Features
- **Role-based Access**: Only teachers can access admin functions
- **Session Validation**: All requests require valid authentication
- **Confirmation Dialogs**: Destructive actions require user confirmation
- **Input Validation**: All API inputs are validated

## Test Accounts
You can use these test accounts to access the admin panel:

**Teacher Accounts:**
- Email: `sarah.johnson@learnhub.com` / Password: `password123`
- Email: `mike.chen@learnhub.com` / Password: `password123`
- Email: `emma.davis@learnhub.com` / Password: `password123`

## Usage Instructions

1. **Sign In**: Use one of the teacher accounts above
2. **Navigate**: Click the "⚙️ Admin" link in the navigation
3. **Manage**: Use the tabs to switch between different management areas
4. **Search**: Use the search bar to filter users or courses
5. **Actions**: Use the action buttons to modify or delete items
6. **Refresh**: Click the refresh button to update data

## Notes
- The admin panel automatically refreshes data when actions are performed
- All changes are immediately reflected in the UI
- Deleted items cannot be recovered
- The panel is responsive and works on mobile devices
