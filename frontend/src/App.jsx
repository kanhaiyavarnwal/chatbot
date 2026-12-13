

import {  Routes, Route } from "react-router-dom";


import Signup from "./pages/SignUp";
import Login from "./pages/Login";
import Dashboard from "./pages/Home";
import ProtectedRoute from "./components/ProtectedRoute";
import { Toaster } from "react-hot-toast";

function App() {
  return (
    <>
     <Toaster
        position="top-right"
        reverseOrder={false}
        toastOptions={{
          duration: 3000,
          style: {
            background: "#333",
            color: "#fff",
          },
        }}
      />
     
        <Routes>
          <Route path="/signup" element={<Signup />} />

          <Route path="/login" element={<Login />} />

          {/* Protected routes */}
          <Route element={<ProtectedRoute />}>
            <Route
              path="/"
              element={<Dashboard />}
            /> 
             <Route
            path="chat/:conversationId"
            element={<Dashboard />}
          />
          </Route>

          

          <Route path="*" element={<Login />} />
        </Routes>
      
   </>
  );
}

export default App;
