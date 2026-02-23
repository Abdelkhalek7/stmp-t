#!/bin/bash
# STMP-T API - cURL Examples
# Usage: Source this file or copy-paste commands
# Base URL: http://localhost:3000/api

BASE_URL="http://localhost:3000/api"
TOKEN=""  # Set this after login

# ============================================
# AUTHENTICATION
# ============================================

# Register a new user
register() {
  curl -X POST "$BASE_URL/auth/register" \
    -H "Content-Type: application/json" \
    -d '{
      "name": "John Doe",
      "email": "john@example.com",
      "password": "password123"
    }'
}

# Login
login() {
  curl -X POST "$BASE_URL/auth/login" \
    -H "Content-Type: application/json" \
    -d '{
      "email": "john@example.com",
      "password": "password123"
    }'
}

# Get current user profile
get_profile() {
  curl -X GET "$BASE_URL/auth/me" \
    -H "Authorization: Bearer $TOKEN"
}

# ============================================
# USERS
# ============================================

# Create user (Admin only)
create_user() {
  curl -X POST "$BASE_URL/users" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d '{
      "name": "Jane Teacher",
      "email": "jane@example.com",
      "password": "password123",
      "role": "teacher"
    }'
}

# Get all users
get_users() {
  curl -X GET "$BASE_URL/users" \
    -H "Authorization: Bearer $TOKEN"
}

# Get user by ID
get_user() {
  curl -X GET "$BASE_URL/users/$1" \
    -H "Authorization: Bearer $TOKEN"
}

# ============================================
# COURSES
# ============================================

# Create course
create_course() {
  curl -X POST "$BASE_URL/courses" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d "{
      \"name\": \"English Grammar 101\",
      \"description\": \"Introduction to English Grammar\",
      \"teacher\": \"$1\"
    }"
}

# Get all courses
get_courses() {
  curl -X GET "$BASE_URL/courses" \
    -H "Authorization: Bearer $TOKEN"
}

# Get my courses
get_my_courses() {
  curl -X GET "$BASE_URL/courses/my-courses" \
    -H "Authorization: Bearer $TOKEN"
}

# ============================================
# QUESTIONS
# ============================================

# Get all questions
get_questions() {
  curl -X GET "$BASE_URL/questions" \
    -H "Authorization: Bearer $TOKEN"
}

# Get question count
get_question_count() {
  curl -X GET "$BASE_URL/questions/count" \
    -H "Authorization: Bearer $TOKEN"
}

# Get question tags
get_question_tags() {
  curl -X GET "$BASE_URL/questions/tags" \
    -H "Authorization: Bearer $TOKEN"
}

# Get question stats
get_question_stats() {
  curl -X GET "$BASE_URL/questions/stats" \
    -H "Authorization: Bearer $TOKEN"
}

# ============================================
# EXAMS
# ============================================

# Create comprehensive exam
create_comprehensive_exam() {
  curl -X POST "$BASE_URL/exams" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d '{
      "title": "Comprehensive English Exam",
      "description": "Full coverage exam",
      "type": "comprehensive",
      "level": "medium",
      "category": "both",
      "duration": 60,
      "numberOfQuestions": 30,
      "status": "draft"
    }'
}

# Create customized exam
create_customized_exam() {
  curl -X POST "$BASE_URL/exams" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d '{
      "title": "Grammar: Tenses Quiz",
      "description": "Focused on verb tenses",
      "type": "customized",
      "level": "easy",
      "category": "grammar",
      "masterTag": "Grammar",
      "mainTag": "Tenses",
      "duration": 30,
      "numberOfQuestions": 15,
      "status": "draft"
    }'
}

# Get all exams
get_exams() {
  curl -X GET "$BASE_URL/exams" \
    -H "Authorization: Bearer $TOKEN"
}

# Get exam question stats
get_exam_question_stats() {
  curl -X GET "$BASE_URL/exams/question-stats" \
    -H "Authorization: Bearer $TOKEN"
}

# Get exam by ID
get_exam() {
  curl -X GET "$BASE_URL/exams/$1" \
    -H "Authorization: Bearer $TOKEN"
}

# Get exam for taking (student)
get_exam_for_taking() {
  curl -X GET "$BASE_URL/exams/$1/take" \
    -H "Authorization: Bearer $TOKEN"
}

# Regenerate exam questions
regenerate_exam() {
  curl -X POST "$BASE_URL/exams/$1/regenerate" \
    -H "Authorization: Bearer $TOKEN"
}

# Publish exam
publish_exam() {
  curl -X PATCH "$BASE_URL/exams/$1" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d '{"status": "published"}'
}

# Delete exam
delete_exam() {
  curl -X DELETE "$BASE_URL/exams/$1" \
    -H "Authorization: Bearer $TOKEN"
}

# ============================================
# EXAM RESULTS
# ============================================

# Start exam (student)
start_exam() {
  curl -X POST "$BASE_URL/exam-results/start" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d "{\"examId\": \"$1\"}"
}

# Submit exam (student)
submit_exam() {
  curl -X POST "$BASE_URL/exam-results/submit" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d "{
      \"examId\": \"$1\",
      \"answers\": [
        {\"questionIndex\": 0, \"selectedAnswer\": \"a\"},
        {\"questionIndex\": 1, \"selectedAnswer\": \"b\"},
        {\"questionIndex\": 2, \"selectedAnswer\": \"c\"}
      ]
    }"
}

# Get my results (student)
get_my_results() {
  curl -X GET "$BASE_URL/exam-results/my-results" \
    -H "Authorization: Bearer $TOKEN"
}

# Get exam results (teacher/admin)
get_exam_results() {
  curl -X GET "$BASE_URL/exam-results/exam/$1" \
    -H "Authorization: Bearer $TOKEN"
}

# Get result by ID
get_result() {
  curl -X GET "$BASE_URL/exam-results/$1" \
    -H "Authorization: Bearer $TOKEN"
}

# ============================================
# QUICK TEST WORKFLOW
# ============================================

echo "STMP-T API cURL Examples Loaded"
echo ""
echo "Quick Start:"
echo "  1. Start backend: cd stmp-t-back && pnpm start:dev"
echo "  2. Register: register"
echo "  3. Login: login"
echo "  4. Copy token and set: export TOKEN='your_token_here'"
echo "  5. Get profile: get_profile"
echo ""
echo "Available commands:"
echo "  Authentication: register, login, get_profile"
echo "  Users: create_user, get_users, get_user <id>"
echo "  Courses: create_course <teacher_id>, get_courses, get_my_courses"
echo "  Questions: get_questions, get_question_count, get_question_tags, get_question_stats"
echo "  Exams: create_comprehensive_exam, create_customized_exam, get_exams, get_exam <id>"
echo "         get_exam_for_taking <id>, regenerate_exam <id>, publish_exam <id>, delete_exam <id>"
echo "  Results: start_exam <exam_id>, submit_exam <exam_id>, get_my_results, get_exam_results <exam_id>"
