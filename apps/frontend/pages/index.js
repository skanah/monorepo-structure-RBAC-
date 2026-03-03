import { useState, useEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import { API_BASE_URL } from '../config/api';

export default function Home() {
  const [institutions, setInstitutions] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    checkAuth();
    fetchFeaturedInstitutions();
  }, []);

  const checkAuth = () => {
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");

    if (token && userData) {
      setUser(JSON.parse(userData));
    }
  };

  const fetchFeaturedInstitutions = async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/institutions?limit=6`
      );
      const data = await response.json();

      if (data.success) {
        setInstitutions(data.data.institutions);
      }
    } catch (error) {
      console.error("Error fetching institutions:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      window.location.href = `/institutions?search=${encodeURIComponent(
        searchTerm.trim()
      )}`;
    } else {
      window.location.href = "/institutions";
    }
  };

  const handleApplyClick = (e) => {
    if (!user) {
      e.preventDefault();
      window.location.href = "/login?redirect=/apply";
    }
  };

  const handleEnrollClick = (e) => {
    if (!user) {
      e.preventDefault();
      window.location.href = "/login?redirect=/courses";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>Institution Directory - Pwadriel</title>
        <meta
          name="description"
          content="Search and compare Nigerian tertiary institutions. Apply for admission and enroll in courses."
        />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      {/* Navigation */}
      <nav className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">Pwadriel</h1>
            </div>
            <div className="flex space-x-6">
              <Link href="/" className="text-gray-700 hover:text-primary-600">
                Home
              </Link>
              <Link
                href="/institutions"
                className="text-gray-700 hover:text-primary-600"
              >
                Institutions
              </Link>
              <Link
                href="/courses"
                className="text-gray-700 hover:text-primary-600"
              >
                Courses
              </Link>
              {user ? (
                <Link href={`/dashboard/${user.role}`} className="btn-primary">
                  Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="text-gray-700 hover:text-primary-600"
                  >
                    Sign In
                  </Link>
                  <Link href="/register" className="btn-primary">
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section with Search */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Find Your Perfect Institution
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Search and compare Nigerian tertiary institutions. Apply for
            admission and enroll in courses from anywhere.
          </p>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="max-w-2xl mx-auto mb-8">
            <div className="flex gap-4">
              <div className="flex-1">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search institutions by name, location, or program..."
                  className="w-full px-6 py-4 text-lg border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
              <button
                type="submit"
                className="px-8 py-4 bg-primary-600 text-white text-lg font-medium rounded-lg hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors"
              >
                Search
              </button>
            </div>
          </form>

          {/* Quick Actions */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link
              href="/institutions"
              className="px-6 py-3 bg-white text-primary-600 border border-primary-600 rounded-lg hover:bg-primary-50 transition-colors"
            >
              Browse All Institutions
            </Link>
            <Link
              href={user ? "/apply" : "/login?redirect=/apply"}
              onClick={handleApplyClick}
              className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              {user ? "Apply for Admission" : "Sign In to Apply"}
            </Link>
            <Link
              href={user ? "/courses" : "/login?redirect=/courses"}
              onClick={handleEnrollClick}
              className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              {user ? "Browse Courses" : "Sign In to Enroll"}
            </Link>
          </div>
        </div>

        {/* Featured Institutions */}
        <div className="mb-12">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-3xl font-bold text-gray-900">
              Featured Institutions
            </h2>
            <Link
              href="/institutions"
              className="text-primary-600 hover:text-primary-500 font-medium"
            >
              View All →
            </Link>
          </div>

          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {institutions.map((institution) => (
                <div
                  key={institution.id}
                  className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"
                >
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">
                          {institution.name}
                        </h3>
                        <p className="text-sm text-gray-600 mb-2">
                          {institution.type.charAt(0).toUpperCase() +
                            institution.type.slice(1)}{" "}
                          • {institution.state}
                        </p>
                        <p className="text-sm text-green-600 font-medium">
                          {institution.accreditation}
                        </p>
                      </div>
                    </div>

                    <p className="text-gray-700 text-sm mb-4 line-clamp-3">
                      {institution.description}
                    </p>

                    <div className="mb-4">
                      <h4 className="text-sm font-medium text-gray-900 mb-2">
                        Programs Offered:
                      </h4>
                      <div className="flex flex-wrap gap-1">
                        {institution.programs
                          .slice(0, 3)
                          .map((program, index) => (
                            <span
                              key={index}
                              className="inline-block bg-primary-100 text-primary-800 text-xs px-2 py-1 rounded-full"
                            >
                              {program}
                            </span>
                          ))}
                        {institution.programs.length > 3 && (
                          <span className="text-xs text-gray-500">
                            +{institution.programs.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="text-sm text-gray-600">
                        <span className="font-medium">Established:</span>{" "}
                        {institution.established}
                      </div>
                      <Link
                        href={`/institutions/${institution.id}`}
                        className="text-primary-600 hover:text-primary-500 font-medium text-sm"
                      >
                        View Details →
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Call to Action Section */}
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Ready to Start Your Educational Journey?
          </h2>
          <p className="text-lg text-gray-600 mb-6 max-w-2xl mx-auto">
            Join thousands of students who have found their perfect institution
            through our platform. Apply for admission, enroll in courses, and
            access quality education from anywhere.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href={user ? "/apply" : "/login?redirect=/apply"}
              onClick={handleApplyClick}
              className="px-8 py-3 bg-primary-600 text-white text-lg font-medium rounded-lg hover:bg-primary-700 transition-colors"
            >
              Apply for Admission
            </Link>
            <Link
              href={user ? "/courses" : "/login?redirect=/courses"}
              onClick={handleEnrollClick}
              className="px-8 py-3 bg-green-600 text-white text-lg font-medium rounded-lg hover:bg-green-700 transition-colors"
            >
              Browse Courses
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
