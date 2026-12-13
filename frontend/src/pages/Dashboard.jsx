
import { useAuth } from "../context/ChatContext";

const Dashboard = () => {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4">

      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl p-8">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-800">
            Dashboard
          </h1>

          <span className="px-4 py-2 bg-green-100 text-green-700 text-sm font-semibold rounded-full">
            Active
          </span>
        </div>

        {/* User Profile */}
        <div className="flex items-center gap-5 mb-8 p-5 bg-indigo-50 rounded-xl">
          <div className="w-16 h-16 rounded-full bg-indigo-600 flex items-center justify-center text-white text-2xl font-bold">
            {user?.name?.charAt(0).toUpperCase() || "U"}
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-800">
              Welcome, {user?.name || "User"}!
            </h2>

            <p className="text-gray-500 text-sm">
              Glad to have you back.
            </p>
          </div>
        </div>

        {/* User Information */}
        <div className="space-y-5 mb-8">
          <h3 className="text-lg font-semibold text-gray-700 border-b pb-3">
            Account Information
          </h3>

          <div className="flex justify-between items-center">
            <span className="text-gray-500">Full Name</span>
            <span className="font-medium text-gray-800">
              {user?.name || "N/A"}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-gray-500">Email Address</span>
            <span className="font-medium text-gray-800 break-all text-right">
              {user?.email || "N/A"}
            </span>
          </div>
        </div>

        {/* Logout Button */}
        <button
          onClick={logout}
          className="w-full bg-red-500 hover:bg-red-600 active:scale-[0.98] text-white font-semibold py-3 rounded-xl transition-all duration-200 shadow-md"
        >
          Logout
        </button>

      </div>
    </div>
  );
};

export default Dashboard;

