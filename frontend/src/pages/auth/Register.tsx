import { useState } from "react";
import { User, Mail, Lock, UserPlus } from "lucide-react";
import { registerUser } from "../../services/authService";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";

interface RegisterFormData {
  full_name: string;
  email: string;
  password: string;
  confirm_password: string;
}

function Register() {
    const navigate = useNavigate();
  // Store form values
  const [formData, setFormData] = useState<RegisterFormData>({
    full_name: "",
    email: "",
    password: "",
    confirm_password: "",
  });

  // Store success and error messages
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Track form submission
  const [loading, setLoading] = useState(false);

  // Update values when user types
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  // Handle form submission
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");
    setError("");

    // Check whether passwords match
    if (formData.password !== formData.confirm_password) {
      setError("Passwords do not match");
      return;
    }

    // Check password length
    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters");
      return;
    }

    try {
      setLoading(true);

      // Send registration details to Flask
      const result = await registerUser({
        full_name: formData.full_name,
        email: formData.email,
        password: formData.password,
      });

      setMessage(result.message);

      // Clear form after successful registration
      setFormData({
        full_name: "",
        email: "",
        password: "",
        confirm_password: "",
      });

      // Redirect to login page after 1.5 seconds
        setTimeout(() => {
        navigate("/login");
        }, 1500);
    } catch (err) {
      if (err instanceof Error && "response" in err) {
        const apiError = err as {
          response?: {
            data?: {
              message?: string;
            };
          };
        };

        setError(
          apiError.response?.data?.message ||
          "Registration failed. Please try again."
        );
      } else {
        setError("Unable to connect to the server");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4 py-10">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
        {/* Heading */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center mx-auto mb-4">
            <UserPlus size={28} />
          </div>
          <h1 className="text-3xl font-bold text-slate-800">Create Account</h1>
          <p className="text-sm text-slate-500 mt-2">Join AccessControl today</p>
        </div>

        {/* Success message */}
        {message && (
          <div className="bg-green-100 text-green-700 p-3 rounded-lg text-sm mb-5">
            {message}
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="bg-red-100 text-red-700 p-3 rounded-lg text-sm mb-5">
            {error}
          </div>
        )}

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Full Name */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Full Name
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="text"
                name="full_name"
                value={formData.full_name}
                onChange={handleChange}
                placeholder="Enter your full name"
                required
                maxLength={100}
                className="w-full h-11 pl-10 pr-4 text-sm border border-slate-300 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                required
                maxLength={150}
                className="w-full h-11 pl-10 pr-4 text-sm border border-slate-300 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                required
                minLength={8}
                className="w-full h-11 pl-10 pr-4 text-sm border border-slate-300 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
              />
            </div>
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="password"
                name="confirm_password"
                value={formData.confirm_password}
                onChange={handleChange}
                placeholder="Confirm your password"
                required
                className="w-full h-11 pl-10 pr-4 text-sm border border-slate-300 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-semibold rounded-lg shadow-md transition duration-200"
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        {/* Login Link */}
        <p className="text-center text-sm text-slate-500 mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-blue-600 font-semibold hover:text-blue-700">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
