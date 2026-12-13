import {
  createContext,
  useContext,
  useState
} from "react";

import api from "../services/chatApi";
import toast from "react-hot-toast";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

  // Restore user from localStorage
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("user");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  // No authentication API call on refresh
  const [loading] = useState(false);

  // SIGNUP
  const signup = async (name, email, password) => {
    try {
      const response = await api.post("/auth/signup", {
        name,
        email,
        password
      });

      const { token, user, message } = response.data;

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      setUser(user);

      toast.success(message || "Account created successfully!");

      return response.data;

    } catch (error) {
      console.log("Signup error:", error.response?.data || error.message);
      throw error;
    }
  };

  // LOGIN
  const login = async (email, password) => {
    try {
      const response = await api.post("/auth/login", {
        email,
        password
      });

      const { token, user, message } = response.data;

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      setUser(user);

      toast.success(message || "Login successful!");

      return response.data;

    } catch (error) {
      console.log("Login error:", error.response?.data || error.message);
      throw error;
    }
  };

  // LOGOUT
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);

    toast.success("Logged out successfully!");
  };

  const value = {
    user,
    loading,
    signup,
    login,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);


