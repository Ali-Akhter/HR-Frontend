
import {
  AppBar,
  Toolbar,
  Typography,
  Drawer,
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  List,
  ListItemButton,
  ListItemText,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Chip,
} from "@mui/material";

import AddIcon from "@mui/icons-material/Add";
import PeopleIcon from "@mui/icons-material/People";
import DashboardIcon from "@mui/icons-material/Dashboard";

const drawerWidth = 240;

function App() {
  const employees = [
    { id: 1, name: "Ahmed Ali", department: "IT", status: "Active" },
    { id: 2, name: "Sara Khan", department: "HR", status: "Active" },
    { id: 3, name: "Usman Tariq", department: "Finance", status: "Inactive" },
  ];

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      {/* Top navbar */}
      <AppBar
        position="fixed"
        sx={{ zIndex: 1201 }}
      >
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            HR Automation
          </Typography>

          <Typography variant="body2">
            Admin
          </Typography>
        </Toolbar>
      </AppBar>

      {/* Sidebar */}
      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: drawerWidth,
            boxSizing: "border-box",
          },
        }}
      >
        <Toolbar />

        <List>
          <ListItemButton selected>
            <DashboardIcon sx={{ mr: 2 }} />
            <ListItemText primary="Dashboard" />
          </ListItemButton>

          <ListItemButton>
            <PeopleIcon sx={{ mr: 2 }} />
            <ListItemText primary="Employees" />
          </ListItemButton>
        </List>
      </Drawer>

      {/* Main content */}
      <Box
        component="main"
        sx={{ flexGrow: 1, p: 3, bgcolor: "#f5f6fa" }}
      >
        <Toolbar />

        <Typography variant="h4" sx={{ mb: 3 }}>
          Dashboard
        </Typography>

        {/* Summary cards */}
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Card>
              <CardContent>
                <Typography color="text.secondary">
                  Total Employees
                </Typography>

                <Typography variant="h4">
                  120
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Card>
              <CardContent>
                <Typography color="text.secondary">
                  Active Employees
                </Typography>

                <Typography variant="h4">
                  110
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Card>
              <CardContent>
                <Typography color="text.secondary">
                  Departments
                </Typography>

                <Typography variant="h4">
                  8
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Employee table */}
        <Box
          sx={{
            mt: 4,
            p: 2,
            bgcolor: "white",
            borderRadius: 2,
          }}
        >
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 2,
            }}
          >
            <Typography variant="h6">
              Employees
            </Typography>

            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => alert("Add employee clicked")}
            >
              Add Employee
            </Button>
          </Box>

          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Department</TableCell>
                <TableCell>Status</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {employees.map((employee) => (
                <TableRow key={employee.id}>
                  <TableCell>{employee.name}</TableCell>
                  <TableCell>{employee.department}</TableCell>
                  <TableCell>
                    <Chip
                      label={employee.status}
                      color={
                        employee.status === "Active"
                          ? "success"
                          : "default"
                      }
                      size="small"
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      </Box>
    </Box>
  );
}

export default App;
