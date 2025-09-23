import { useState, type FormEvent } from "react"
import { useAuth } from "../context/AuthContext"
import { Avatar, Container, Paper, Typography, Box, TextField, Button, Alert } from "@mui/material"
import LockOutlineIcon from "@mui/icons-material/LockOutlined"

function Login() {
    const { login } = useAuth()
    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState<string | null>(null)

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        try {
            await login(username, password)   // Call login from context
        } catch (err: any) {
            setError(err.message)
        }
    }

    return (
        <Container maxWidth="sm">
            <Paper elevation={10} sx={{ mt: 8, p: 2 }}>
                <Avatar sx={{ mx: "auto", bgcolor: "secondary.main", textAlign: "center", mb: 1 }}>
                    <LockOutlineIcon />
                </Avatar>
                <Typography component="h1" variant="h5" sx={{ textAlign: "center" }}>
                    Login
                </Typography>

                {error && <Alert severity="error" sx={{ my: 2 }}>{error}</Alert>}

                <Box component="form" onSubmit={handleSubmit} noValidate sx={{ mt: 1 }}>
                    <TextField
                        placeholder="Username"
                        fullWidth
                        required
                        autoFocus
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        sx={{ mb: 2 }}
                    />
                    <TextField
                        placeholder="Password"
                        fullWidth
                        required
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        sx={{ mb: 1 }}
                    />
                    <Button type="submit" variant="contained" fullWidth sx={{ mt: 3, mb: 1 }}>
                        Login
                    </Button>
                </Box>
            </Paper>
        </Container>
    )
}

export default Login
