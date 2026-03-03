import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Link from "next/link";

export default function InstitutionDetail() {
  const router = useRouter();
  const { id } = router.query;
  const [institution, setInstitution] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (id) {
      fetchInstitution();
    }
  }, [id]);

  const fetchInstitution = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:3001/institutions/${id}`);
      const data = await response.json();

      if (data.success) {
        setInstitution(data.data);
      } else {
        setError(data.error || "Institution not found");
      }
    } catch (err) {
      setError("Failed to load institution details");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading institution details...</p>
        </div>
      </div>
    );
  }

  if (error || !institution) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Institution Not Found
          </h1>
          <p className="text-gray-600 mb-6">{error}</p>
          <Link href="/institutions" className="btn-primary">
            Back to Institutions
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>{institution.name} - Pwadriel</title>
        <meta name="description" content={institution.description} />
      </Head>

      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <Link
                href="/institutions"
                className="text-primary-600 hover:text-primary-500 text-sm"
              >
                ← Back to Institutions
              </Link>
              <h1 className="text-3xl font-bold text-gray-900 mt-2">
                {institution.name}
              </h1>
              <p className="text-gray-600 mt-1">{institution.address}</p>
            </div>
            <div className="flex space-x-4">
              <Link href="/login" className="btn-secondary">
                Sign In
              </Link>
              <Link href="/register" className="btn-primary">
                Apply Now
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Overview */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                About {institution.name}
              </h2>
              <p className="text-gray-700 leading-relaxed mb-6">
                {institution.description}
              </p>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary-600">
                    {institution.studentPopulation?.toLocaleString() || "N/A"}
                  </div>
                  <div className="text-sm text-gray-600">Students</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary-600">
                    {institution.facultyCount || "N/A"}
                  </div>
                  <div className="text-sm text-gray-600">Faculty</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary-600">
                    {institution.campusSize || "N/A"}
                  </div>
                  <div className="text-sm text-gray-600">Campus Size</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary-600">
                    {new Date().getFullYear() - institution.established}
                  </div>
                  <div className="text-sm text-gray-600">Years Old</div>
                </div>
              </div>
            </div>

            {/* Programs */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                Academic Programs
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {institution.programs.map((program, index) => (
                  <div
                    key={index}
                    className="bg-primary-50 text-primary-800 px-3 py-2 rounded-md text-sm font-medium"
                  >
                    {program}
                  </div>
                ))}
              </div>
            </div>

            {/* Facilities */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                Campus Facilities
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {institution.facilities?.map((facility, index) => (
                  <div key={index} className="flex items-center">
                    <svg
                      className="h-5 w-5 text-green-500 mr-3"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    <span className="text-gray-700">{facility}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Facts */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">
                Quick Facts
              </h3>
              <dl className="space-y-3">
                <div>
                  <dt className="text-sm font-medium text-gray-500">
                    Institution Type
                  </dt>
                  <dd className="text-sm text-gray-900 capitalize">
                    {institution.type}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">State</dt>
                  <dd className="text-sm text-gray-900">{institution.state}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">
                    Accreditation
                  </dt>
                  <dd className="text-sm text-green-600 font-medium">
                    {institution.accreditation}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">
                    Established
                  </dt>
                  <dd className="text-sm text-gray-900">
                    {institution.established}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Ranking</dt>
                  <dd className="text-sm text-gray-900">
                    {institution.ranking}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">
                    Acceptance Rate
                  </dt>
                  <dd className="text-sm text-gray-900">
                    {institution.acceptanceRate}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">
                    Tuition Range
                  </dt>
                  <dd className="text-sm text-gray-900">
                    {institution.tuitionRange}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Contact Information */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">
                Contact Information
              </h3>
              <div className="space-y-3">
                <div>
                  <dt className="text-sm font-medium text-gray-500">Website</dt>
                  <dd className="text-sm">
                    <a
                      href={institution.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary-600 hover:text-primary-500"
                    >
                      {institution.website}
                    </a>
                  </dd>
                </div>
                {institution.contact && (
                  <>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">
                        Phone
                      </dt>
                      <dd className="text-sm text-gray-900">
                        {institution.contact.phone}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">
                        Email
                      </dt>
                      <dd className="text-sm">
                        <a
                          href={`mailto:${institution.contact.email}`}
                          className="text-primary-600 hover:text-primary-500"
                        >
                          {institution.contact.email}
                        </a>
                      </dd>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Social Media */}
            {institution.socialMedia && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">
                  Follow Us
                </h3>
                <div className="flex space-x-4">
                  {institution.socialMedia.facebook && (
                    <a
                      href={institution.socialMedia.facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-400 hover:text-blue-600"
                    >
                      <svg
                        className="h-6 w-6"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                      </svg>
                    </a>
                  )}
                  {institution.socialMedia.twitter && (
                    <a
                      href={institution.socialMedia.twitter}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-400 hover:text-blue-400"
                    >
                      <svg
                        className="h-6 w-6"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
                      </svg>
                    </a>
                  )}
                  {institution.socialMedia.instagram && (
                    <a
                      href={institution.socialMedia.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-400 hover:text-pink-600"
                    >
                      <svg
                        className="h-6 w-6"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M12.017 0C8.396 0 7.996.014 6.79.067 5.584.12 4.652.287 3.89.554c-.806.28-1.49.653-2.174 1.337C.99 2.61.617 3.294.337 4.1c-.267.762-.434 1.694-.487 2.9C-.014 8.206 0 8.606 0 12.017s-.014 3.81.067 4.99c.053 1.206.22 2.138.487 2.9.28.806.653 1.49 1.337 2.174.684.684 1.368 1.057 2.174 1.337.762.267 1.694.434 2.9.487 1.206.053 1.606.067 4.99.067s3.81-.014 4.99-.067c1.206-.053 2.138-.22 2.9-.487.806-.28 1.49-.653 2.174-1.337.684-.684 1.057-1.368 1.337-2.174.267-.762.434-1.694.487-2.9.053-1.206.067-1.606.067-4.99s.014-3.81-.067-4.99c-.053-1.206-.22-2.138-.487-2.9-.28-.806-.653-1.49-1.337-2.174C21.39.99 20.706.617 19.9.337c-.762-.267-1.694-.434-2.9-.487C16.794-.014 16.394 0 13.017 0c-3.62 0-4.02.014-5.226.067zM12.017 2.25c3.527 0 3.927.014 5.31.067 1.372.053 2.115.29 2.61.49.546.22.947.512 1.366.93.454.454.71.855.93 1.366.2.495.437 1.238.49 2.61.053 1.383.067 1.783.067 5.31s-.014 3.927-.067 5.31c-.053 1.372-.29 2.115-.49 2.61-.22.546-.512.947-.93 1.366-.454.454-.855.71-1.366.93-.495.2-1.238.437-2.61.49-1.383.053-1.783.067-5.31.067s-3.927-.014-5.31-.067c-1.372-.053-2.115-.29-2.61-.49-.546-.22-.947-.512-1.366-.93-.454-.454-.71-.855-.93-1.366-.2-.495-.437-1.238-.49-2.61-.053-1.383-.067-1.783-.067-5.31s.014-3.927.067-5.31c.053-1.372.29-2.115.49-2.61.22-.546.512-.947.93-1.366.454-.454.855-.71 1.366-.93.495-.2 1.238-.437 2.61-.49 1.383-.053 1.783-.067 5.31-.067zM12.017 6.25a5.767 5.767 0 100 11.534 5.767 5.767 0 000-11.534zM12.017 15c-2.406 0-4.35-1.944-4.35-4.35s1.944-4.35 4.35-4.35 4.35 1.944 4.35 4.35-1.944 4.35-4.35 4.35zm6.75-9.75a1.35 1.35 0 11-2.7 0 1.35 1.35 0 012.7 0z" />
                      </svg>
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* Apply Now CTA */}
            <div className="bg-primary-600 rounded-lg shadow-md p-6 text-white">
              <h3 className="text-lg font-bold mb-2">Ready to Apply?</h3>
              <p className="text-primary-100 mb-4">
                Start your application process today
              </p>
              <Link
                href={`/apply?institutionId=${
                  institution.id
                }&program=${encodeURIComponent(institution.programs[0] || "")}`}
                className="bg-white text-primary-600 px-4 py-2 rounded-md font-medium hover:bg-gray-50 transition-colors"
              >
                Apply Now
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
