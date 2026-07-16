import { Route, Routes, useLocation } from "react-router-dom";
import { AuthPage } from "./features/auth";
import WelcomePage from "./features/welcome";
import Navbar from "./shared/components/navbar";
import ForgotPassword from "./features/user/pages/ForgotPassword";
import { TeamListPage } from "./features/teams/pages/TeamList.page";
import CreateTeamPage from "./features/teams/pages/CreateTeam.page";
import TeamDetailPage from "./features/teams/pages/TeamDetail.page";
import { SiteDetailPage } from "./features/site/pages/SiteDetail.page";

const App = () => {
  const location = useLocation();
  return (
    <>
      {location.pathname !== "/login" &&
        location.pathname !== "/forgot-password" && <Navbar />}
      <Routes>
        <Route path="/" element={<WelcomePage />} />
        <Route path="/my-teams" element={<TeamListPage />} />
        <Route path="/team-details/:teamId" element={<TeamDetailPage />} />
        <Route path="/create-team" element={<CreateTeamPage />} />
        <Route
          path="/teams/:teamId/sites/:siteId"
          element={<SiteDetailPage />}
        />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/login" element={<AuthPage />} />
      </Routes>
    </>
  );
};

export default App;
