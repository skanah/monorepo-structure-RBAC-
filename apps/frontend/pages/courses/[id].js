import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Link from "next/link";

export default function CourseDetail() {
  const router = useRouter();
  const { id } = router.query;
  const [course, setCourse] = useState(null);
  const [enrollmentStatus, setEnrollmentStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    if (id) {
      checkAuth();
      fetchCourse();
    }
  }, [id]);

  const checkAuth = () => {
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");

    if (token && userData) {
      setUser(JSON.parse(userData));
    }
  };

  const fetchCourse = async () => {
    try {
      const token = localStorage.getItem("token");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      console.log("Fetching course with ID:", id);
      const response = await fetch(`http://localhost:3001/courses/${id}`, {
        headers,
      });
      const data = await response.json();

      console.log("Course API response:", data);

      if (data.success) {
        console.log("Course data:", data.data.course);
        setCourse(data.data.course);
        setEnrollmentStatus(data.data.enrollmentStatus);
      } else {
        console.error("API returned error:", data.error);
      }
    } catch (error) {
      console.error("Error fetching course:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async () => {
    if (!user) {
      router.push("/login");
      return;
    }

    setEnrolling(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `http://localhost:3001/courses/${id}/enroll`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (data.success) {
        alert("Successfully enrolled in the course!");
        fetchCourse(); // Refresh to update enrollment status
      } else {
        alert(data.error || "Failed to enroll in course");
      }
    } catch (error) {
      console.error("Error enrolling in course:", error);
      alert("Failed to enroll in course. Please try again.");
    } finally {
      setEnrolling(false);
    }
  };

  const handleRateCourse = async (rating) => {
    if (!user) {
      router.push("/login");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `http://localhost:3001/courses/${id}/rating`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ rating }),
        }
      );

      const data = await response.json();

      if (data.success) {
        alert("Thank you for rating this course!");
        fetchCourse(); // Refresh to show updated rating
      } else {
        alert(data.error || "Failed to submit rating");
      }
    } catch (error) {
      console.error("Error rating course:", error);
      alert("Failed to submit rating. Please try again.");
    }
  };

  const getLevelColor = (level) => {
    switch (level) {
      case "beginner":
        return "bg-green-100 text-green-800";
      case "intermediate":
        return "bg-yellow-100 text-yellow-800";
      case "advanced":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <button
          key={i}
          onClick={() => handleRateCourse(i)}
          className={`text-2xl ${
            i <= rating ? "text-yellow-400" : "text-gray-300"
          } hover:text-yellow-400`}
        >
          ★
        </button>
      );
    }
    return stars;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading course details...</p>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-gray-500 text-lg">Course not found.</div>
          <Link
            href="/courses"
            className="mt-4 text-primary-600 hover:text-primary-500"
          >
            ← Back to Courses
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>{course.title} - Pwadriel LMS</title>
        <meta name="description" content={course.description} />
      </Head>

      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <Link
                href="/courses"
                className="text-primary-600 hover:text-primary-500 text-sm"
              >
                ← Back to Courses
              </Link>
              <h1 className="text-3xl font-bold text-gray-900 mt-2">
                {course.title}
              </h1>
              <p className="text-gray-600 mt-1">{course.description}</p>
            </div>
            <div className="flex space-x-4">
              {user ? (
                <Link href="/dashboard/student" className="btn-secondary">
                  My Dashboard
                </Link>
              ) : (
                <Link href="/login" className="btn-primary">
                  Sign In
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Course Thumbnail */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden mb-8">
              <div className="h-64 bg-gray-200 flex items-center justify-center">
                <span className="text-gray-500 text-lg">Course Thumbnail</span>
              </div>
            </div>

            {/* Tabs */}
            <div className="bg-white rounded-lg shadow-md mb-8">
              <div className="border-b border-gray-200">
                <nav className="flex">
                  {["overview", "curriculum", "reviews"].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`px-6 py-3 text-sm font-medium border-b-2 ${
                        activeTab === tab
                          ? "border-primary-500 text-primary-600"
                          : "border-transparent text-gray-500 hover:text-gray-700"
                      }`}
                    >
                      {tab.charAt(0).toUpperCase() + tab.slice(1)}
                    </button>
                  ))}
                </nav>
              </div>

              <div className="p-6">
                {activeTab === "overview" && (
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">
                      About This Course
                    </h3>
                    <p className="text-gray-600 mb-6">{course.description}</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">
                          What You'll Learn
                        </h4>
                        <ul className="list-disc list-inside text-gray-600 space-y-1">
                          {course.learningObjectives.map((objective, index) => (
                            <li key={index}>{objective}</li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">
                          Prerequisites
                        </h4>
                        <ul className="list-disc list-inside text-gray-600 space-y-1">
                          {course.prerequisites.map((prereq, index) => (
                            <li key={index}>{prereq}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Tags</h4>
                      <div className="flex flex-wrap gap-2">
                        {course.tags.map((tag, index) => (
                          <span
                            key={index}
                            className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "curriculum" && (
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">
                      Course Curriculum
                    </h3>
                    <div className="space-y-4">
                      {course.syllabus.map((week, index) => (
                        <div
                          key={index}
                          className="border border-gray-200 rounded-lg p-4"
                        >
                          <h4 className="font-medium text-gray-900 mb-2">
                            Week {week.week}: {week.title}
                          </h4>
                          <div className="mb-3">
                            <h5 className="text-sm font-medium text-gray-700 mb-1">
                              Topics:
                            </h5>
                            <ul className="list-disc list-inside text-gray-600 text-sm space-y-1">
                              {week.topics.map((topic, topicIndex) => (
                                <li key={topicIndex}>{topic}</li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <h5 className="text-sm font-medium text-gray-700 mb-1">
                              Materials:
                            </h5>
                            <ul className="text-gray-600 text-sm space-y-1">
                              {week.materials.map((material, materialIndex) => (
                                <li
                                  key={materialIndex}
                                  className="flex items-center"
                                >
                                  <span className="font-medium mr-2">
                                    {material.type}:
                                  </span>
                                  <span>{material.title}</span>
                                  {material.duration && (
                                    <span className="text-gray-500 ml-2">
                                      ({material.duration})
                                    </span>
                                  )}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === "reviews" && (
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">
                      Student Reviews
                    </h3>
                    <div className="text-center py-8">
                      <div className="flex items-center justify-center mb-4">
                        {renderStars(Math.floor(course.rating))}
                      </div>
                      <p className="text-2xl font-bold text-gray-900 mb-1">
                        {course.rating} out of 5
                      </p>
                      <p className="text-gray-600">
                        Based on {course.totalRatings} reviews
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-8">
              {/* Course Info */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                  <span
                    className={`px-3 py-1 text-sm font-medium rounded-full ${getLevelColor(
                      course.level
                    )}`}
                  >
                    {course.level.charAt(0).toUpperCase() +
                      course.level.slice(1)}
                  </span>
                  <span className="text-sm text-gray-500">
                    {course.category}
                  </span>
                </div>

                <div className="flex items-center mb-4">
                  <span className="text-yellow-400 text-lg">★</span>
                  <span className="text-gray-900 font-medium ml-1">
                    {course.rating}
                  </span>
                  <span className="text-gray-500 text-sm ml-1">
                    ({course.totalRatings} reviews)
                  </span>
                </div>

                <div className="text-3xl font-bold text-primary-600 mb-2">
                  ₦{course.price.toLocaleString()}
                </div>

                <div className="text-sm text-gray-600 space-y-1">
                  <div>⏱️ {course.duration}</div>
                  <div>
                    👥 {course.enrolledStudents}/{course.maxStudents} students
                  </div>
                </div>
              </div>

              {/* Enrollment Status */}
              {enrollmentStatus ? (
                <div className="mb-6">
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <h4 className="font-medium text-green-800 mb-2">
                      Enrolled
                    </h4>
                    <div className="text-sm text-green-700 space-y-1">
                      <div>Status: {enrollmentStatus.status}</div>
                      <div>Progress: {enrollmentStatus.progress}%</div>
                      <div>
                        Enrolled:{" "}
                        {new Date(
                          enrollmentStatus.enrollmentDate
                        ).toLocaleDateString()}
                      </div>
                    </div>
                    <Link
                      href={`/learn/${course.id}`}
                      className="mt-3 w-full block text-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                    >
                      Continue Learning
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="mb-6">
                  {user && user.role === "student" ? (
                    <Link
                      href={`/payments/checkout?courseId=${course.id}`}
                      className="w-full block text-center px-6 py-3 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                      {course.enrolledStudents >= course.maxStudents
                        ? "Course Full"
                        : "Enroll Now - ₦" + course.price.toLocaleString()}
                    </Link>
                  ) : (
                    <div className="text-center">
                      <Link
                        href="/login"
                        className="w-full block px-6 py-3 bg-primary-600 text-white rounded-md hover:bg-primary-700 text-center"
                      >
                        Sign In to Enroll
                      </Link>
                    </div>
                  )}
                </div>
              )}

              {/* Course Stats */}
              <div className="border-t pt-6">
                <h4 className="font-medium text-gray-900 mb-3">
                  Course Details
                </h4>
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex justify-between">
                    <span>Instructor:</span>
                    <span>Instructor {course.instructorId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Institution:</span>
                    <span>Institution {course.institutionId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Language:</span>
                    <span>English</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Last Updated:</span>
                    <span>
                      {new Date(course.updatedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
