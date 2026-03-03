import { useState, useEffect } from "react";
import Head from "next/head";
import Link from "next/link";

export default function CommissionSettings() {
  const [user, setUser] = useState(null);
  const [commissionSettings, setCommissionSettings] = useState({
    platformCommission: 15,
    instructorShare: 85,
    updatedAt: null,
    updatedBy: null,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newCommissionRate, setNewCommissionRate] = useState(15);

  useEffect(() => {
    checkAuth();
    fetchCommissionSettings();
  }, []);

  const checkAuth = () => {
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");

    if (!token || !userData) {
      window.location.href = "/login";
      return;
    }

    const parsedUser = JSON.parse(userData);
    if (parsedUser.role !== "admin") {
      window.location.href = "/dashboard/" + parsedUser.role;
      return;
    }

    setUser(parsedUser);
  };

  const fetchCommissionSettings = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        "http://localhost:3001/payments/commission",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();
      if (data.success) {
        setCommissionSettings(data.data);
        setNewCommissionRate(data.data.platformCommission);
      }
    } catch (error) {
      console.error("Error fetching commission settings:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveCommission = async () => {
    if (newCommissionRate < 0 || newCommissionRate > 50) {
      alert("Commission rate must be between 0% and 50%");
      return;
    }

    setSaving(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        "http://localhost:3001/payments/commission",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            platformCommission: newCommissionRate,
          }),
        }
      );

      const data = await response.json();
      if (data.success) {
        setCommissionSettings(data.data);
        alert("Commission settings updated successfully!");
      } else {
        alert(data.error || "Failed to update commission settings");
      }
    } catch (error) {
      console.error("Error updating commission settings:", error);
      alert("Failed to update commission settings");
    } finally {
      setSaving(false);
    }
  };

  const calculateRevenueSplit = (rate) => {
    const platform = rate;
    const instructor = 100 - rate;
    return { platform, instructor };
  };

  const getCommissionColor = (rate) => {
    if (rate <= 10) return "text-green-600 bg-green-100";
    if (rate <= 20) return "text-yellow-600 bg-yellow-100";
    if (rate <= 30) return "text-orange-600 bg-orange-100";
    return "text-red-600 bg-red-100";
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading commission settings...</p>
        </div>
      </div>
    );
  }

  const revenueSplit = calculateRevenueSplit(newCommissionRate);

  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>Commission Settings - Admin</title>
        <meta
          name="description"
          content="Manage platform commission settings"
        />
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
                Commission Settings
              </h1>
              <p className="text-gray-600 mt-1">
                Manage platform commission rates and revenue sharing
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/admin/dashboard" className="btn-secondary">
                Dashboard
              </Link>
              <Link href="/admin/analytics" className="btn-secondary">
                Analytics
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Commission Settings */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-2">
                  Platform Commission Rate
                </h2>
                <p className="text-gray-600">
                  Set the percentage of each transaction that the platform takes
                  as commission. The remaining amount goes to the instructor.
                </p>
              </div>

              {/* Current Settings Display */}
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-medium text-gray-700">
                    Current Commission Rate:
                  </span>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-semibold ${getCommissionColor(
                      commissionSettings.platformCommission
                    )}`}
                  >
                    {commissionSettings.platformCommission}%
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-red-600">
                      {commissionSettings.platformCommission}%
                    </div>
                    <div className="text-sm text-gray-600">Platform Share</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {commissionSettings.instructorShare}%
                    </div>
                    <div className="text-sm text-gray-600">
                      Instructor Share
                    </div>
                  </div>
                </div>

                {commissionSettings.updatedAt && (
                  <div className="mt-4 text-xs text-gray-500">
                    Last updated:{" "}
                    {new Date(commissionSettings.updatedAt).toLocaleString()}
                    {commissionSettings.updatedBy &&
                      ` by ${commissionSettings.updatedBy}`}
                  </div>
                )}
              </div>

              {/* Commission Rate Adjustment */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    New Commission Rate (%)
                  </label>
                  <div className="flex items-center space-x-4">
                    <input
                      type="range"
                      min="0"
                      max="50"
                      value={newCommissionRate}
                      onChange={(e) =>
                        setNewCommissionRate(parseInt(e.target.value))
                      }
                      className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                    />
                    <div className="flex items-center space-x-2">
                      <input
                        type="number"
                        min="0"
                        max="50"
                        value={newCommissionRate}
                        onChange={(e) =>
                          setNewCommissionRate(parseInt(e.target.value) || 0)
                        }
                        className="w-16 px-2 py-1 border border-gray-300 rounded-md text-center"
                      />
                      <span className="text-sm text-gray-600">%</span>
                    </div>
                  </div>
                </div>

                {/* Preview */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="font-medium text-blue-900 mb-3">
                    Revenue Split Preview
                  </h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-red-600">
                        {revenueSplit.platform}%
                      </div>
                      <div className="text-sm text-blue-800">
                        Platform Commission
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {revenueSplit.instructor}%
                      </div>
                      <div className="text-sm text-blue-800">
                        Instructor Earnings
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 text-xs text-blue-700">
                    For a ₦50,000 course: Platform gets ₦
                    {Math.round(
                      (50000 * revenueSplit.platform) / 100
                    ).toLocaleString()}
                    , Instructor gets ₦
                    {Math.round(
                      (50000 * revenueSplit.instructor) / 100
                    ).toLocaleString()}
                  </div>
                </div>

                {/* Save Button */}
                <div className="flex justify-end">
                  <button
                    onClick={handleSaveCommission}
                    disabled={
                      saving ||
                      newCommissionRate ===
                        commissionSettings.platformCommission
                    }
                    className="px-6 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                    {saving ? "Saving..." : "Save Commission Rate"}
                  </button>
                </div>
              </div>
            </div>

            {/* Commission Guidelines */}
            <div className="bg-white rounded-lg shadow-md p-6 mt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Commission Guidelines
              </h3>
              <div className="space-y-3 text-sm text-gray-600">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                  <div>
                    <strong className="text-gray-900">
                      Low Commission (0-10%):
                    </strong>{" "}
                    Encourages platform growth and instructor acquisition
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2"></div>
                  <div>
                    <strong className="text-gray-900">
                      Standard Commission (10-20%):
                    </strong>{" "}
                    Balanced approach for sustainable business model
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-orange-500 rounded-full mt-2"></div>
                  <div>
                    <strong className="text-gray-900">
                      High Commission (20-30%):
                    </strong>{" "}
                    Maximizes platform revenue but may affect instructor
                    satisfaction
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-red-500 rounded-full mt-2"></div>
                  <div>
                    <strong className="text-gray-900">
                      Very High Commission (30-50%):
                    </strong>{" "}
                    Maximum revenue but may discourage quality instructors
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Commission Analytics */}
          <div className="space-y-6">
            {/* Commission Impact Calculator */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Commission Impact Calculator
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-600 mb-1">
                    Course Price (₦)
                  </label>
                  <input
                    type="number"
                    defaultValue="50000"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    id="coursePrice"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-600 mb-1">
                    Monthly Enrollments
                  </label>
                  <input
                    type="number"
                    defaultValue="50"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    id="monthlyEnrollments"
                  />
                </div>

                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="text-sm space-y-2">
                    <div className="flex justify-between">
                      <span>Platform Revenue:</span>
                      <span className="font-medium text-red-600">
                        ₦
                        {Math.round(
                          (50000 * 50 * newCommissionRate) / 100
                        ).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Instructor Revenue:</span>
                      <span className="font-medium text-green-600">
                        ₦
                        {Math.round(
                          (50000 * 50 * (100 - newCommissionRate)) / 100
                        ).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between border-t pt-2">
                      <span className="font-medium">Total Revenue:</span>
                      <span className="font-medium">
                        ₦{(50000 * 50).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Commission History */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Commission History
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between py-2 border-b">
                  <div>
                    <div className="text-sm font-medium">Current Rate</div>
                    <div className="text-xs text-gray-500">Active</div>
                  </div>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-semibold ${getCommissionColor(
                      commissionSettings.platformCommission
                    )}`}
                  >
                    {commissionSettings.platformCommission}%
                  </span>
                </div>

                <div className="flex items-center justify-between py-2 border-b">
                  <div>
                    <div className="text-sm font-medium">Previous Rate</div>
                    <div className="text-xs text-gray-500">Before update</div>
                  </div>
                  <span className="px-2 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-800">
                    12%
                  </span>
                </div>

                <div className="flex items-center justify-between py-2">
                  <div>
                    <div className="text-sm font-medium">Initial Rate</div>
                    <div className="text-xs text-gray-500">Platform launch</div>
                  </div>
                  <span className="px-2 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-800">
                    15%
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Platform Revenue
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">
                    Total Commission:
                  </span>
                  <span className="text-sm font-medium">₦187,500</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">This Month:</span>
                  <span className="text-sm font-medium">₦18,750</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">
                    Avg per Transaction:
                  </span>
                  <span className="text-sm font-medium">₦9,375</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
