import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Link from "next/link";

export default function InstructorCourses() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
    fetchCourses();
  }, []);

  const checkAuth = () => {
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");

    if (!token || !userData) {
      router.push("/login");
      return;
    }

    const parsedUser = JSON.parse(userData);
    if (parsedUser.role !== "instructor") {
      router.push("/dashboard/" + parsedUser.role);
      return;
    }

    setUser(parsedUser);
  };

  const fetchCourses = async () => {
    try {
      // Mock courses data
      const mockCourses = [
        {
          id: 1,
          title: "Introduction to Computer Science",
          category: "Computer Science",
          level: "beginner",
          enrolledStudents: 25,
          maxStudents: 50,
          status: "active",
          rating: 4.5,
          completionRate: 78,
          lastActivity: "2 hours ago",
          revenue: { total: 1250000, thisMonth: 170000 },
        },
        {
          id: 2,
          title: "Advanced Web Development",
          category: "Web Development",
          level: "advanced",
          enrolledStudents: 28,
          maxStudents: 30,
          status: "active",
          rating: 4.8,
          completionRate: 85,
          lastActivity: "1 hour ago",
          revenue: { total: 2100000, thisMonth: 250000 },
        },
      ];

      setCourses(mockCourses);
    } catch (error) {
      console.error("Error fetching courses:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading courses...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>My Courses - Instructor - Pwadriel</title>
        <meta
          name="description"
          content="Manage your courses and track performance"
        />
      </Head>

      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <Link
                href="/dashboard/instructor"
                className="text-primary-600 hover:text-primary-500 text-sm"
              >
                ← Back to Dashboard
              </Link>
              <h1 className="text-3xl font-bold text-gray-900 mt-2">
                My Courses
              </h1>
              <p className="text-gray-600 mt-1">
                Manage and track your course performance
              </p>
            </div>
            <div className="flex space-x-4">
              <Link href="/instructor/courses/create" className="btn-primary">
                + Create Course
              </Link>
              <Link href="/dashboard/instructor" className="btn-secondary">
                Dashboard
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
        {/* Courses Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <div
              key={course.id}
              className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">
                      {course.title}
                    </h3>
                    <p className="text-sm text-gray-600 mb-2">
                      {course.category} • {course.level}
                    </p>
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <span>
                        👥 {course.enrolledStudents}/{course.maxStudents}
                      </span>
                      <span>⭐ {course.rating}</span>
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      course.status === "active"
                        ? "bg-green-100 text-green-800"
                        : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {course.status}
                  </span>
                </div>

                <div className="mb-4">
                  <div className="flex justify-between text-sm mb-1">
                    <span>Completion Rate</span>
                    <span>{course.completionRate}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-primary-600 h-2 rounded-full"
                      style={{ width: `${course.completionRate}%` }}
                    ></div>
                  </div>
                </div>

                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm text-gray-600">Revenue</p>
                    <p className="text-lg font-bold text-green-600">
                      ₦{course.revenue.total.toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">This Month</p>
                    <p className="text-lg font-bold text-blue-600">
                      ₦{course.revenue.thisMonth.toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="flex space-x-2">
                  <Link
                    href={`/instructor/courses/${course.id}`}
                    className="flex-1 text-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
                  >
                    Manage
                  </Link>
                  <Link
                    href={`/courses/${course.id}`}
                    className="flex-1 text-center px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition-colors"
                  >
                    View
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {courses.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-500 text-lg">No courses found</div>
            <Link
              href="/instructor/courses/create"
              className="mt-4 btn-primary"
            >
              Create Your First Course
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
