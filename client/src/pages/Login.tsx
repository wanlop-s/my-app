import { Avatar, Container, Paper, Typography, Box, TextField, Grid } from '@mui/material'
import LockOutlineIcon from '@mui/icons-material/LockOutlined'
import Button from '@mui/material/Button'
import { useState, type FormEvent } from 'react'
import Alert, { type AlertProps } from '@mui/material/Alert'

// Define the Alert component with specific props
type AlertType = AlertProps['severity']

function Login() {
    const [username, setUsername] = useState<string>("")
    const [password, setPassword] = useState<string>("")
    const [showAlert, setShowAlert] = useState<boolean>(false)

    // State to manage alert severity
    const [alertSeverity, setAlertSeverity] = useState<AlertType>('error')
    const [alertMessage, setAlertMessage] = useState<string>('')

    // State for password validation error
    const [formErrors, setFormErrors] = useState({
        username: false,
        password: false,
    })

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()

        // Reset form error before new validation
        setFormErrors({ username: false, password: false })

        // Basic validation
        let hasError = false
        if (username.trim() === '') {
            setFormErrors(prev => ({ ...prev, username: true }))
            hasError = true
        }
        if (password.trim() === '') {
            setFormErrors(prev => ({ ...prev, password: true }))
            hasError = true
        }

        if (hasError) {
            handleToggleAlert('error', 'Please fill in all required fields')
            return
        }

        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ username, password }),
            })

            const data = await response.json()
            if (!response.ok) {
                console.log("Response code: ", response.status) // Debugging line
                let message = ''
                if (response.status === 401) {
                    message = 'Invalid Credentials'
                } else if (response.status === 500) {
                    message = 'Unable to sign in, please try again later'
                }
                // throw new Error(data.message || 'Login failed')
                handleToggleAlert('error', message)
                return
            }

            handleToggleAlert('success', 'Login successful')
            console.log("Login successful:", data)

        } catch (error) {
            handleToggleAlert('error', 'Unable to sign in, please try again later')
            console.error("Login error:", error)
        }
    }

    const handleToggleAlert = (severity: AlertType, message: string) => {
        setAlertSeverity(severity)
        setAlertMessage(message)
        setShowAlert(true)
    }



    return (
        <Container maxWidth="sm">
            <Paper elevation={10} sx={{ mt: 8, p: 2 }}>
                <Avatar sx={{
                    mx: 'auto',
                    bgcolor: "secondary.main",
                    textAlign: 'center',
                    mb: 1
                }}>
                    <LockOutlineIcon />
                </Avatar>
                <Typography component="h1" variant="h5" sx={{ textAlign: 'center' }}>
                    Login
                </Typography>

                {showAlert && (
                    <Alert severity={alertSeverity} sx={{ my: 2 }}>{alertMessage}</Alert>
                )}

                <Box component='form' onSubmit={handleSubmit} noValidate sx={{ mt: 1 }}>
                    <TextField
                        placeholder='Username'
                        fullWidth
                        required
                        autoFocus
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        sx={{ mb: 2 }}
                        error={formErrors.username}
                        helperText={formErrors.username ? 'Username is required' : ''}
                    />
                    <TextField
                        placeholder='Password'
                        fullWidth
                        required
                        type='password'
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        sx={{ mb: 1 }}
                        error={formErrors.password}
                        helperText={formErrors.password ? 'Password is required' : ''}
                    />
                    <Button type='submit' variant='contained' fullWidth sx={{ mt: 3, mb: 1 }}>Login</Button>
                </Box>
                <Grid container justifyContent="space-between" sx={{ mt: 1 }}>
                    <Grid>
                        <Typography variant='body2' component='a' href='#' sx={{ textDecoration: 'none' }}>
                            Forgot password?
                        </Typography>
                    </Grid>
                    <Grid>
                        <Typography variant='body2' component='a' href='#' sx={{ textDecoration: 'none' }}>
                            Don't have an account? Sign Up
                        </Typography>
                    </Grid>
                </Grid>
            </Paper>
        </Container>
    )
}

export default Login