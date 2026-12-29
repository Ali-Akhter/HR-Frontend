// src/pages/dashboard/DashboardPage.tsx
import { Box, Card, CardContent, Stack, Typography } from "@mui/material";

export function DashboardPage() {
  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 600, mb: 2 }}>
        Dashboard
      </Typography>

      <Stack direction="row" spacing={2} sx={{ flexWrap: "wrap" }}>
        <Card sx={{ minWidth: 220 }}>
          <CardContent>
            <Typography variant="body2" color="text.secondary">
              Employees
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 600 }}>
              0
            </Typography>
          </CardContent>
        </Card>

        <Card sx={{ minWidth: 220 }}>
          <CardContent>
            <Typography variant="body2" color="text.secondary">
              Departments
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 600 }}>
              0
            </Typography>
          </CardContent>
        </Card>

        <Card sx={{ minWidth: 220 }}>
          <CardContent>
            <Typography variant="body2" color="text.secondary">
              Open Positions
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 600 }}>
              0
            </Typography>
          </CardContent>
        </Card>
      </Stack>
    </Box>
  );
}