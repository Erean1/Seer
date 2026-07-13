import { useAuth } from "../auth/context/auth.context";

export const WelcomePage = () => {
  const { user } = useAuth();
  return <h1>Welcome to Seer {user?.username}</h1>;
};

export default WelcomePage;
