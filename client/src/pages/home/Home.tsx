import Navbar from './Navbar/Navbar'
import Menu from './Menu'
import './Home.css'
import { Box } from '@mui/material'

function Home() {
    return (
        <>
            <Navbar />
            <div className="container">
                <h3>Quick Menu</h3>

                <Box sx={{ mt: 2 }}>
                    <Menu />
                </Box>
            </div>
        </>
    )
}

export default Home