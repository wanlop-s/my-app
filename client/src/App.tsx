import { AuthProvider, useAuth } from "./context/AuthContext"
import Login from "./pages/Login"
import Home from "./pages/home/Home"
import { CircularProgress, Box } from "@mui/material"

function AppContent() {
  const { user, loading } = useAuth()
  
  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <Box 
        display="flex" 
        justifyContent="center" 
        alignItems="center" 
        minHeight="100vh"
      >
        <CircularProgress />
      </Box>
    )
  }
  
  return user ? <Home /> : <Login />
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App