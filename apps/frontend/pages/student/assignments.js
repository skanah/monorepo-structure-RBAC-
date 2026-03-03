import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Link from "next/link";

export default function StudentAssignments() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    checkAuth();
    fetchAssignments();
  }, [filter]);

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

  const fetchAssignments = async () => {
    try {
      // Mock assignments data
      const mockAssignments = [
        {
          id: 1,
          title: "Control Structures Assignment",
          course: "Introduction to Computer Science",
          courseId: 1,
          description:
            "Implement control structures in your preferred programming language",
          dueDate: "Tomorrow",
          status: "pending",
          priority: "high",
          submitted: false,
          grade: null,
          maxPoints: 100,
        },
        {
          id: 2,
          title: "React Components Project",
          course: "Advanced Web Development",
          courseId: 2,
          description:
            "Build reusable React components with proper state management",
          dueDate: "In 3 days",
          status: "pending",
          priority: "medium",
          submitted: false,
          grade: null,
          maxPoints: 150,
        },
        {
          id: 3,
          title: "Database Design Exercise",
          course: "Database Management",
          courseId: 3,
          description:
            "Design a normalized database schema for a library management system",
          dueDate: "Completed",
          status: "completed",
          priority: "medium",
          submitted: true,
          grade: 85,
          maxPoints: 100,
        },
        {
          id: 4,
          title: "Algorithm Analysis Quiz",
          course: "Data Structures and Algorithms",
          courseId: 4,
          description:
            "Analyze time and space complexity of various algorithms",
          dueDate: "Overdue",
          status: "overdue",
          priority: "high",
          submitted: false,
          grade: null,
          maxPoints: 50,
        },
      ];

      let filteredAssignments = mockAssignments;

      if (filter !== "all") {
        filteredAssignments = mockAssignments.filter(
          (assignment) => assignment.status === filter
        );
      }

      setAssignments(filteredAssignments);
    } catch (error) {
      console.error("Error fetching assignments:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-blue-100 text-blue-800";
      case "overdue":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "high":
        return "text-red-600";
      case "medium":
        return "text-yellow-600";
      case "low":
        return "text-green-600";
      default:
        return "text-gray-600";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading assignments...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>My Assignments - Student - Pwadriel</title>
        <meta
          name="description"
          content="View and manage your course assignments"
        />
      </Head>

      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <Link
                href="/dashboard/student"
                className="text-primary-600 hover:text-primary-500 text-sm"
              >
                ← Back to Dashboard
              </Link>
              <h1 className="text-3xl font-bold text-gray-900 mt-2">
                My Assignments
              </h1>
              <p className="text-gray-600 mt-1">
                Track your assignments and submission deadlines
              </p>
            </div>
            <div className="flex space-x-4">
              <Link href="/dashboard/student" className="btn-secondary">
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
        {/* Filter Tabs */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="flex space-x-4">
            <button
              onClick={() => setFilter("all")}
              className={`px-4 py-2 rounded-md text-sm font-medium ${
                filter === "all"
                  ? "bg-primary-600 text-white"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              All Assignments ({assignments.length})
            </button>
            <button
              onClick={() => setFilter("pending")}
              className={`px-4 py-2 rounded-md text-sm font-medium ${
                filter === "pending"
                  ? "bg-primary-600 text-white"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              Pending (
              {assignments.filter((a) => a.status === "pending").length})
            </button>
            <button
              onClick={() => setFilter("overdue")}
              className={`px-4 py-2 rounded-md text-sm font-medium ${
                filter === "overdue"
                  ? "bg-primary-600 text-white"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              Overdue (
              {assignments.filter((a) => a.status === "overdue").length})
            </button>
            <button
              onClick={() => setFilter("completed")}
              className={`px-4 py-2 rounded-md text-sm font-medium ${
                filter === "completed"
                  ? "bg-primary-600 text-white"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              Completed (
              {assignments.filter((a) => a.status === "completed").length})
            </button>
          </div>
        </div>

        {/* Assignments List */}
        <div className="space-y-6">
          {assignments.map((assignment) => (
            <div
              key={assignment.id}
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-xl font-bold text-gray-900">
                      {assignment.title}
                    </h3>
                    <span
                      className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                        assignment.status
                      )}`}
                    >
                      {assignment.status.replace("_", " ")}
                    </span>
                    <span
                      className={`text-sm font-medium ${getPriorityColor(
                        assignment.priority
                      )}`}
                    >
                      {assignment.priority} priority
                    </span>
                  </div>

                  <p className="text-gray-600 mb-2">
                    Course:{" "}
                    <Link
                      href={`/courses/${assignment.courseId}`}
                      className="text-primary-600 hover:text-primary-500"
                    >
                      {assignment.course}
                    </Link>
                  </p>

                  <p className="text-gray-700 mb-4">{assignment.description}</p>

                  <div className="flex items-center space-x-6 text-sm text-gray-600">
                    <span>📅 Due: {assignment.dueDate}</span>
                    <span>🎯 {assignment.maxPoints} points</span>
                    {assignment.grade && (
                      <span>
                        📊 Grade: {assignment.grade}/{assignment.maxPoints}
                      </span>
                    )}
                  </div>
                </div>

                <div className="ml-6 flex flex-col space-y-2">
                  {assignment.status === "completed" ? (
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {assignment.grade}/{assignment.maxPoints}
                      </div>
                      <div className="text-sm text-gray-600">Grade</div>
                    </div>
                  ) : (
                    <button className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors">
                      {assignment.submitted
                        ? "View Submission"
                        : "Submit Assignment"}
                    </button>
                  )}

                  <Link
                    href={`/courses/${assignment.courseId}`}
                    className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition-colors text-center"
                  >
                    View Course
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {assignments.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-500 text-lg">
              {filter === "all"
                ? "No assignments found"
                : `No ${filter} assignments found`}
            </div>
            <Link href="/dashboard/student" className="mt-4 btn-primary">
              Back to Dashboard
            </Link>
          </div>
        )}

        {/* Assignment Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">
                {assignments.filter((a) => a.status === "pending").length}
              </div>
              <div className="text-sm text-gray-600">Pending</div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-red-600">
                {assignments.filter((a) => a.status === "overdue").length}
              </div>
              <div className="text-sm text-gray-600">Overdue</div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">
                {assignments.filter((a) => a.status === "completed").length}
              </div>
              <div className="text-sm text-gray-600">Completed</div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">
                {assignments
                  .filter((a) => a.grade)
                  .reduce((sum, a) => sum + a.grade, 0) /
                  assignments.filter((a) => a.grade).length || 0}
              </div>
              <div className="text-sm text-gray-600">Avg Grade</div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
