import { Route, Routes, useLocation } from "react-router-dom";
import { AuthPage } from "./features/auth";
import WelcomePage from "./features/welcome";
import Navbar from "./shared/components/navbar";

const App = () => {
  const location = useLocation();
  return (
    <>
      {location.pathname !== "/login" && <Navbar />}
      <Routes>
        <Route path="/" element={<WelcomePage />} />
        <Route path="/login" element={<AuthPage />} />
      </Routes>
    </>
  );
};

export default App;
