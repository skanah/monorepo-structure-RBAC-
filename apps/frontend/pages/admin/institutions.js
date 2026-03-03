import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Link from "next/link";

export default function AdminInstitutions() {
  const router = useRouter();
  const [institutions, setInstitutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingInstitution, setEditingInstitution] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterState, setFilterState] = useState("all");

  // Form state for adding/editing institutions
  const [formData, setFormData] = useState({
    name: "",
    acronym: "",
    type: "university",
    state: "",
    city: "",
    address: "",
    website: "",
    email: "",
    phone: "",
    description: "",
    accreditation: "NUC",
    established: "",
    logo: "",
    programs: [],
    facilities: [],
    contactPerson: {
      name: "",
      position: "",
      email: "",
      phone: "",
    },
  });

  useEffect(() => {
    checkAuth();
    fetchInstitutions();
  }, []);

  const checkAuth = () => {
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");

    if (!token || !userData) {
      router.push("/login");
      return;
    }

    const parsedUser = JSON.parse(userData);
    if (parsedUser.role !== "admin") {
      router.push("/dashboard/" + parsedUser.role);
      return;
    }

    setUser(parsedUser);
  };

  const fetchInstitutions = async () => {
    try {
      // Mock institutions data
      const mockInstitutions = [
        {
          id: 1,
          name: "University of Lagos",
          acronym: "UNILAG",
          type: "university",
          state: "Lagos",
          city: "Lagos",
          address: "Akoka, Lagos, Nigeria",
          website: "https://unilag.edu.ng",
          email: "info@unilag.edu.ng",
          phone: "+234-1-743-2177",
          description:
            "The University of Lagos is a federal government research university in Lagos State, southwestern Nigeria.",
          accreditation: "NUC",
          established: "1962",
          logo: "/logos/unilag.png",
          programs: ["Computer Science", "Engineering", "Medicine", "Law"],
          facilities: [
            "Library",
            "Sports Complex",
            "Hostels",
            "Medical Center",
          ],
          contactPerson: {
            name: "Prof. Oluwatoyin Ogundipe",
            position: "Vice Chancellor",
            email: "vc@unilag.edu.ng",
            phone: "+234-1-743-2177",
          },
          status: "active",
          createdAt: new Date("2024-01-01"),
        },
        {
          id: 2,
          name: "Obafemi Awolowo University",
          acronym: "OAU",
          type: "university",
          state: "Osun",
          city: "Ile-Ife",
          address: "Ile-Ife, Osun State, Nigeria",
          website: "https://oauife.edu.ng",
          email: "info@oauife.edu.ng",
          phone: "+234-36-230-001",
          description:
            "Obafemi Awolowo University is a federal government-owned and operated Nigerian university.",
          accreditation: "NUC",
          established: "1961",
          logo: "/logos/oau.png",
          programs: ["Computer Science", "Engineering", "Medicine", "Law"],
          facilities: [
            "Library",
            "Sports Complex",
            "Hostels",
            "Medical Center",
          ],
          contactPerson: {
            name: "Prof. Eyitope Ogunbodede",
            position: "Vice Chancellor",
            email: "vc@oauife.edu.ng",
            phone: "+234-36-230-001",
          },
          status: "active",
          createdAt: new Date("2024-01-02"),
        },
        {
          id: 3,
          name: "University of Ibadan",
          acronym: "UI",
          type: "university",
          state: "Oyo",
          city: "Ibadan",
          address: "Ibadan, Oyo State, Nigeria",
          website: "https://ui.edu.ng",
          email: "info@ui.edu.ng",
          phone: "+234-2-810-3080",
          description:
            "The University of Ibadan is the oldest degree-awarding institution in Nigeria.",
          accreditation: "NUC",
          established: "1948",
          logo: "/logos/ui.png",
          programs: ["Computer Science", "Engineering", "Medicine", "Law"],
          facilities: [
            "Library",
            "Sports Complex",
            "Hostels",
            "Medical Center",
          ],
          contactPerson: {
            name: "Prof. Kayode Adebowale",
            position: "Vice Chancellor",
            email: "vc@ui.edu.ng",
            phone: "+234-2-810-3080",
          },
          status: "active",
          createdAt: new Date("2024-01-03"),
        },
      ];

      let filteredInstitutions = mockInstitutions;

      if (filterState !== "all") {
        filteredInstitutions = filteredInstitutions.filter(
          (inst) => inst.state === filterState
        );
      }

      if (searchTerm) {
        filteredInstitutions = filteredInstitutions.filter(
          (inst) =>
            inst.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            inst.acronym.toLowerCase().includes(searchTerm.toLowerCase()) ||
            inst.city.toLowerCase().includes(searchTerm.toLowerCase())
        );
      }

      setInstitutions(filteredInstitutions);
    } catch (error) {
      console.error("Error fetching institutions:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddInstitution = () => {
    setFormData({
      name: "",
      acronym: "",
      type: "university",
      state: "",
      city: "",
      address: "",
      website: "",
      email: "",
      phone: "",
      description: "",
      accreditation: "NUC",
      established: "",
      logo: "",
      programs: [],
      facilities: [],
      contactPerson: {
        name: "",
        position: "",
        email: "",
        phone: "",
      },
    });
    setEditingInstitution(null);
    setShowAddModal(true);
  };

  const handleEditInstitution = (institution) => {
    setFormData({
      ...institution,
      programs: institution.programs || [],
      facilities: institution.facilities || [],
      contactPerson: institution.contactPerson || {
        name: "",
        position: "",
        email: "",
        phone: "",
      },
    });
    setEditingInstitution(institution);
    setShowAddModal(true);
  };

  const handleSaveInstitution = async () => {
    try {
      if (editingInstitution) {
        // Update existing institution
        setInstitutions(
          institutions.map((inst) =>
            inst.id === editingInstitution.id
              ? {
                  ...formData,
                  id: editingInstitution.id,
                  updatedAt: new Date(),
                }
              : inst
          )
        );
      } else {
        // Add new institution
        const newInstitution = {
          ...formData,
          id: institutions.length + 1,
          status: "active",
          createdAt: new Date(),
        };
        setInstitutions([...institutions, newInstitution]);
      }

      setShowAddModal(false);
      alert(
        `Institution ${editingInstitution ? "updated" : "added"} successfully!`
      );
    } catch (error) {
      console.error("Error saving institution:", error);
      alert("Failed to save institution");
    }
  };

  const handleDeleteInstitution = async (institutionId) => {
    if (confirm("Are you sure you want to delete this institution?")) {
      try {
        setInstitutions(
          institutions.filter((inst) => inst.id !== institutionId)
        );
        alert("Institution deleted successfully!");
      } catch (error) {
        console.error("Error deleting institution:", error);
        alert("Failed to delete institution");
      }
    }
  };

  const updateFormData = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const updateContactPerson = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      contactPerson: {
        ...prev.contactPerson,
        [field]: value,
      },
    }));
  };

  const addProgram = () => {
    setFormData((prev) => ({
      ...prev,
      programs: [...prev.programs, ""],
    }));
  };

  const updateProgram = (index, value) => {
    setFormData((prev) => ({
      ...prev,
      programs: prev.programs.map((program, i) =>
        i === index ? value : program
      ),
    }));
  };

  const removeProgram = (index) => {
    setFormData((prev) => ({
      ...prev,
      programs: prev.programs.filter((_, i) => i !== index),
    }));
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "inactive":
        return "bg-gray-100 text-gray-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case "university":
        return "bg-blue-100 text-blue-800";
      case "polytechnic":
        return "bg-green-100 text-green-800";
      case "college":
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
          <p className="mt-4 text-gray-600">Loading institutions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>Institution Management - Pwadriel Admin</title>
        <meta name="description" content="Manage educational institutions" />
      </Head>

      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <Link
                href="/admin/dashboard"
                className="text-primary-600 hover:text-primary-500 text-sm"
              >
                ← Back to Dashboard
              </Link>
              <h1 className="text-3xl font-bold text-gray-900 mt-2">
                Institution Management
              </h1>
              <p className="text-gray-600 mt-1">
                Manage educational institutions in the directory
              </p>
            </div>
            <div className="flex space-x-4">
              <Link href="/admin/dashboard" className="btn-secondary">
                Dashboard
              </Link>
              <Link href="/admin/users" className="btn-secondary">
                Users
              </Link>
              <button onClick={handleAddInstitution} className="btn-primary">
                Add Institution
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters and Search */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div className="flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Filter by State
                </label>
                <select
                  value={filterState}
                  onChange={(e) => setFilterState(e.target.value)}
                  className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="all">All States</option>
                  <option value="Lagos">Lagos</option>
                  <option value="Oyo">Oyo</option>
                  <option value="Osun">Osun</option>
                  <option value="Ogun">Ogun</option>
                  <option value="Ondo">Ondo</option>
                  <option value="Ekiti">Ekiti</option>
                  <option value="Kwara">Kwara</option>
                  <option value="Kogi">Kogi</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Search Institutions
                </label>
                <input
                  type="text"
                  placeholder="Search by name, acronym, or city..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>
            <div className="text-sm text-gray-600">
              Showing {institutions.length} institutions
            </div>
          </div>
        </div>

        {/* Institutions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {institutions.map((institution) => (
            <div
              key={institution.id}
              className="bg-white rounded-lg shadow-md overflow-hidden"
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      {institution.name}
                    </h3>
                    <p className="text-sm text-gray-600 mb-2">
                      {institution.acronym} • {institution.city},{" "}
                      {institution.state}
                    </p>
                    <div className="flex items-center space-x-2 mb-3">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getTypeColor(
                          institution.type
                        )}`}
                      >
                        {institution.type}
                      </span>
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(
                          institution.status
                        )}`}
                      >
                        {institution.status}
                      </span>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleEditInstitution(institution)}
                      className="text-primary-600 hover:text-primary-900 text-sm"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteInstitution(institution.id)}
                      className="text-red-600 hover:text-red-900 text-sm"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                <div className="space-y-2 text-sm text-gray-600">
                  <p>
                    <strong>Programs:</strong>{" "}
                    {institution.programs?.length || 0} available
                  </p>
                  <p>
                    <strong>Established:</strong> {institution.established}
                  </p>
                  <p>
                    <strong>Accreditation:</strong> {institution.accreditation}
                  </p>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Contact:</span>
                    <span className="font-medium text-gray-900">
                      {institution.contactPerson?.name || "Not specified"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm mt-1">
                    <span className="text-gray-600">Website:</span>
                    <a
                      href={institution.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary-600 hover:text-primary-500"
                    >
                      Visit
                    </a>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {institutions.length === 0 && (
          <div className="text-center py-12">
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
                d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
              />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">
              No institutions found
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm
                ? "Try adjusting your search terms."
                : "Get started by adding your first institution."}
            </p>
            <div className="mt-6">
              <button onClick={handleAddInstitution} className="btn-primary">
                Add First Institution
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Add/Edit Institution Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  {editingInstitution
                    ? "Edit Institution"
                    : "Add New Institution"}
                </h3>
                <button
                  onClick={() => setShowAddModal(false)}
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
                {/* Basic Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Institution Name *
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => updateFormData("name", e.target.value)}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Acronym
                    </label>
                    <input
                      type="text"
                      value={formData.acronym}
                      onChange={(e) =>
                        updateFormData("acronym", e.target.value)
                      }
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Type *
                    </label>
                    <select
                      value={formData.type}
                      onChange={(e) => updateFormData("type", e.target.value)}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    >
                      <option value="university">University</option>
                      <option value="polytechnic">Polytechnic</option>
                      <option value="college">College</option>
                      <option value="institute">Institute</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Accreditation
                    </label>
                    <select
                      value={formData.accreditation}
                      onChange={(e) =>
                        updateFormData("accreditation", e.target.value)
                      }
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    >
                      <option value="NUC">NUC</option>
                      <option value="NBTE">NBTE</option>
                      <option value="NCCE">NCCE</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                {/* Location Information */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      State *
                    </label>
                    <select
                      value={formData.state}
                      onChange={(e) => updateFormData("state", e.target.value)}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    >
                      <option value="">Select State</option>
                      <option value="Lagos">Lagos</option>
                      <option value="Oyo">Oyo</option>
                      <option value="Osun">Osun</option>
                      <option value="Ogun">Ogun</option>
                      <option value="Ondo">Ondo</option>
                      <option value="Ekiti">Ekiti</option>
                      <option value="Kwara">Kwara</option>
                      <option value="Kogi">Kogi</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      City *
                    </label>
                    <input
                      type="text"
                      value={formData.city}
                      onChange={(e) => updateFormData("city", e.target.value)}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Established Year
                    </label>
                    <input
                      type="text"
                      value={formData.established}
                      onChange={(e) =>
                        updateFormData("established", e.target.value)
                      }
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="e.g., 1962"
                    />
                  </div>
                </div>

                {/* Contact Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Website
                    </label>
                    <input
                      type="url"
                      value={formData.website}
                      onChange={(e) =>
                        updateFormData("website", e.target.value)
                      }
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="https://example.edu.ng"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => updateFormData("email", e.target.value)}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Phone
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => updateFormData("phone", e.target.value)}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Address
                    </label>
                    <input
                      type="text"
                      value={formData.address}
                      onChange={(e) =>
                        updateFormData("address", e.target.value)
                      }
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={formData.description}
                    onChange={(e) =>
                      updateFormData("description", e.target.value)
                    }
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="Brief description of the institution..."
                  />
                </div>

                {/* Programs */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Programs Offered
                  </label>
                  {formData.programs.map((program, index) => (
                    <div
                      key={index}
                      className="flex items-center space-x-2 mb-2"
                    >
                      <input
                        type="text"
                        value={program}
                        onChange={(e) => updateProgram(index, e.target.value)}
                        className="flex-1 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                        placeholder="Program name"
                      />
                      <button
                        onClick={() => removeProgram(index)}
                        className="text-red-600 hover:text-red-800 p-2"
                      >
                        <svg
                          className="w-5 h-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </button>
                    </div>
                  ))}
                  <button
                    onClick={addProgram}
                    className="text-primary-600 hover:text-primary-800 text-sm font-medium"
                  >
                    + Add Program
                  </button>
                </div>

                {/* Contact Person */}
                <div className="border-t pt-4">
                  <h4 className="text-md font-medium text-gray-900 mb-3">
                    Contact Person
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Name
                      </label>
                      <input
                        type="text"
                        value={formData.contactPerson.name}
                        onChange={(e) =>
                          updateContactPerson("name", e.target.value)
                        }
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Position
                      </label>
                      <input
                        type="text"
                        value={formData.contactPerson.position}
                        onChange={(e) =>
                          updateContactPerson("position", e.target.value)
                        }
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                        placeholder="e.g., Vice Chancellor"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Email
                      </label>
                      <input
                        type="email"
                        value={formData.contactPerson.email}
                        onChange={(e) =>
                          updateContactPerson("email", e.target.value)
                        }
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Phone
                      </label>
                      <input
                        type="tel"
                        value={formData.contactPerson.phone}
                        onChange={(e) =>
                          updateContactPerson("phone", e.target.value)
                        }
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveInstitution}
                  className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  {editingInstitution
                    ? "Update Institution"
                    : "Add Institution"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
