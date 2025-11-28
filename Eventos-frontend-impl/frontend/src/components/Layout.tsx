import React from 'react';
import { useAuth } from '../context/AuthContext';
import { AppBar, Toolbar, Typography, Button, Box, FormControl, Select, MenuItem, Container } from '@mui/material';
import { Outlet, Link as RouterLink } from 'react-router-dom';
import type { Role } from '../types/auth';

const Layout: React.FC = () => {
  const { role, setRole, user } = useAuth();

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Sistema de Eventos
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Button color="inherit" component={RouterLink} to="/">Dashboard</Button>

            {(role === 'ADMIN' || role === 'ORGANIZER') && (
               <Button color="inherit" component={RouterLink} to="/crear-evento">Crear Evento</Button>
            )}

            <Box sx={{ display: 'flex', alignItems: 'center', ml: 2, bgcolor: 'rgba(255,255,255,0.1)', p: 0.5, borderRadius: 1 }}>
                <Typography variant="caption" sx={{ mr: 1 }}>Role:</Typography>
                <FormControl size="small" variant="standard" sx={{ minWidth: 100 }}>
                    <Select
                        value={role}
                        onChange={(e) => setRole(e.target.value as Role)}
                        sx={{ color: 'white', '& .MuiSelect-icon': { color: 'white' } }}
                    >
                        <MenuItem value="USER">User</MenuItem>
                        <MenuItem value="ORGANIZER">Organizer</MenuItem>
                        <MenuItem value="ADMIN">Admin</MenuItem>
                    </Select>
                </FormControl>
            </Box>
             <Typography variant="body2" sx={{ ml: 2 }}>{user?.name}</Typography>
          </Box>
        </Toolbar>
      </AppBar>
      <Container sx={{ mt: 4 }}>
        <Outlet />
      </Container>
    </>
  );
};

export default Layout;
