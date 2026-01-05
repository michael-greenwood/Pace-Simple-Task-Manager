import React, { useState } from 'react';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Collapse,
  Box,
} from '@mui/material';
import {
  Home,
  Assignment,
  ExpandLess,
  ExpandMore,
  ExitToApp as ExitToAppIcon,
  Login as LoginIcon,
  PersonAdd as PersonAddIcon,
} from '@mui/icons-material';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import smallLogo from '../../assets/logo_orch_small.svg';
import { logout } from '../../utils/auth';

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const token = localStorage.getItem('userToken');
  const isLoggedIn = !!token;

  const [openSections, setOpenSections] = useState({
    automation: true,
    data: true,
  });

  const handleToggle = (section) => {
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const menuItems = isLoggedIn
  ? [
      {
        text: 'Dashboard',
        icon: <Home />,
        path: '/dashboard',
      },
      {
        text: 'Create Task',
        icon: <Assignment />,
        path: '/create-task',
      },
      {
        text: 'Logout',
        icon: <ExitToAppIcon />,
        path: '#',
        onClick: handleLogout,
      },
    ]
  : [
      {
        text: 'Login',
        icon: <LoginIcon />,
        path: '/login',
      },
      {
        text: 'Sign Up',
        icon: <PersonAddIcon />,
        path: '/signup',
      },
    ];


  const renderListItem = (item, isSubItem = false) => {
    const isActive = location.pathname === item.path;
    return (
      <ListItem key={item.text} disablePadding>
        <ListItemButton
          component={item.path !== '#' ? Link : 'button'}
          to={item.path !== '#' ? item.path : undefined}
          onClick={item.onClick}
          selected={isActive}
          sx={isSubItem ? { pl: 4 } : {}}
        >
          {item.icon && <ListItemIcon>{item.icon}</ListItemIcon>}
          <ListItemText primary={item.text} />
        </ListItemButton>
      </ListItem>
    );
  };

  return (
    <Drawer
      variant="permanent"
      anchor="left"
      sx={{
        width: 240,
        flexShrink: 0,
        [`& .MuiDrawer-paper`]: {
          width: 240,
          boxSizing: 'border-box',
        },
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 2 }}>
        <img src={smallLogo} alt="Small Logo" style={{ maxWidth: '100px', height: 'auto' }} />
      </Box>

      <List>
        {menuItems.map((item) => {
          if (item.collapsible) {
            return (
              <React.Fragment key={item.text}>
                <ListItemButton onClick={() => handleToggle(item.section)}>
                  <ListItemIcon>{item.icon}</ListItemIcon>
                  <ListItemText primary={item.text} />
                  {openSections[item.section] ? <ExpandLess /> : <ExpandMore />}
                </ListItemButton>
                <Collapse in={openSections[item.section]} timeout="auto" unmountOnExit>
                  <List component="div" disablePadding>
                    {item.items.map((subItem) => renderListItem(subItem, true))}
                  </List>
                </Collapse>
              </React.Fragment>
            );
          } else {
            return renderListItem(item);
          }
        })}
      </List>
    </Drawer>
  );
};

export default Sidebar;
