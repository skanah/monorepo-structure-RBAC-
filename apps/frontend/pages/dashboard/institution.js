import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Link from "next/link";

export default function InstitutionDashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [applications, setApplications] = useState([]);
  const [filteredApplications, setFilteredApplications] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [analytics, setAnalytics] = useState({});
  const [recentActivities, setRecentActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deliveryFilter, setDeliveryFilter] = useState("all");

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
    if (parsedUser.role !== "institution") {
      router.push("/dashboard/" + parsedUser.role);
      return;
    }

    setUser(parsedUser);
  };

  const fetchDashboardData = async () => {
    try {
      // Mock comprehensive institution dashboard data
      const mockApplications = [
        {
          id: 1,
          studentName: "Adebayo Johnson",
          program: "Computer Science",
          status: "pending",
          submittedDate: "2 days ago",
          documents: ["WAEC", "JAMB", "Birth Certificate"],
          priority: "high",
          deliveryMode: "online",
        },
        {
          id: 2,
          studentName: "Sarah Williams",
          program: "Business Administration",
          status: "under_review",
          submittedDate: "1 day ago",
          documents: ["WAEC", "JAMB", "Recommendation Letter"],
          priority: "medium",
          deliveryMode: "onsite",
        },
        {
          id: 3,
          studentName: "Michael Chen",
          program: "Engineering",
          status: "approved",
          submittedDate: "3 days ago",
          documents: ["WAEC", "JAMB", "Medical Report"],
          priority: "high",
          deliveryMode: "onsite",
        },
        {
          id: 4,
          studentName: "Grace Okafor",
          program: "Medicine",
          status: "rejected",
          submittedDate: "1 week ago",
          documents: ["WAEC", "JAMB", "Medical Certificate"],
          priority: "high",
          deliveryMode: "onsite",
        },
        {
          id: 5,
          studentName: "Emeka Nwosu",
          program: "Data Science",
          status: "pending",
          submittedDate: "1 day ago",
          documents: ["WAEC", "JAMB", "Transcript"],
          priority: "medium",
          deliveryMode: "online",
        },
        {
          id: 6,
          studentName: "Fatima Ibrahim",
          program: "Nursing",
          status: "approved",
          submittedDate: "4 days ago",
          documents: ["WAEC", "JAMB", "Health Certificate"],
          priority: "high",
          deliveryMode: "onsite",
        },
      ];

      const mockPrograms = [
        {
          id: 1,
          name: "Computer Science",
          level: "undergraduate",
          capacity: 200,
          enrolled: 180,
          tuition: 150000,
          duration: "4 years",
          accreditation: "NUC Accredited",
        },
        {
          id: 2,
          name: "Business Administration",
          level: "undergraduate",
          capacity: 150,
          enrolled: 145,
          tuition: 120000,
          duration: "4 years",
          accreditation: "NUC Accredited",
        },
        {
          id: 3,
          name: "Medicine",
          level: "undergraduate",
          capacity: 100,
          enrolled: 95,
          tuition: 500000,
          duration: "6 years",
          accreditation: "MDCN Accredited",
        },
      ];

      const mockAnalytics = {
        totalApplications: 247,
        pendingApplications: 45,
        approvedApplications: 189,
        rejectedApplications: 13,
        totalPrograms: 12,
        totalStudents: 2150,
        averageTuition: 285000,
        acceptanceRate: 76.5,
        revenueThisMonth: 12500000,
        newApplicationsThisWeek: 23,
      };

      const mockActivities = [
        {
          id: 1,
          type: "application",
          message: "New application received from Adebayo Johnson",
          time: "2 hours ago",
          icon: "📄",
        },
        {
          id: 2,
          type: "approval",
          message: "Application approved for Michael Chen",
          time: "4 hours ago",
          icon: "✅",
        },
        {
          id: 3,
          type: "enrollment",
          message: "Sarah Williams completed enrollment process",
          time: "1 day ago",
          icon: "🎓",
        },
        {
          id: 4,
          type: "payment",
          message: "Tuition payment received: ₦150,000",
          time: "2 days ago",
          icon: "💰",
        },
        {
          id: 5,
          type: "program",
          message: "New program 'Data Science' added",
          time: "3 days ago",
          icon: "📚",
        },
      ];

      setApplications(mockApplications);
      setPrograms(mockPrograms);
      setAnalytics(mockAnalytics);
      setRecentActivities(mockActivities);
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

  const getStatusColor = (status) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      case "under_review":
        return "bg-yellow-100 text-yellow-800";
      case "pending":
        return "bg-blue-100 text-blue-800";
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
          <p className="mt-4 text-gray-600">Loading institution dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>Institution Dashboard - Pwadriel</title>
        <meta
          name="description"
          content="Comprehensive institution dashboard with application management and analytics"
        />
      </Head>

      {/* Enhanced Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <div className="flex-shrink-0">
                <div className="h-12 w-12 rounded-full bg-primary-100 flex items-center justify-center">
                  <span className="text-xl font-bold text-primary-600">🏫</span>
                </div>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Institution Dashboard
                </h1>
                <p className="text-sm text-gray-600">
                  Welcome back, {user?.firstName} {user?.lastName}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/institution/profile" className="btn-secondary">
                🏢 Profile
              </Link>
              <Link href="/institution/programs" className="btn-secondary">
                📚 Programs
              </Link>
              <Link href="/institution/applications" className="btn-secondary">
                📄 Applications
              </Link>
              <Link href="/institution/analytics" className="btn-secondary">
                📊 Analytics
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
        {/* Key Metrics Dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Applications */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Total Applications
                </p>
                <p className="text-3xl font-bold text-blue-600">
                  {analytics.totalApplications}
                </p>
                <div className="flex items-center mt-2">
                  <span className="text-green-600 text-sm font-medium">
                    +{analytics.newApplicationsThisWeek}
                  </span>
                  <span className="text-gray-500 text-sm ml-2">this week</span>
                </div>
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
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* Acceptance Rate */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Acceptance Rate
                </p>
                <p className="text-3xl font-bold text-green-600">
                  {analytics.acceptanceRate}%
                </p>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                  <div
                    className="bg-green-600 h-2 rounded-full"
                    style={{ width: `${analytics.acceptanceRate}%` }}
                  ></div>
                </div>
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

          {/* Monthly Revenue */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Monthly Revenue
                </p>
                <p className="text-3xl font-bold text-purple-600">
                  ₦{(analytics.revenueThisMonth / 1000000).toFixed(1)}M
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  ₦{analytics.revenueThisMonth.toLocaleString()}
                </p>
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
                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* Total Students */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Total Students
                </p>
                <p className="text-3xl font-bold text-orange-600">
                  {analytics.totalStudents.toLocaleString()}
                </p>
                <p className="text-xs text-gray-500 mt-1">enrolled students</p>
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
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Applications & Programs Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Recent Applications */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">
                Recent Applications
              </h3>
              <Link
                href="/institution/applications"
                className="text-sm text-primary-600 hover:text-primary-500"
              >
                View all ({analytics.totalApplications})
              </Link>
            </div>

            {/* Delivery Mode Filter */}
            <div className="mb-6">
              <div className="flex space-x-2">
                <button
                  onClick={() => setDeliveryFilter("all")}
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    deliveryFilter === "all"
                      ? "bg-primary-600 text-white"
                      : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                  }`}
                >
                  All ({applications.length})
                </button>
                <button
                  onClick={() => setDeliveryFilter("online")}
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    deliveryFilter === "online"
                      ? "bg-blue-600 text-white"
                      : "bg-blue-100 text-blue-800 hover:bg-blue-200"
                  }`}
                >
                  🌐 Online (
                  {
                    applications.filter((a) => a.deliveryMode === "online")
                      .length
                  }
                  )
                </button>
                <button
                  onClick={() => setDeliveryFilter("onsite")}
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    deliveryFilter === "onsite"
                      ? "bg-green-600 text-white"
                      : "bg-green-100 text-green-800 hover:bg-green-200"
                  }`}
                >
                  🏫 On-Campus (
                  {
                    applications.filter((a) => a.deliveryMode === "onsite")
                      .length
                  }
                  )
                </button>
              </div>
            </div>
            <div className="space-y-4">
              {applications
                .filter((app) =>
                  deliveryFilter === "all"
                    ? true
                    : app.deliveryMode === deliveryFilter
                )
                .slice(0, 4)
                .map((application) => (
                  <div
                    key={application.id}
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h4 className="font-medium text-gray-900">
                            {application.studentName}
                          </h4>
                          <span
                            className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                              application.status
                            )}`}
                          >
                            {application.status.replace("_", " ")}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">
                          Applied for: {application.program}
                        </p>
                        <div className="flex items-center space-x-4 text-xs text-gray-500 mb-2">
                          <span>📅 {application.submittedDate}</span>
                          <span
                            className={getPriorityColor(application.priority)}
                          >
                            {application.priority} priority
                          </span>
                          <span
                            className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                              application.deliveryMode === "online"
                                ? "bg-blue-100 text-blue-800"
                                : "bg-green-100 text-green-800"
                            }`}
                          >
                            {application.deliveryMode === "online"
                              ? "🌐 Online"
                              : "🏫 On-Campus"}
                          </span>
                        </div>
                      </div>
                      <Link
                        href={`/application/${application.id}`}
                        className="btn-primary text-xs"
                      >
                        Review
                      </Link>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1">
                      {application.documents.map((doc, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-700"
                        >
                          {doc}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* Programs Overview */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">
                Programs Overview
              </h3>
              <Link
                href="/institution/programs"
                className="text-sm text-primary-600 hover:text-primary-500"
              >
                Manage all ({analytics.totalPrograms})
              </Link>
            </div>
            <div className="space-y-4">
              {programs.map((program) => (
                <div
                  key={program.id}
                  className="border border-gray-200 rounded-lg p-4"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900 mb-1">
                        {program.name}
                      </h4>
                      <p className="text-sm text-gray-600 mb-2">
                        {program.level} • {program.duration}
                      </p>
                      <div className="flex items-center space-x-4 text-xs text-gray-500">
                        <span>
                          👥 {program.enrolled}/{program.capacity}
                        </span>
                        <span>💰 ₦{program.tuition.toLocaleString()}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-900 mb-1">
                        {Math.round(
                          (program.enrolled / program.capacity) * 100
                        )}
                        %
                      </div>
                      <div className="w-16 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-primary-600 h-2 rounded-full"
                          style={{
                            width: `${
                              (program.enrolled / program.capacity) * 100
                            }%`,
                          }}
                        ></div>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      {program.accreditation}
                    </span>
                    <Link
                      href={`/program/${program.id}`}
                      className="text-sm text-primary-600 hover:text-primary-500 font-medium"
                    >
                      Manage
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Application Status & Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Application Status Breakdown */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">
              Application Status
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
                  <span className="text-sm text-gray-600">Pending Review</span>
                </div>
                <span className="text-sm font-medium text-gray-900">
                  {analytics.pendingApplications}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 bg-yellow-500 rounded-full"></div>
                  <span className="text-sm text-gray-600">Under Review</span>
                </div>
                <span className="text-sm font-medium text-gray-900">
                  {Math.round(analytics.totalApplications * 0.15)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-gray-600">Approved</span>
                </div>
                <span className="text-sm font-medium text-gray-900">
                  {analytics.approvedApplications}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 bg-red-500 rounded-full"></div>
                  <span className="text-sm text-gray-600">Rejected</span>
                </div>
                <span className="text-sm font-medium text-gray-900">
                  {analytics.rejectedApplications}
                </span>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">
                Recent Activity
              </h3>
              <Link
                href="/institution/activity"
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
