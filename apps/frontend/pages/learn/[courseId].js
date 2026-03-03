import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Link from "next/link";

export default function LearnCourse() {
  const router = useRouter();
  const { courseId } = router.query;
  const [user, setUser] = useState(null);
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentLesson, setCurrentLesson] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (courseId) {
      checkAuth();
      fetchCourse();
    }
  }, [courseId]);

  const checkAuth = () => {
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");

    if (!token || !userData) {
      router.push("/login");
      return;
    }

    const parsedUser = JSON.parse(userData);
    if (parsedUser.role !== "student") {
      router.push("/dashboard/" + parsedUser.role);
      return;
    }

    setUser(parsedUser);
  };

  const fetchCourse = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `http://localhost:3001/courses/${courseId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (data.success) {
        setCourse(data.data.course);
        // Mock progress data
        setProgress(45);
      } else {
        alert("Course not found or access denied");
        router.push("/courses");
      }
    } catch (error) {
      console.error("Error fetching course:", error);
      alert("Failed to load course");
      router.push("/courses");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  };

  const lessons = [
    {
      id: 1,
      title: "Introduction to Programming",
      type: "video",
      duration: "15 min",
      completed: true,
    },
    {
      id: 2,
      title: "Variables and Data Types",
      type: "video",
      duration: "20 min",
      completed: true,
    },
    {
      id: 3,
      title: "Control Structures",
      type: "video",
      duration: "25 min",
      completed: false,
    },
    {
      id: 4,
      title: "Functions and Methods",
      type: "video",
      duration: "30 min",
      completed: false,
    },
    {
      id: 5,
      title: "Quiz: Basic Programming Concepts",
      type: "quiz",
      duration: "10 min",
      completed: false,
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading course...</p>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-gray-500 text-lg">Course not found</div>
          <Link href="/courses" className="mt-4 btn-primary">
            Browse Courses
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>{course.title} - Learn - Pwadriel</title>
        <meta
          name="description"
          content={`Learn ${course.title} on Pwadriel`}
        />
      </Head>

      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <Link
                href="/dashboard/student"
                className="text-primary-600 hover:text-primary-500 text-sm"
              >
                ← Dashboard
              </Link>
              <div>
                <h1 className="text-xl font-bold text-gray-900">
                  {course.title}
                </h1>
                <p className="text-sm text-gray-600">Progress: {progress}%</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/dashboard/student" className="btn-secondary">
                My Courses
              </Link>
              <button
                onClick={handleLogout}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Course Content Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Course Content
              </h3>

              {/* Progress Bar */}
              <div className="mb-6">
                <div className="flex justify-between text-sm mb-2">
                  <span>Progress</span>
                  <span>{progress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-primary-600 h-2 rounded-full"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
              </div>

              {/* Lessons List */}
              <div className="space-y-2">
                {lessons.map((lesson, index) => (
                  <div
                    key={lesson.id}
                    className={`p-3 rounded-lg cursor-pointer transition-colors ${
                      currentLesson === index
                        ? "bg-primary-100 border border-primary-300"
                        : "hover:bg-gray-50"
                    }`}
                    onClick={() => setCurrentLesson(index)}
                  >
                    <div className="flex items-center space-x-3">
                      <div
                        className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                          lesson.completed
                            ? "bg-green-100 text-green-800"
                            : currentLesson === index
                            ? "bg-primary-100 text-primary-800"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {lesson.completed
                          ? "✓"
                          : lesson.type === "quiz"
                          ? "Q"
                          : index + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p
                          className={`text-sm font-medium truncate ${
                            lesson.completed
                              ? "text-gray-900"
                              : currentLesson === index
                              ? "text-primary-900"
                              : "text-gray-700"
                          }`}
                        >
                          {lesson.title}
                        </p>
                        <p className="text-xs text-gray-500">
                          {lesson.duration}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-lg shadow-md p-6">
              {/* Current Lesson Header */}
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  {lessons[currentLesson]?.title}
                </h2>
                <div className="flex items-center space-x-4 text-sm text-gray-600">
                  <span>📹 Video Lesson</span>
                  <span>•</span>
                  <span>{lessons[currentLesson]?.duration}</span>
                  <span>•</span>
                  <span>
                    Lesson {currentLesson + 1} of {lessons.length}
                  </span>
                </div>
              </div>

              {/* Video Player Placeholder */}
              <div
                className="bg-gray-900 rounded-lg mb-6"
                style={{ height: "400px" }}
              >
                <div className="h-full flex items-center justify-center">
                  <div className="text-center text-white">
                    <div className="text-6xl mb-4">🎥</div>
                    <p className="text-xl">Video Player</p>
                    <p className="text-sm opacity-75 mt-2">
                      {lessons[currentLesson]?.title}
                    </p>
                  </div>
                </div>
              </div>

              {/* Lesson Content */}
              <div className="prose max-w-none mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">
                  Lesson Overview
                </h3>
                <p className="text-gray-700 mb-4">
                  This lesson covers the fundamental concepts of{" "}
                  {lessons[currentLesson]?.title.toLowerCase()}. You'll learn
                  practical skills and gain hands-on experience through
                  interactive examples and exercises.
                </p>

                <h4 className="text-md font-semibold text-gray-900 mb-2">
                  Key Learning Objectives:
                </h4>
                <ul className="list-disc list-inside text-gray-700 space-y-1 mb-4">
                  <li>Understand the core concepts and principles</li>
                  <li>Apply knowledge through practical examples</li>
                  <li>Complete hands-on exercises and assignments</li>
                  <li>Demonstrate mastery through quizzes and assessments</li>
                </ul>
              </div>

              {/* Navigation Buttons */}
              <div className="flex justify-between items-center">
                <button
                  onClick={() =>
                    setCurrentLesson(Math.max(0, currentLesson - 1))
                  }
                  disabled={currentLesson === 0}
                  className="px-6 py-3 bg-gray-500 text-white rounded-md hover:bg-gray-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                  ← Previous Lesson
                </button>

                <div className="flex space-x-3">
                  <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
                    📝 Take Notes
                  </button>
                  <button className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors">
                    ✓ Mark Complete
                  </button>
                </div>

                <button
                  onClick={() =>
                    setCurrentLesson(
                      Math.min(lessons.length - 1, currentLesson + 1)
                    )
                  }
                  disabled={currentLesson === lessons.length - 1}
                  className="px-6 py-3 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                  Next Lesson →
                </button>
              </div>
            </div>

            {/* Additional Resources */}
            <div className="bg-white rounded-lg shadow-md p-6 mt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Additional Resources
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center space-x-3 mb-2">
                    <span className="text-2xl">📄</span>
                    <div>
                      <p className="font-medium text-gray-900">Lesson Notes</p>
                      <p className="text-sm text-gray-600">PDF • 2.3 MB</p>
                    </div>
                  </div>
                  <button className="text-primary-600 hover:text-primary-500 text-sm font-medium">
                    Download
                  </button>
                </div>

                <div className="p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center space-x-3 mb-2">
                    <span className="text-2xl">💻</span>
                    <div>
                      <p className="font-medium text-gray-900">Code Examples</p>
                      <p className="text-sm text-gray-600">ZIP • 1.8 MB</p>
                    </div>
                  </div>
                  <button className="text-primary-600 hover:text-primary-500 text-sm font-medium">
                    Download
                  </button>
                </div>

                <div className="p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center space-x-3 mb-2">
                    <span className="text-2xl">❓</span>
                    <div>
                      <p className="font-medium text-gray-900">
                        Discussion Forum
                      </p>
                      <p className="text-sm text-gray-600">
                        Join the conversation
                      </p>
                    </div>
                  </div>
                  <button className="text-primary-600 hover:text-primary-500 text-sm font-medium">
                    View Forum
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
