import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { WorkoutSessionPage } from './pages/WorkoutSessionPage';
import { AddExercisePage } from './pages/AddExercisePage';
import { WorkoutHistoryPage } from './pages/WorkoutHistoryPage';
import { WorkoutDetailPage } from './pages/WorkoutDetailPage';
import { ProfilePage } from './pages/ProfilePage';
import { ProtectedRoute } from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';

function App() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route
          path="/login"
          element={user ? <Navigate to="/dashboard" replace /> : <LoginPage />}
        />
        <Route
          path="/register"
          element={user ? <Navigate to="/dashboard" replace /> : <RegisterPage />}
        />

        {/* Protected routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />

        {/* Workout session routes */}
        <Route
          path="/workout-session"
          element={
            <ProtectedRoute>
              <WorkoutSessionPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/workout-session/add-exercise"
          element={
            <ProtectedRoute>
              <AddExercisePage />
            </ProtectedRoute>
          }
        />

        {/* Workout history routes */}
        <Route
          path="/workouts"
          element={
            <ProtectedRoute>
              <WorkoutHistoryPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/workouts/:id"
          element={
            <ProtectedRoute>
              <WorkoutDetailPage />
            </ProtectedRoute>
          }
        />

        {/* Profile */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />

        {/* Placeholder routes */}
        <Route 
          path="/nutrition" 
          element={
            <ProtectedRoute>
              <div className="min-h-screen bg-gray-900 text-white p-4">
                <h1 className="text-2xl font-bold mb-4">Nutrition Tracking</h1>
                <p className="text-gray-400">Coming soon! 🍎</p>
              </div>
            </ProtectedRoute>
          } 
        />

        {/* Default redirect */}
        <Route path="/" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;