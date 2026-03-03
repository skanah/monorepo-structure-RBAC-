import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Link from "next/link";

export default function InstructorPricing() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [showPricingModal, setShowPricingModal] = useState(false);
  const [pricingData, setPricingData] = useState({
    pricingModel: "flexible",
    basePrice: 0,
    oneTime: 0,
    monthly: 0,
    quarterly: 0,
    annually: 0,
  });

  useEffect(() => {
    checkAuth();
    fetchInstructorCourses();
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

  const fetchInstructorCourses = async () => {
    try {
      // Mock instructor courses data
      const mockCourses = [
        {
          id: 1,
          title: "Introduction to Computer Science",
          category: "Computer Science",
          level: "beginner",
          enrolledStudents: 25,
          maxStudents: 50,
          status: "active",
          pricingModel: "flexible",
          price: 50000,
          pricingStructure: {
            oneTime: 50000,
            monthly: 8500,
            quarterly: 23000,
            annually: 85000,
          },
          revenue: {
            total: 1250000,
            thisMonth: 170000,
            lastMonth: 195000,
          },
        },
        {
          id: 2,
          title: "Advanced Web Development",
          category: "Web Development",
          level: "advanced",
          enrolledStudents: 28,
          maxStudents: 30,
          status: "active",
          pricingModel: "flexible",
          price: 75000,
          pricingStructure: {
            oneTime: 75000,
            monthly: 12500,
            quarterly: 34500,
            annually: 125000,
          },
          revenue: {
            total: 2100000,
            thisMonth: 250000,
            lastMonth: 375000,
          },
        },
        {
          id: 3,
          title: "Data Structures and Algorithms",
          category: "Computer Science",
          level: "intermediate",
          enrolledStudents: 35,
          maxStudents: 40,
          status: "active",
          pricingModel: "flexible",
          price: 60000,
          pricingStructure: {
            oneTime: 60000,
            monthly: 10000,
            quarterly: 27500,
            annually: 100000,
          },
          revenue: {
            total: 2100000,
            thisMonth: 200000,
            lastMonth: 275000,
          },
        },
      ];

      setCourses(mockCourses);
    } catch (error) {
      console.error("Error fetching courses:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleEditPricing = (course) => {
    setSelectedCourse(course);
    setPricingData({
      pricingModel: course.pricingModel || "flexible",
      basePrice: course.price || 0,
      oneTime: course.pricingStructure?.oneTime || course.price || 0,
      monthly: course.pricingStructure?.monthly || 0,
      quarterly: course.pricingStructure?.quarterly || 0,
      annually: course.pricingStructure?.annually || 0,
    });
    setShowPricingModal(true);
  };

  const handleSavePricing = async () => {
    try {
      // Mock API call to update pricing
      console.log(
        "Updating pricing for course:",
        selectedCourse.id,
        pricingData
      );

      // Update local state
      setCourses(
        courses.map((course) =>
          course.id === selectedCourse.id
            ? {
                ...course,
                pricingModel: pricingData.pricingModel,
                price: pricingData.basePrice,
                pricingStructure: {
                  oneTime: pricingData.oneTime,
                  monthly: pricingData.monthly,
                  quarterly: pricingData.quarterly,
                  annually: pricingData.annually,
                },
              }
            : course
        )
      );

      setShowPricingModal(false);
      alert("Pricing updated successfully!");
    } catch (error) {
      console.error("Error updating pricing:", error);
      alert("Failed to update pricing");
    }
  };

  const calculateSuggestedPricing = (basePrice) => {
    const monthly = Math.round(basePrice * 0.17); // 17% of base price per month
    const quarterly = Math.round(monthly * 2.7); // ~10% discount for quarterly
    const annually = Math.round(monthly * 10); // ~17% discount for annual

    return {
      monthly,
      quarterly,
      annually,
    };
  };

  const handleBasePriceChange = (value) => {
    const basePrice = parseInt(value) || 0;
    const suggested = calculateSuggestedPricing(basePrice);

    setPricingData({
      ...pricingData,
      basePrice,
      oneTime: basePrice,
      monthly: suggested.monthly,
      quarterly: suggested.quarterly,
      annually: suggested.annually,
    });
  };

  const getPricingModelColor = (model) => {
    switch (model) {
      case "free":
        return "bg-green-100 text-green-800";
      case "fixed":
        return "bg-blue-100 text-blue-800";
      case "flexible":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading pricing management...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>Pricing Management - Instructor</title>
        <meta name="description" content="Manage course pricing and revenue" />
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
                Pricing Management
              </h1>
              <p className="text-gray-600 mt-1">
                Set flexible pricing for your courses and maximize revenue
              </p>
            </div>
            <div className="flex space-x-4">
              <Link href="/dashboard/instructor" className="btn-secondary">
                Dashboard
              </Link>
              <Link href="/instructor/courses" className="btn-secondary">
                My Courses
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Revenue Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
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
                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"
                  />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  Total Revenue
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  ₦
                  {courses
                    .reduce(
                      (sum, course) => sum + (course.revenue?.total || 0),
                      0
                    )
                    .toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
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
                    d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                  />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">This Month</p>
                <p className="text-2xl font-bold text-gray-900">
                  ₦
                  {courses
                    .reduce(
                      (sum, course) => sum + (course.revenue?.thisMonth || 0),
                      0
                    )
                    .toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <svg
                  className="w-6 h-6 text-yellow-600"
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
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  Avg. per Course
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  ₦
                  {Math.round(
                    courses.reduce(
                      (sum, course) => sum + (course.revenue?.total || 0),
                      0
                    ) / courses.length
                  ).toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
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
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  Total Students
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {courses.reduce(
                    (sum, course) => sum + course.enrolledStudents,
                    0
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Courses Pricing Table */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">
              Course Pricing
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Manage pricing for your courses
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Course
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Pricing Model
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Base Price
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Enrolled
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Revenue
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {courses.map((course) => (
                  <tr key={course.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-lg bg-primary-100 flex items-center justify-center">
                            <svg
                              className="w-5 h-5 text-primary-600"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                              />
                            </svg>
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {course.title}
                          </div>
                          <div className="text-sm text-gray-500">
                            {course.category} • {course.level}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPricingModelColor(
                          course.pricingModel
                        )}`}
                      >
                        {course.pricingModel}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        ₦{course.price.toLocaleString()}
                      </div>
                      {course.pricingStructure && (
                        <div className="text-xs text-gray-500">
                          Monthly: ₦
                          {course.pricingStructure.monthly.toLocaleString()}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {course.enrolledStudents}/{course.maxStudents}
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                        <div
                          className="bg-primary-600 h-2 rounded-full"
                          style={{
                            width: `${
                              (course.enrolledStudents / course.maxStudents) *
                              100
                            }%`,
                          }}
                        ></div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        ₦{(course.revenue?.total || 0).toLocaleString()}
                      </div>
                      <div className="text-xs text-green-600">
                        +₦{(course.revenue?.thisMonth || 0).toLocaleString()}{" "}
                        this month
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => handleEditPricing(course)}
                        className="text-primary-600 hover:text-primary-900 mr-4"
                      >
                        Edit Pricing
                      </button>
                      <button className="text-gray-600 hover:text-gray-900">
                        View Analytics
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Pricing Modal */}
      {showPricingModal && selectedCourse && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-2/3 lg:w-1/2 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  Edit Pricing - {selectedCourse.title}
                </h3>
                <button
                  onClick={() => setShowPricingModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              <div className="space-y-6">
                {/* Pricing Model Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Pricing Model
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      {
                        value: "free",
                        label: "Free",
                        description: "No payment required",
                      },
                      {
                        value: "fixed",
                        label: "Fixed Price",
                        description: "Single payment amount",
                      },
                      {
                        value: "flexible",
                        label: "Flexible Pricing",
                        description: "Multiple payment options",
                      },
                    ].map((model) => (
                      <div
                        key={model.value}
                        className={`border rounded-lg p-3 cursor-pointer transition-colors ${
                          pricingData.pricingModel === model.value
                            ? "border-primary-500 bg-primary-50"
                            : "border-gray-200 hover:border-gray-300"
                        }`}
                        onClick={() =>
                          setPricingData({
                            ...pricingData,
                            pricingModel: model.value,
                          })
                        }
                      >
                        <div className="font-medium text-gray-900">
                          {model.label}
                        </div>
                        <div className="text-sm text-gray-600 mt-1">
                          {model.description}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Pricing Configuration */}
                {pricingData.pricingModel !== "free" && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Base Price (₦)
                      </label>
                      <input
                        type="number"
                        value={pricingData.basePrice}
                        onChange={(e) => handleBasePriceChange(e.target.value)}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                        placeholder="Enter base price"
                        min="0"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        This will be your one-time payment price
                      </p>
                    </div>

                    {pricingData.pricingModel === "flexible" && (
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Monthly (₦)
                          </label>
                          <input
                            type="number"
                            value={pricingData.monthly}
                            onChange={(e) =>
                              setPricingData({
                                ...pricingData,
                                monthly: parseInt(e.target.value) || 0,
                              })
                            }
                            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                            min="0"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Quarterly (₦)
                          </label>
                          <input
                            type="number"
                            value={pricingData.quarterly}
                            onChange={(e) =>
                              setPricingData({
                                ...pricingData,
                                quarterly: parseInt(e.target.value) || 0,
                              })
                            }
                            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                            min="0"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Annually (₦)
                          </label>
                          <input
                            type="number"
                            value={pricingData.annually}
                            onChange={(e) =>
                              setPricingData({
                                ...pricingData,
                                annually: parseInt(e.target.value) || 0,
                              })
                            }
                            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                            min="0"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Pricing Preview */}
                {pricingData.pricingModel !== "free" && (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900 mb-3">
                      Pricing Preview
                    </h4>
                    <div className="space-y-2">
                      {pricingData.pricingModel === "fixed" && (
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">
                            Course Price:
                          </span>
                          <span className="text-sm font-medium">
                            ₦{pricingData.basePrice.toLocaleString()}
                          </span>
                        </div>
                      )}
                      {pricingData.pricingModel === "flexible" && (
                        <>
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600">
                              One-time Payment:
                            </span>
                            <span className="text-sm font-medium">
                              ₦{pricingData.oneTime.toLocaleString()}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600">
                              Monthly:
                            </span>
                            <span className="text-sm font-medium">
                              ₦{pricingData.monthly.toLocaleString()}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600">
                              Quarterly:
                            </span>
                            <span className="text-sm font-medium">
                              ₦{pricingData.quarterly.toLocaleString()}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600">
                              Annually:
                            </span>
                            <span className="text-sm font-medium">
                              ₦{pricingData.annually.toLocaleString()}
                            </span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {/* Revenue Projection */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="font-medium text-blue-900 mb-2">
                    Revenue Projection
                  </h4>
                  <div className="text-sm text-blue-800">
                    Based on current enrollment trends, this pricing could
                    generate approximately{" "}
                    <span className="font-semibold">
                      ₦
                      {(
                        pricingData.basePrice *
                        selectedCourse.enrolledStudents *
                        1.2
                      ).toLocaleString()}
                    </span>{" "}
                    in additional revenue over the next 6 months.
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => setShowPricingModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSavePricing}
                  className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  Save Pricing
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
