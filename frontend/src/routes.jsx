import React from "react";
import { useRoutes, Navigate } from "react-router-dom";
import MainLayout from "./layouts/MainLayout.jsx";
import AuthLayout from "./layouts/AuthLayout.jsx";
import AppLayout from "./components/layout/MainLayout.jsx";
import LandingPage from "./features/landing/LandingPage.jsx";
import LoginPage from "./features/auth/LoginPage.jsx";
import SignupPage from "./features/auth/SignupPage.jsx";
import Dashboard from "./features/dashboard/Dashboard.jsx";
import Leaderboard from "./pages/Leaderboard.jsx";
import TodayProblem from "./pages/app/TodayProblem.jsx";
import Archive from "./pages/app/Archive.jsx";
import History from "./pages/app/History.jsx";
import Stats from "./pages/app/Stats.jsx";
import MySubmissions from "./pages/app/MySubmissions.jsx";
import Profile from "./pages/app/Profile.jsx";
import ProblemDetail from "./pages/app/ProblemDetail.jsx";
import SolvePage from "./pages/app/SolvePage.jsx";
import SubmissionDetail from "./pages/app/SubmissionDetail.jsx";
import PublicSolutions from "./pages/app/PublicSolutions.jsx";
import AdminDashboard from "./pages/app/AdminDashboard.jsx";
import AdminQueue from "./pages/app/AdminQueue.jsx";
import AdminUsers from "./pages/app/AdminUsers.jsx";
import AdminSubmissions from "./pages/app/AdminSubmissions.jsx";
import AdminCreateProblem from "./pages/app/AdminCreateProblem.jsx";
import AdminEditProblem from "./pages/app/AdminEditProblem.jsx";
import { ProtectedRoute, AdminRoute } from "./components/layout/ProtectedRoutes.jsx";

const AppRoutes = () => {
  const routes = useRoutes([
    // Public routes
    {
      path: "/",
      element: <MainLayout />,
      children: [
        { index: true, element: <LandingPage /> },
        { path: "leaderboard", element: <Leaderboard /> },
        { path: "features", element: <LandingPage /> }
      ]
    },
    // Auth routes - at /auth prefix
    {
      path: "/auth",
      element: <AuthLayout />,
      children: [
        { path: "login", element: <LoginPage /> },
        { path: "signup", element: <SignupPage /> }
      ]
    },
    // Protected app routes - at /app prefix
    {
      path: "/app",
      element: <ProtectedRoute />,
      children: [
        {
          element: <AppLayout />,
          children: [
            { index: true, element: <Navigate to="today" replace /> },
            { path: "today", element: <TodayProblem /> },
            { path: "archive", element: <Archive /> },
            { path: "submissions", element: <MySubmissions /> },
            { path: "submissions/:id", element: <SubmissionDetail /> },
            { path: "solutions/:problemId", element: <PublicSolutions /> },
            { path: "stats", element: <Stats /> },
            { path: "history", element: <History /> },
            { path: "profile", element: <Profile /> },
            { path: "problems/:id", element: <ProblemDetail /> },
            { path: "problems/:id/solve", element: <SolvePage /> },
            {
              path: "admin",
              element: <AdminRoute />,
              children: [
                { index: true, element: <Navigate to="dashboard" replace /> },
                { path: "dashboard", element: <AdminDashboard /> },
                { path: "queue", element: <AdminQueue /> },
                { path: "users", element: <AdminUsers /> },
                { path: "submissions", element: <AdminSubmissions /> },
                { path: "create-problem", element: <AdminCreateProblem /> },
                { path: "problems/:id/edit", element: <AdminEditProblem /> }
              ]
            }
          ]
        }
      ]
    },
    // Legacy redirects
    {
      path: "/dashboard",
      element: <Navigate to="/app/dashboard" replace />
    },
    {
      path: "/daily",
      element: <Navigate to="/app/today" replace />
    },
    {
      path: "*",
      element: <Navigate to="/" replace />
    }
  ]);

  return routes;
};

export default AppRoutes;
