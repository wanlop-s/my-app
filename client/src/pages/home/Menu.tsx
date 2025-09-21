import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import CardActionArea from '@mui/material/CardActionArea'
import CalendarTodayIcon from '@mui/icons-material/CalendarToday'
import EditCalendarIcon from '@mui/icons-material/EditCalendar'

function Menu() {
    return (
        <>
            {/* Time Stamp Menu */}
            <Card elevation={3}>
                <CardActionArea sx={{ display: 'flex', alignItems: 'center' }}>
                    <CalendarTodayIcon color='primary' sx={{ fontSize: 24, ml: 1, mr: 1 }} />
                    <CardContent sx={{ flexGrow: 1, p: 1, minHeight: 60 }}>
                        <Typography variant="body1" component="div">
                            Time Stamp
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                            Latest time stamps
                        </Typography>
                    </CardContent>
                </CardActionArea>
            </Card>

            {/* Edit Time Stamp Menu */}
            <Card elevation={3} sx={{ mt: 2 }}>
                <CardActionArea sx={{ display: 'flex', alignItems: 'center' }}>
                    <EditCalendarIcon color='primary' sx={{ fontSize: 24, ml: 1, mr: 1 }} />
                    <CardContent sx={{ flexGrow: 1, p: 1, minHeight: 60, display: 'flex', alignItems: 'center' }}>
                        <Typography variant="body1" component="div">
                            Edit Time Stamp
                        </Typography>
                    </CardContent>
                </CardActionArea>
            </Card>
        </>
    )
}

export default Menu