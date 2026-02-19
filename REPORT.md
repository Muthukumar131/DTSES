# Digital Teaching Strategy Evaluation System (DTSES) - Project Report

## 1. Project Overview
The **Digital Teaching Strategy Evaluation System (DTSES)** is a web-based platform designed to evaluate and improve teaching methodologies in educational institutions. Unlike traditional manual feedback systems, DTSES leverages digital forms and automated analytics to provide real-time insights into the effectiveness of strategies like *Lecture, Flipped Classroom, Gamified Learning, and Project-Based Learning*.

## 2. Key Features

### User Roles
-   **Admin**: Total system oversight. View institute-wide analytics, compare teaching strategies, and receive AI-driven suggestions for improvement.
-   **Teacher**: Create courses and assign specific teaching strategies to them. View the list of their active courses.
-   **Student**: Browse available courses, submit detailed feedback (ratings & comments), and contribute to the evaluation data.

### Analytics & Intelligence
-   **Automated Metrics**: The system automatically calculates:
    -   *Engagement Score*: Based on interaction and participation ratings.
    -   *Clarity Score*: Based on understanding and usefulness.
    -   *SEI (Strategy Effectiveness Index)*: A weighted composite score of Engagement, Clarity, and Learning Outcomes.
-   **Sentiment Analysis**: Automatically analyzes student comments to detect Positive, Negative, or Neutral sentiment using keyword matching.
-   **AI Suggestion Engine**: A rule-based system that analyzes aggregated scores and suggests specific improvements (e.g., "Increase interactivity") if performance metrics fall below thresholds.

### Dashboard Vizualization
-   Professional, responsive dashboards built with **React** and **Tailwind CSS**.
-   Interactive charts powered by **Recharts** (Bar charts for comparison, Pie charts for sentiment).

## 3. Technology Stack

### Frontend
-   **React.js (Vite)**: Component-based UI.
-   **Tailwind CSS**: Utility-first styling for modern design.
-   **Recharts**: Data visualization.
-   **Axios**: API communication.
-   **React Router**: Navigation and protected routes.

### Backend
-   **Node.js & Express**: API server and logic handling.
-   **MongoDB & Mongoose**: NoSQL database for flexible data modeling.
-   **JWT (JSON Web Tokens)**: Secure stateless authentication.
-   **Bcrypt.js**: Password hashing.

## 4. Implementation Details

### Database Schema
-   **Users**: Stores name, email, password (hashed), and role.
-   **Courses**: Linkes to a Teacher. Stores `courseName` and `strategyType`.
-   **Feedbacks**: Links to Student and Course. Stores generic ratings (1-5), `comment`, `calculatedScores`, and `sentiment`.

### API Endpoints
-   `POST /api/auth/register` & `login`: User authentication.
-   `POST /api/courses`: Create a new course (Teacher only).
-   `GET /api/courses`: Get own courses (Teacher).
-   `GET /api/courses/all`: Get all courses (Student).
-   `POST /api/feedback`: Submit feedback & auto-calculate scores (Student).
-   `GET /api/feedback/analytics`: Get aggregated data & AI suggestions (Admin).

## 5. Conclusion
DTSES successfully digitizes the feedback loop in education. By moving from manual surveys to a data-driven digital platform, institutes can make faster, more informed decisions to enhance the quality of education.
