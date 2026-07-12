import { Route, Routes } from "react-router-dom";
import { AuthPage } from "./features/auth";
import { AuthProvider } from "./features/auth/context/auth.context";
import WelcomePage from "./features/welcome";

const App = () => {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<WelcomePage />} />
        <Route path="/login" element={<AuthPage />} />
      </Routes>
    </AuthProvider>
  );
};

export default App;
