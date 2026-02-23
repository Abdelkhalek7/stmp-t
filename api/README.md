# STMP-T API Documentation

## Base URL

```
http://localhost:3000/api
```

## Swagger Documentation

When the backend is running, you can access the interactive Swagger documentation at:

```
http://localhost:3000/api/docs
```

## Authentication

Most endpoints require JWT authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

## API Endpoints Overview

### Authentication

| Method | Endpoint         | Description              | Auth Required |
| ------ | ---------------- | ------------------------ | ------------- |
| POST   | `/auth/register` | Register a new user      | No            |
| POST   | `/auth/login`    | Login and get JWT token  | No            |
| GET    | `/auth/me`       | Get current user profile | Yes           |

### Users (Admin only)

| Method | Endpoint     | Description       | Roles          |
| ------ | ------------ | ----------------- | -------------- |
| POST   | `/users`     | Create a new user | Admin          |
| GET    | `/users`     | Get all users     | Admin, Teacher |
| GET    | `/users/:id` | Get user by ID    | Any            |
| PATCH  | `/users/:id` | Update user       | Admin          |
| DELETE | `/users/:id` | Delete user       | Admin          |

### Courses

| Method | Endpoint                           | Description                | Roles          |
| ------ | ---------------------------------- | -------------------------- | -------------- |
| POST   | `/courses`                         | Create a new course        | Admin, Teacher |
| GET    | `/courses`                         | Get all courses            | Any            |
| GET    | `/courses/my-courses`              | Get user's courses         | Any            |
| GET    | `/courses/:id`                     | Get course by ID           | Any            |
| PATCH  | `/courses/:id`                     | Update course              | Admin, Teacher |
| POST   | `/courses/:id/students/:studentId` | Add student to course      | Admin, Teacher |
| DELETE | `/courses/:id/students/:studentId` | Remove student from course | Admin, Teacher |
| DELETE | `/courses/:id`                     | Delete course              | Admin          |

### Exams

| Method | Endpoint                  | Description                      | Roles          |
| ------ | ------------------------- | -------------------------------- | -------------- |
| POST   | `/exams`                  | Create a new exam                | Admin, Teacher |
| GET    | `/exams`                  | Get all exams                    | Admin, Teacher |
| GET    | `/exams/question-stats`   | Get question statistics          | Admin, Teacher |
| GET    | `/exams/course/:courseId` | Get exams by course              | Any            |
| GET    | `/exams/:id`              | Get exam by ID                   | Any            |
| GET    | `/exams/:id/take`         | Get exam for taking (no answers) | Student        |
| POST   | `/exams/:id/regenerate`   | Regenerate exam questions        | Admin, Teacher |
| PATCH  | `/exams/:id`              | Update exam                      | Admin, Teacher |
| DELETE | `/exams/:id`              | Delete exam                      | Admin, Teacher |

### Questions (Question Bank)

| Method | Endpoint           | Description                | Roles          |
| ------ | ------------------ | -------------------------- | -------------- |
| GET    | `/questions`       | Get all questions          | Admin, Teacher |
| GET    | `/questions/count` | Get question count         | Admin, Teacher |
| GET    | `/questions/tags`  | Get distinct tags          | Admin, Teacher |
| GET    | `/questions/stats` | Get statistics by category | Admin, Teacher |
| GET    | `/questions/:id`   | Get question by ID         | Admin, Teacher |

### Exam Results

| Method | Endpoint                                    | Description                 | Roles          |
| ------ | ------------------------------------------- | --------------------------- | -------------- |
| POST   | `/exam-results/start`                       | Start an exam session       | Student        |
| POST   | `/exam-results/submit`                      | Submit exam answers         | Student        |
| GET    | `/exam-results/my-results`                  | Get student's results       | Student        |
| GET    | `/exam-results/my-results/course/:courseId` | Get results by course       | Student        |
| GET    | `/exam-results/exam/:examId`                | Get all results for an exam | Admin, Teacher |
| GET    | `/exam-results/:id`                         | Get result by ID            | Any            |

## User Roles

- `admin` - Full access to all endpoints
- `teacher` - Can create/manage courses and exams
- `student` - Can take exams and view results
