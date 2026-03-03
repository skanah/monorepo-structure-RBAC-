import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Link from "next/link";

export default function PaymentCheckout() {
  const router = useRouter();
  const { courseId } = router.query;
  const [user, setUser] = useState(null);
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [selectedGateway, setSelectedGateway] = useState("flutterwave");

  useEffect(() => {
    checkAuth();
    if (courseId) {
      fetchCourseDetails();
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

  const fetchCourseDetails = async () => {
    try {
      // Mock course data - in production, fetch from API
      const mockCourses = [
        {
          id: 1,
          title: "Introduction to Computer Science",
          description:
            "A comprehensive introduction to computer science fundamentals",
          instructor: "Dr. Adebayo Adesina",
          duration: "12 weeks",
          level: "Beginner",
          price: 50000,
          thumbnail: "/course-thumbnails/cs101.jpg",
        },
        {
          id: 2,
          title: "Advanced Web Development",
          description:
            "Master modern web development with React, Node.js, and cloud technologies",
          instructor: "Prof. Chioma Nwosu",
          duration: "16 weeks",
          level: "Advanced",
          price: 75000,
          thumbnail: "/course-thumbnails/webdev.jpg",
        },
        {
          id: 3,
          title: "Data Structures and Algorithms",
          description:
            "Learn essential data structures and algorithms for efficient problem-solving",
          instructor: "Dr. Emeka Okafor",
          duration: "14 weeks",
          level: "Intermediate",
          price: 60000,
          thumbnail: "/course-thumbnails/dsa.jpg",
        },
      ];

      const courseData = mockCourses.find((c) => c.id === parseInt(courseId));
      if (courseData) {
        setCourse(courseData);
      } else {
        alert("Course not found");
        router.push("/courses");
      }
    } catch (error) {
      console.error("Error fetching course:", error);
      alert("Failed to load course details");
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    if (!course || !user) return;

    setProcessing(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        "http://localhost:3001/payments/initialize",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            courseId: course.id,
            paymentGateway: selectedGateway,
          }),
        }
      );

      const data = await response.json();

      if (data.success) {
        // Redirect to payment gateway
        window.location.href = data.data.paymentUrl;
      } else {
        alert(data.error || "Payment initialization failed");
      }
    } catch (error) {
      console.error("Payment error:", error);
      alert("Payment processing failed. Please try again.");
    } finally {
      setProcessing(false);
    }
  };

  const getGatewayIcon = (gateway) => {
    switch (gateway) {
      case "flutterwave":
        return (
          <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
            <span className="text-white font-bold text-xs">FW</span>
          </div>
        );
      case "paystack":
        return (
          <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center">
            <span className="text-white font-bold text-xs">PS</span>
          </div>
        );
      default:
        return null;
    }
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
          <div className="text-gray-500 text-lg">Course not found</div>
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
        <title>Checkout - {course.title}</title>
        <meta
          name="description"
          content="Complete your course enrollment payment"
        />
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
                Checkout
              </h1>
              <p className="text-gray-600 mt-1">
                Complete your course enrollment
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Course Details */}
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Course Details
              </h2>

              <div className="flex items-start space-x-4">
                <div className="w-20 h-20 bg-gray-200 rounded-lg flex items-center justify-center">
                  <svg
                    className="w-8 h-8 text-gray-400"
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
                <div className="flex-1">
                  <h3 className="text-lg font-medium text-gray-900">
                    {course.title}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {course.description}
                  </p>
                  <div className="flex items-center space-x-4 mt-3 text-sm text-gray-500">
                    <span>Instructor: {course.instructor}</span>
                    <span>Duration: {course.duration}</span>
                    <span>Level: {course.level}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Student Information */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Student Information
              </h2>

              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Name:</span>
                  <span className="font-medium">
                    {user?.firstName} {user?.lastName}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Email:</span>
                  <span className="font-medium">{user?.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Student ID:</span>
                  <span className="font-medium">
                    STD-{user?.id?.toString().padStart(4, "0")}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Payment Section */}
          <div className="space-y-6">
            {/* Order Summary */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Order Summary
              </h2>

              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Course Fee</span>
                  <span className="font-medium">
                    ₦{course.price.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Processing Fee</span>
                  <span className="font-medium">₦500</span>
                </div>
                <div className="border-t pt-3">
                  <div className="flex justify-between text-lg font-semibold">
                    <span>Total Amount</span>
                    <span>₦{(course.price + 500).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Method Selection */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Payment Method
              </h2>

              <div className="space-y-3">
                <div
                  className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                    selectedGateway === "flutterwave"
                      ? "border-primary-500 bg-primary-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                  onClick={() => setSelectedGateway("flutterwave")}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      {getGatewayIcon("flutterwave")}
                      <div>
                        <div className="font-medium text-gray-900">
                          Flutterwave
                        </div>
                        <div className="text-sm text-gray-600">
                          Pay with card, bank transfer, or mobile money
                        </div>
                      </div>
                    </div>
                    <input
                      type="radio"
                      checked={selectedGateway === "flutterwave"}
                      onChange={() => setSelectedGateway("flutterwave")}
                      className="text-primary-600 focus:ring-primary-500"
                    />
                  </div>
                </div>

                <div
                  className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                    selectedGateway === "paystack"
                      ? "border-primary-500 bg-primary-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                  onClick={() => setSelectedGateway("paystack")}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      {getGatewayIcon("paystack")}
                      <div>
                        <div className="font-medium text-gray-900">
                          Paystack
                        </div>
                        <div className="text-sm text-gray-600">
                          Secure payment processing for Nigerian businesses
                        </div>
                      </div>
                    </div>
                    <input
                      type="radio"
                      checked={selectedGateway === "paystack"}
                      onChange={() => setSelectedGateway("paystack")}
                      className="text-primary-600 focus:ring-primary-500"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Button */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <button
                onClick={handlePayment}
                disabled={processing}
                className="w-full bg-primary-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {processing ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Processing Payment...
                  </div>
                ) : (
                  `Pay ₦${(course.price + 500).toLocaleString()}`
                )}
              </button>

              <div className="mt-4 text-center">
                <p className="text-sm text-gray-600">
                  By completing this payment, you agree to our{" "}
                  <a
                    href="#"
                    className="text-primary-600 hover:text-primary-500"
                  >
                    Terms of Service
                  </a>{" "}
                  and{" "}
                  <a
                    href="#"
                    className="text-primary-600 hover:text-primary-500"
                  >
                    Refund Policy
                  </a>
                </p>
              </div>
            </div>

            {/* Security Notice */}
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center">
                <svg
                  className="w-5 h-5 text-green-600 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                  />
                </svg>
                <div>
                  <h4 className="text-sm font-medium text-green-800">
                    Secure Payment
                  </h4>
                  <p className="text-sm text-green-700 mt-1">
                    Your payment information is encrypted and secure. We use
                    industry-standard security measures.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
