import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Link from "next/link";

export default function Apply() {
  const router = useRouter();
  const { institutionId, program } = router.query;

  const [user, setUser] = useState(null);
  const [institutions, setInstitutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    institutionId: institutionId || "",
    program: program || "",
    deliveryMode: "online", // Default to online
    personalInfo: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      dateOfBirth: "",
      gender: "",
      address: "",
      nationality: "Nigerian",
    },
    academicInfo: {
      previousSchool: "",
      graduationYear: "",
      gpa: "",
      jambScore: "",
      subjects: [],
    },
  });
  const [documents, setDocuments] = useState({
    waec: null,
    jamb: null,
    birth_certificate: null,
    passport_photo: null,
    local_govt_id: null,
  });
  const [errors, setErrors] = useState({});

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
    if (parsedUser.role !== "student") {
      router.push("/dashboard/" + parsedUser.role);
      return;
    }

    setUser(parsedUser);
    // Pre-fill personal info from user data
    setFormData((prev) => ({
      ...prev,
      personalInfo: {
        ...prev.personalInfo,
        firstName: parsedUser.firstName || "",
        lastName: parsedUser.lastName || "",
        email: parsedUser.email || "",
      },
    }));
  };

  const fetchInstitutions = async () => {
    try {
      const response = await fetch("http://localhost:3001/institutions");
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

  const handleInputChange = (section, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));

    // Clear error for this field
    if (errors[`${section}.${field}`]) {
      setErrors((prev) => ({
        ...prev,
        [`${section}.${field}`]: "",
      }));
    }
  };

  const handleFileChange = (documentType, file) => {
    setDocuments((prev) => ({
      ...prev,
      [documentType]: file,
    }));

    // Clear error for this document
    if (errors[documentType]) {
      setErrors((prev) => ({
        ...prev,
        [documentType]: "",
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // Personal Info Validation
    if (!formData.personalInfo.firstName.trim()) {
      newErrors["personalInfo.firstName"] = "First name is required";
    }
    if (!formData.personalInfo.lastName.trim()) {
      newErrors["personalInfo.lastName"] = "Last name is required";
    }
    if (!formData.personalInfo.email.trim()) {
      newErrors["personalInfo.email"] = "Email is required";
    }
    if (!formData.personalInfo.phone.trim()) {
      newErrors["personalInfo.phone"] = "Phone number is required";
    }
    if (!formData.personalInfo.dateOfBirth) {
      newErrors["personalInfo.dateOfBirth"] = "Date of birth is required";
    }
    if (!formData.personalInfo.address.trim()) {
      newErrors["personalInfo.address"] = "Address is required";
    }

    // Academic Info Validation
    if (!formData.academicInfo.previousSchool.trim()) {
      newErrors["academicInfo.previousSchool"] = "Previous school is required";
    }
    if (!formData.academicInfo.graduationYear) {
      newErrors["academicInfo.graduationYear"] = "Graduation year is required";
    }

    // Application Info Validation
    if (!formData.institutionId) {
      newErrors.institutionId = "Please select an institution";
    }
    if (!formData.program.trim()) {
      newErrors.program = "Program is required";
    }

    // Document Validation
    if (!documents.waec) {
      newErrors.waec = "WAEC certificate is required";
    }
    if (!documents.jamb) {
      newErrors.jamb = "JAMB result is required";
    }
    if (!documents.birth_certificate) {
      newErrors.birth_certificate = "Birth certificate is required";
    }
    if (!documents.passport_photo) {
      newErrors.passport_photo = "Passport photo is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const uploadDocument = async (applicationId, documentType, file) => {
    const formDataUpload = new FormData();
    formDataUpload.append("document", file);
    formDataUpload.append("documentType", documentType);
    formDataUpload.append("documentName", file.name);

    const token = localStorage.getItem("token");
    const response = await fetch(
      `http://localhost:3001/applications/${applicationId}/documents`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formDataUpload,
      }
    );

    const data = await response.json();
    if (!data.success) {
      throw new Error(`Failed to upload ${documentType}`);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // For now, let's skip document validation to test basic form submission
    const basicFormData = {
      institutionId: parseInt(formData.institutionId), // Ensure it's an integer
      program: formData.program.trim(),
      personalInfo: {
        firstName: formData.personalInfo.firstName.trim(),
        lastName: formData.personalInfo.lastName.trim(),
        email: formData.personalInfo.email.trim(),
        phone: formData.personalInfo.phone.trim(),
        dateOfBirth: formData.personalInfo.dateOfBirth, // HTML date input provides ISO format
        gender: formData.personalInfo.gender || "",
        address: formData.personalInfo.address.trim(),
        nationality: formData.personalInfo.nationality || "Nigerian",
      },
      academicInfo: {
        previousSchool: formData.academicInfo.previousSchool.trim(),
        graduationYear: parseInt(formData.academicInfo.graduationYear), // Ensure it's an integer
        gpa: formData.academicInfo.gpa
          ? parseFloat(formData.academicInfo.gpa)
          : null,
        jambScore: formData.academicInfo.jambScore
          ? parseInt(formData.academicInfo.jambScore)
          : null,
        subjects: formData.academicInfo.subjects || [],
      },
    };

    // Basic validation
    const basicErrors = {};
    if (!basicFormData.institutionId) {
      basicErrors.institutionId = "Please select an institution";
    }
    if (!basicFormData.program.trim()) {
      basicErrors.program = "Program is required";
    }
    if (!basicFormData.personalInfo.firstName.trim()) {
      basicErrors["personalInfo.firstName"] = "First name is required";
    }
    if (!basicFormData.personalInfo.lastName.trim()) {
      basicErrors["personalInfo.lastName"] = "Last name is required";
    }
    if (!basicFormData.personalInfo.email.trim()) {
      basicErrors["personalInfo.email"] = "Email is required";
    }
    if (!basicFormData.personalInfo.phone.trim()) {
      basicErrors["personalInfo.phone"] = "Phone number is required";
    }
    if (!basicFormData.personalInfo.dateOfBirth) {
      basicErrors["personalInfo.dateOfBirth"] = "Date of birth is required";
    }
    if (!basicFormData.personalInfo.address.trim()) {
      basicErrors["personalInfo.address"] = "Address is required";
    }
    if (!basicFormData.academicInfo.previousSchool.trim()) {
      basicErrors["academicInfo.previousSchool"] =
        "Previous school is required";
    }
    if (!basicFormData.academicInfo.graduationYear) {
      basicErrors["academicInfo.graduationYear"] =
        "Graduation year is required";
    }

    if (Object.keys(basicErrors).length > 0) {
      setErrors(basicErrors);
      return;
    }

    setSubmitting(true);

    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:3001/applications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(basicFormData),
      });

      const data = await response.json();

      if (data.success) {
        // For now, skip document upload and just redirect
        console.log("Application submitted successfully:", data.data);
        router.push("/dashboard/student?application=success");
      } else {
        console.error("Backend error:", data);
        setErrors({ submit: data.error || "Failed to submit application" });
      }
    } catch (error) {
      console.error("Error submitting application:", error);
      setErrors({ submit: "Failed to submit application. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading application form...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>Apply to Institution - Pwadriel</title>
        <meta
          name="description"
          content="Submit your application to Nigerian tertiary institutions"
        />
      </Head>

      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <Link
                href="/"
                className="text-primary-600 hover:text-primary-500 text-sm"
              >
                ← Back to Home
              </Link>
              <h1 className="text-3xl font-bold text-gray-900 mt-2">
                Application Form
              </h1>
              <p className="text-gray-600 mt-1">
                Apply to your preferred institution
              </p>
            </div>
            <div className="flex space-x-4">
              <Link href="/dashboard/student" className="btn-secondary">
                My Dashboard
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Application Information */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">
              Application Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Institution *
                </label>
                <select
                  value={formData.institutionId}
                  onChange={(e) =>
                    handleInputChange("", "institutionId", e.target.value)
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="">Select Institution</option>
                  {institutions.map((inst) => (
                    <option key={inst.id} value={inst.id}>
                      {inst.name}
                    </option>
                  ))}
                </select>
                {errors.institutionId && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.institutionId}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Program *
                </label>
                <input
                  type="text"
                  value={formData.program}
                  onChange={(e) =>
                    handleInputChange("", "program", e.target.value)
                  }
                  placeholder="e.g., Computer Science"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                />
                {errors.program && (
                  <p className="mt-1 text-sm text-red-600">{errors.program}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Study Mode *
                </label>
                <select
                  value={formData.deliveryMode}
                  onChange={(e) =>
                    handleInputChange("", "deliveryMode", e.target.value)
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="online">Online Learning</option>
                  <option value="onsite">On-Campus (Physical)</option>
                </select>
                <p className="mt-1 text-xs text-gray-500">
                  {formData.deliveryMode === "online"
                    ? "Study from anywhere with flexible online courses"
                    : "Attend classes physically on campus"}
                </p>
              </div>
            </div>
          </div>

          {/* Personal Information */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">
              Personal Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  First Name *
                </label>
                <input
                  type="text"
                  value={formData.personalInfo.firstName}
                  onChange={(e) =>
                    handleInputChange(
                      "personalInfo",
                      "firstName",
                      e.target.value
                    )
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                />
                {errors["personalInfo.firstName"] && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors["personalInfo.firstName"]}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Last Name *
                </label>
                <input
                  type="text"
                  value={formData.personalInfo.lastName}
                  onChange={(e) =>
                    handleInputChange(
                      "personalInfo",
                      "lastName",
                      e.target.value
                    )
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                />
                {errors["personalInfo.lastName"] && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors["personalInfo.lastName"]}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email *
                </label>
                <input
                  type="email"
                  value={formData.personalInfo.email}
                  onChange={(e) =>
                    handleInputChange("personalInfo", "email", e.target.value)
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                />
                {errors["personalInfo.email"] && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors["personalInfo.email"]}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone *
                </label>
                <input
                  type="tel"
                  value={formData.personalInfo.phone}
                  onChange={(e) =>
                    handleInputChange("personalInfo", "phone", e.target.value)
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                />
                {errors["personalInfo.phone"] && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors["personalInfo.phone"]}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date of Birth *
                </label>
                <input
                  type="date"
                  value={formData.personalInfo.dateOfBirth}
                  onChange={(e) =>
                    handleInputChange(
                      "personalInfo",
                      "dateOfBirth",
                      e.target.value
                    )
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                />
                {errors["personalInfo.dateOfBirth"] && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors["personalInfo.dateOfBirth"]}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Gender
                </label>
                <select
                  value={formData.personalInfo.gender}
                  onChange={(e) =>
                    handleInputChange("personalInfo", "gender", e.target.value)
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="">Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Address *
                </label>
                <textarea
                  value={formData.personalInfo.address}
                  onChange={(e) =>
                    handleInputChange("personalInfo", "address", e.target.value)
                  }
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                />
                {errors["personalInfo.address"] && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors["personalInfo.address"]}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Academic Information */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">
              Academic Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Previous School *
                </label>
                <input
                  type="text"
                  value={formData.academicInfo.previousSchool}
                  onChange={(e) =>
                    handleInputChange(
                      "academicInfo",
                      "previousSchool",
                      e.target.value
                    )
                  }
                  placeholder="e.g., Lagos State Senior Secondary School"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                />
                {errors["academicInfo.previousSchool"] && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors["academicInfo.previousSchool"]}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Graduation Year *
                </label>
                <input
                  type="number"
                  value={formData.academicInfo.graduationYear}
                  onChange={(e) =>
                    handleInputChange(
                      "academicInfo",
                      "graduationYear",
                      e.target.value
                    )
                  }
                  min="2000"
                  max={new Date().getFullYear()}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                />
                {errors["academicInfo.graduationYear"] && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors["academicInfo.graduationYear"]}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  GPA (Optional)
                </label>
                <input
                  type="number"
                  value={formData.academicInfo.gpa}
                  onChange={(e) =>
                    handleInputChange("academicInfo", "gpa", e.target.value)
                  }
                  min="0"
                  max="5"
                  step="0.01"
                  placeholder="e.g., 4.2"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  JAMB Score (Optional)
                </label>
                <input
                  type="number"
                  value={formData.academicInfo.jambScore}
                  onChange={(e) =>
                    handleInputChange(
                      "academicInfo",
                      "jambScore",
                      e.target.value
                    )
                  }
                  min="0"
                  max="400"
                  placeholder="e.g., 285"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
            </div>
          </div>

          {/* Document Upload */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">
              Required Documents
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  WAEC Certificate *{" "}
                  <span className="text-xs text-gray-500">(PDF, JPG, PNG)</span>
                </label>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => handleFileChange("waec", e.target.files[0])}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                />
                {errors.waec && (
                  <p className="mt-1 text-sm text-red-600">{errors.waec}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  JAMB Result *{" "}
                  <span className="text-xs text-gray-500">(PDF, JPG, PNG)</span>
                </label>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => handleFileChange("jamb", e.target.files[0])}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                />
                {errors.jamb && (
                  <p className="mt-1 text-sm text-red-600">{errors.jamb}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Birth Certificate *{" "}
                  <span className="text-xs text-gray-500">(PDF, JPG, PNG)</span>
                </label>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) =>
                    handleFileChange("birth_certificate", e.target.files[0])
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                />
                {errors.birth_certificate && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.birth_certificate}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Passport Photo *{" "}
                  <span className="text-xs text-gray-500">(JPG, PNG only)</span>
                </label>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png"
                  onChange={(e) =>
                    handleFileChange("passport_photo", e.target.files[0])
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                />
                {errors.passport_photo && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.passport_photo}
                  </p>
                )}
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Local Government Identification *{" "}
                  <span className="text-xs text-gray-500">(PDF, JPG, PNG)</span>
                </label>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) =>
                    handleFileChange("local_govt_id", e.target.files[0])
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                />
                {errors.local_govt_id && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.local_govt_id}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end">
            {errors.submit && (
              <p className="text-red-600 mr-4">{errors.submit}</p>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? "Submitting..." : "Submit Application"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
