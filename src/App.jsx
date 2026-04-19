import { useEffect, useState } from "react";
import "./App.css";
import {
  clearAuthToken,
  clearCurrentUser,
  loadAuthToken,
  saveAuthToken,
  saveCurrentUser,
} from "./lib/storage";
import {
  forgotPasswordRequest,
  getCurrentUser,
  googleSignInRequest,
  loginAccount,
  logoutRequest,
  registerAccount,
} from "./lib/api";
import DashboardPage from "./pages/DashboardPage";
import AuthLoadingScreen from "./pages/AuthLoadingScreen";
import CreateAccountPage from "./pages/CreateAccountPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import LoginPage from "./pages/LoginPage";

function useRoute() {
  const getPath = () => window.location.pathname || "/login";
  const [route, setRoute] = useState(getPath);

  useEffect(() => {
    const handleLocationChange = () => setRoute(getPath());
    window.addEventListener("popstate", handleLocationChange);
    return () => window.removeEventListener("popstate", handleLocationChange);
  }, []);

  const navigate = (path) => {
    if (path === window.location.pathname) {
      return;
    }
    window.history.pushState({}, "", path);
    setRoute(path);
  };

  return { route, navigate };
}

function App() {
  const { route, navigate } = useRoute();
  const [currentUser, setCurrentUser] = useState(null);
  const [authToken, setAuthToken] = useState(() => loadAuthToken());
  const [authNotice, setAuthNotice] = useState("");
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    if (currentUser) {
      saveCurrentUser(currentUser);
      return;
    }
    clearCurrentUser();
  }, [currentUser]);

  useEffect(() => {
    if (authToken) {
      saveAuthToken(authToken);
      return;
    }
    clearAuthToken();
  }, [authToken]);

  useEffect(() => {
    let cancelled = false;

    async function hydrateSession() {
      if (!authToken) {
        if (!cancelled) {
          setCurrentUser(null);
          setAuthReady(true);
        }
        return;
      }

      try {
        const response = await getCurrentUser(authToken);
        if (!cancelled) {
          setCurrentUser(response.user);
        }
      } catch {
        if (!cancelled) {
          setCurrentUser(null);
          setAuthToken("");
          clearAuthToken();
          clearCurrentUser();
        }
      } finally {
        if (!cancelled) {
          setAuthReady(true);
        }
      }
    }

    hydrateSession();

    return () => {
      cancelled = true;
    };
  }, [authToken]);

  useEffect(() => {
    if (route === "/") {
      navigate("/login");
    }
  }, [route, navigate]);

  const handleLogin = async ({ email, password }) => {
    try {
      const response = await loginAccount({ email, password });
      setCurrentUser(response.user);
      setAuthToken(response.token);
      setAuthNotice(`Welcome back, ${response.user.name}.`);
      navigate("/dashboard");
      return { ok: true };
    } catch (error) {
      return {
        ok: false,
        message: error instanceof Error ? error.message : "Login failed.",
      };
    }
  };

  const handleCreateAccount = async ({ name, email, password }) => {
    try {
      await registerAccount({ name, email, password });
      setAuthNotice("Account created successfully. You can sign in now.");
      navigate("/login");
      return { ok: true };
    } catch (error) {
      return {
        ok: false,
        message:
          error instanceof Error ? error.message : "Account creation failed.",
      };
    }
  };

  const handleForgotPassword = async ({ email }) => {
    try {
      const response = await forgotPasswordRequest({ email });
      setAuthNotice(response.message);
      navigate("/login");
      return { ok: true };
    } catch (error) {
      return {
        ok: false,
        message:
          error instanceof Error ? error.message : "Password reset failed.",
      };
    }
  };

  const handleGoogleSignIn = async () => {
    const response = await googleSignInRequest();
    setCurrentUser(response.user);
    setAuthToken(response.token);
    setAuthNotice(`Signed in with Google as ${response.user.email}.`);
    navigate("/dashboard");
  };

  const handleSignOut = async () => {
    if (authToken) {
      try {
        await logoutRequest(authToken);
      } catch {
        // Clear local state even if the local server is unavailable.
      }
    }
    setCurrentUser(null);
    setAuthToken("");
    setAuthNotice("You have been signed out.");
    navigate("/login");
  };

  if (route === "/dashboard") {
    if (!authReady) {
      return <AuthLoadingScreen message="Restoring your session..." />;
    }

    if (!currentUser) {
      return (
        <LoginPage
          navigate={navigate}
          onLogin={handleLogin}
          onGoogleSignIn={handleGoogleSignIn}
          notice="Please sign in to access the dashboard."
        />
      );
    }

    return (
      <DashboardPage
        authToken={authToken}
        currentUser={currentUser}
        navigate={navigate}
        onSignOut={handleSignOut}
      />
    );
  }

  if (route === "/create-account") {
    return (
      <CreateAccountPage
        navigate={navigate}
        onCreateAccount={handleCreateAccount}
      />
    );
  }

  if (route === "/forgot-password") {
    return (
      <ForgotPasswordPage
        navigate={navigate}
        onForgotPassword={handleForgotPassword}
      />
    );
  }

  return (
    <LoginPage
      navigate={navigate}
      onLogin={handleLogin}
      onGoogleSignIn={handleGoogleSignIn}
      notice={authNotice}
      clearNotice={() => setAuthNotice("")}
    />
  );
}

export default App;
