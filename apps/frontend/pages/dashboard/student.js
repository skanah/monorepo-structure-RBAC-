import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Link from "next/link";

export default function StudentDashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [courses, setCourses] = useState([]);
  const [analytics, setAnalytics] = useState({});
  const [recentActivities, setRecentActivities] = useState([]);
  const [upcomingAssignments, setUpcomingAssignments] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
    fetchDashboardData();
  }, []);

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

  const fetchDashboardData = async () => {
    try {
      // Mock comprehensive student dashboard data
      const mockCourses = [
        {
          id: 1,
          title: "Introduction to Computer Science",
          instructor: "Dr. Adebayo Johnson",
          progress: 75,
          nextLesson: "Control Structures",
          dueDate: "Tomorrow",
          status: "in-progress",
          rating: 4.8,
          lastAccessed: "2 hours ago",
        },
        {
          id: 2,
          title: "Advanced Web Development",
          instructor: "Prof. Sarah Williams",
          progress: 45,
          nextLesson: "React Components",
          dueDate: "In 3 days",
          status: "in-progress",
          rating: 4.9,
          lastAccessed: "1 day ago",
        },
        {
          id: 3,
          title: "Data Structures and Algorithms",
          instructor: "Dr. Michael Chen",
          progress: 100,
          nextLesson: "Completed",
          dueDate: "Completed",
          status: "completed",
          rating: 4.7,
          lastAccessed: "3 days ago",
        },
      ];

      const mockAnalytics = {
        totalCourses: 3,
        completedCourses: 1,
        inProgressCourses: 2,
        totalHoursLearned: 45,
        averageProgress: 73,
        streakDays: 12,
        certificatesEarned: 1,
        totalPoints: 2850,
      };

      const mockActivities = [
        {
          id: 1,
          type: "completion",
          message: "Completed 'Arrays and Strings' module",
          time: "2 hours ago",
          icon: "✅",
        },
        {
          id: 2,
          type: "enrollment",
          message: "Enrolled in 'Advanced Web Development'",
          time: "1 day ago",
          icon: "📚",
        },
        {
          id: 3,
          type: "achievement",
          message: "Earned 'Quick Learner' badge",
          time: "2 days ago",
          icon: "🏆",
        },
        {
          id: 4,
          type: "quiz",
          message: "Scored 95% on 'Control Structures' quiz",
          time: "3 days ago",
          icon: "📝",
        },
      ];

      const mockAssignments = [
        {
          id: 1,
          title: "Control Structures Assignment",
          course: "Introduction to Computer Science",
          dueDate: "Tomorrow",
          status: "pending",
          priority: "high",
        },
        {
          id: 2,
          title: "React Components Project",
          course: "Advanced Web Development",
          dueDate: "In 3 days",
          status: "pending",
          priority: "medium",
        },
      ];

      const mockAchievements = [
        {
          id: 1,
          title: "First Course Completed",
          description: "Completed your first course on Pwadriel",
          icon: "🎓",
          earnedDate: "2 weeks ago",
          rarity: "common",
        },
        {
          id: 2,
          title: "Quick Learner",
          description: "Completed 5 lessons in one day",
          icon: "⚡",
          earnedDate: "2 days ago",
          rarity: "rare",
        },
        {
          id: 3,
          title: "Perfect Score",
          description: "Scored 100% on a quiz",
          icon: "💯",
          earnedDate: "1 week ago",
          rarity: "epic",
        },
      ];

      setCourses(mockCourses);
      setAnalytics(mockAnalytics);
      setRecentActivities(mockActivities);
      setUpcomingAssignments(mockAssignments);
      setAchievements(mockAchievements);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  };

  const getProgressColor = (progress) => {
    if (progress >= 80) return "bg-green-500";
    if (progress >= 60) return "bg-yellow-500";
    if (progress >= 40) return "bg-orange-500";
    return "bg-red-500";
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "high":
        return "border-red-200 bg-red-50";
      case "medium":
        return "border-yellow-200 bg-yellow-50";
      case "low":
        return "border-green-200 bg-green-50";
      default:
        return "border-gray-200 bg-gray-50";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading student dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>Student Dashboard - Pwadriel</title>
        <meta
          name="description"
          content="Comprehensive student learning dashboard with progress tracking and achievements"
        />
      </Head>

      {/* Enhanced Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <div className="flex-shrink-0">
                <div className="h-12 w-12 rounded-full bg-primary-100 flex items-center justify-center">
                  <span className="text-xl font-bold text-primary-600">
                    {user?.firstName?.[0]}
                    {user?.lastName?.[0]}
                  </span>
                </div>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Pwadriel Student
                </h1>
                <p className="text-sm text-gray-600">
                  Welcome back, {user?.firstName} {user?.lastName}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/courses" className="btn-secondary">
                📚 Browse Courses
              </Link>
              <Link href="/institutions" className="btn-secondary">
                🏫 Apply to Schools
              </Link>
              <Link href="/student/profile" className="btn-secondary">
                👤 Profile
              </Link>
              <Link href="/student/assignments" className="btn-secondary">
                📝 Assignments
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

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Learning Progress Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Learning Streak */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Learning Streak
                </p>
                <p className="text-3xl font-bold text-orange-600">
                  {analytics.streakDays}
                </p>
                <p className="text-xs text-gray-500 mt-1">days in a row</p>
              </div>
              <div className="p-3 bg-orange-100 rounded-full">
                <svg
                  className="w-6 h-6 text-orange-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9.879 16.121A3 3 0 1012.015 11L11 14H9c0 .768.293 1.536.879 2.121z"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* Total Hours Learned */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Hours Learned
                </p>
                <p className="text-3xl font-bold text-blue-600">
                  {analytics.totalHoursLearned}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  total learning time
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <svg
                  className="w-6 h-6 text-blue-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* Courses Completed */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Courses Completed
                </p>
                <p className="text-3xl font-bold text-green-600">
                  {analytics.completedCourses}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  out of {analytics.totalCourses}
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <svg
                  className="w-6 h-6 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* Certificates Earned */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Certificates
                </p>
                <p className="text-3xl font-bold text-purple-600">
                  {analytics.certificatesEarned}
                </p>
                <p className="text-xs text-gray-500 mt-1">earned so far</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <svg
                  className="w-6 h-6 text-purple-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Current Courses & Upcoming Assignments */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Current Courses */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">
                My Courses
              </h3>
              <Link
                href="/courses"
                className="text-sm text-primary-600 hover:text-primary-500"
              >
                Browse more
              </Link>
            </div>
            <div className="space-y-4">
              {courses.map((course) => (
                <div
                  key={course.id}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h4 className="font-medium text-gray-900">
                          {course.title}
                        </h4>
                        {course.status === "completed" && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            Completed
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 mb-2">
                        by {course.instructor}
                      </p>
                      <div className="flex items-center space-x-4 text-xs text-gray-500">
                        <span>📚 {course.nextLesson}</span>
                        <span>⏰ {course.dueDate}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-900 mb-1">
                        {course.progress}%
                      </div>
                      <div className="w-20 bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${getProgressColor(
                            course.progress
                          )}`}
                          style={{ width: `${course.progress}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center space-x-1">
                      {[...Array(5)].map((_, i) => (
                        <svg
                          key={i}
                          className={`w-4 h-4 ${
                            i < Math.floor(course.rating)
                              ? "text-yellow-400"
                              : "text-gray-300"
                          }`}
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                      <span className="text-xs text-gray-600 ml-1">
                        {course.rating}
                      </span>
                    </div>
                    <Link
                      href={`/learn/${course.id}`}
                      className="text-sm text-primary-600 hover:text-primary-500 font-medium"
                    >
                      {course.status === "completed"
                        ? "Review Course"
                        : "Continue Learning"}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Upcoming Assignments */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">
                Upcoming Assignments
              </h3>
              <Link
                href="/student/assignments"
                className="text-sm text-primary-600 hover:text-primary-500"
              >
                View all
              </Link>
            </div>
            <div className="space-y-4">
              {upcomingAssignments.map((assignment) => (
                <div
                  key={assignment.id}
                  className={`border rounded-lg p-4 ${getPriorityColor(
                    assignment.priority
                  )}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900 mb-1">
                        {assignment.title}
                      </h4>
                      <p className="text-sm text-gray-600 mb-2">
                        {assignment.course}
                      </p>
                      <div className="flex items-center space-x-2">
                        <span
                          className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                            assignment.priority === "high"
                              ? "bg-red-100 text-red-800"
                              : assignment.priority === "medium"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-green-100 text-green-800"
                          }`}
                        >
                          {assignment.priority} priority
                        </span>
                        <span className="text-xs text-gray-500">
                          Due: {assignment.dueDate}
                        </span>
                      </div>
                    </div>
                    <Link
                      href={`/assignment/${assignment.id}`}
                      className="btn-primary text-xs"
                    >
                      Start
                    </Link>
                  </div>
                </div>
              ))}
              {upcomingAssignments.length === 0 && (
                <div className="text-center py-8">
                  <svg
                    className="mx-auto h-12 w-12 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                  <h3 className="mt-2 text-sm font-medium text-gray-900">
                    No upcoming assignments
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Great job staying on top of your work!
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Achievements & Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Achievements */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">
                Achievements
              </h3>
              <Link
                href="/student/achievements"
                className="text-sm text-primary-600 hover:text-primary-500"
              >
                View all
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-4">
              {achievements.map((achievement) => (
                <div
                  key={achievement.id}
                  className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg"
                >
                  <div className="text-2xl">{achievement.icon}</div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">
                      {achievement.title}
                    </h4>
                    <p className="text-sm text-gray-600">
                      {achievement.description}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Earned {achievement.earnedDate}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      achievement.rarity === "epic"
                        ? "bg-purple-100 text-purple-800"
                        : achievement.rarity === "rare"
                        ? "bg-blue-100 text-blue-800"
                        : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {achievement.rarity}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">
                Recent Activity
              </h3>
              <Link
                href="/student/activity"
                className="text-sm text-primary-600 hover:text-primary-500"
              >
                View all
              </Link>
            </div>
            <div className="space-y-4">
              {recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-start space-x-3">
                  <div className="flex-shrink-0">
                    <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center">
                      <span className="text-sm">{activity.icon}</span>
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">
                      {activity.message}
                    </p>
                    <p className="text-xs text-gray-500">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
