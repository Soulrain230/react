import * as React from 'react';
import { useState } from 'react'; 
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';

// 🛑 CORRECCIÓN: Se importan todos los componentes de MUI usados
import CssBaseline from '@mui/material/CssBaseline';
import Divider from '@mui/material/Divider';
import FormLabel from '@mui/material/FormLabel';
import FormControl from '@mui/material/FormControl';

import TextField from '@mui/material/TextField';
import Stack from '@mui/material/Stack';
import MuiCard from '@mui/material/Card';
import { styled } from '@mui/material/styles';
import Alert from '@mui/material/Alert'; 

// 🛑 Asumo que este es el modal de confirmación ahora
import ConfirmarClienteModal from '../components/ForgotPassword'; 
import AppTheme from '../shared-theme/AppTheme';
import ColorModeSelect from '../shared-theme/ColorModeSelect';

import logo from '../Imagenes/Logo_SIF_2_2021.png';
import CardMedia from '@mui/material/CardMedia';

// Importaciones necesarias para la funcionalidad
import clienteAxios from '../config/axios';
import useAuth from '../hooks/useAuth'; 
import { useNavigate } from 'react-router-dom';


const Card = styled(MuiCard)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignSelf: 'center',
  width: '100%',
  padding: theme.spacing(4),
  gap: theme.spacing(2),
  margin: 'auto',
  [theme.breakpoints.up('sm')]: {
    maxWidth: '450px',
  },
  boxShadow:
    'hsla(220, 30%, 5%, 0.05) 0px 5px 15px 0px, hsla(220, 25%, 10%, 0.05) 0px 15px 35px -5px',
  ...theme.applyStyles('dark', {
    boxShadow:
      'hsla(220, 30%, 5%, 0.5) 0px 5px 15px 0px, hsla(220, 25%, 10%, 0.08) 0px 15px 35px -5px',
  }),
}));

const SignInContainer = styled(Stack)(({ theme }) => ({
  height: 'calc((1 - var(--template-frame-height, 0)) * 100dvh)',
  minHeight: '100%',
  padding: theme.spacing(2),
  [theme.breakpoints.up('sm')]: {
    padding: theme.spacing(4),
  },
  '&::before': {
    content: '""',
    display: 'block',
    position: 'absolute',
    zIndex: -1,
    inset: 0,
    backgroundImage:
      'radial-gradient(ellipse at 50% 50%, hsl(210, 100%, 97%), hsl(0, 0%, 100%))',
    backgroundRepeat: 'no-repeat',
    ...theme.applyStyles('dark', {
      backgroundImage:
        'radial-gradient(at 50% 50%, hsla(210, 100%, 16%, 0.5), hsl(220, 30%, 5%))',
    }),
  },
}));

export default function Login() {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState(false);
  const [emailErrorMessage, setEmailErrorMessage] = useState('');
  const [alerta, setAlerta] = useState({});

  // Estados para el modal original de Olvidé Contraseña (si es que existe)
  const [open, setOpen] = useState(false);
  const handleClose = () => setOpen(false);
  const handleClickOpen = () => setOpen(true);

  // Estados para el modal de Confirmación de Cliente
  const [openConfirmacion, setOpenConfirmacion] = useState(false);
  const [emailToConfirm, setEmailToConfirm] = useState(''); 
  const handleCloseConfirmacion = () => {
    setOpenConfirmacion(false);
    setEmailToConfirm('');
  };

  const navigate = useNavigate();
  const { setAuth } = useAuth(); 

  const validateInputs = () => {
    if (email.trim() === '') {
      setEmailError(true);
      setEmailErrorMessage('El email es obligatorio.');
      return false;
    }
    // Asumo que tienes una validación de formato aquí.
    setEmailError(false);
    setEmailErrorMessage('');
    return true;
  };
  

  const handleSubmit = async (event) => {
    event.preventDefault();
    setAlerta({});
    
    if (!validateInputs()) {
        return;
    }

    try {
        // La ruta es /usuarios/login (sin /api, pues ya está en baseURL)
        const {data} = await clienteAxios.post('/usuarios/login', {email});
        
        // El backend indica si se necesita confirmación
        if (data.needsConfirmation) {
             setAlerta({msg: data.msg || 'Se requiere confirmación. Ingresa el código enviado a tu correo.', error: false});
             setEmailToConfirm(email);
             setOpenConfirmacion(true);
        } else {
             // Login exitoso (Empleado o cliente ya confirmado)
             setAuth(data); 
             setAlerta({msg: 'Autenticación exitosa', error: false});
             navigate('/admin'); 
        }

    } catch (error) {
        const msg = error.response?.data?.msg || 'Error de servidor. Intenta más tarde.';
        setAlerta({msg, error: true});

        // Caso alternativo: Si el backend envía el error pidiendo confirmación
        if (msg.includes('código de confirmación') || msg.includes('confirmar cuenta')) { 
             setEmailToConfirm(email);
             setOpenConfirmacion(true);
        }
    }
  };

  return (
    <AppTheme>
      {/* 🛑 AQUÍ ESTABA EL ERROR: Faltaba la importación */}
      <CssBaseline enableColorScheme /> 
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', p: 2 }}>
        {/* <ColorModeSelect /> */}
      </Box>
      <SignInContainer>
        {alerta.msg && (
          <Alert severity={alerta.error ? 'error' : 'success'} sx={{ mb: 2 }}>
            {alerta.msg}
          </Alert>
        )}
        <Card variant="outlined">
          <CardMedia
            component="img"
            src={logo}
            alt="Company Logo"
          />
          <Box
            component="form"
            onSubmit={handleSubmit}
            noValidate
            sx={{
              display: 'flex',
              flexDirection: 'column',
              width: '100%',
              gap: 2,
            }}
          >
            <FormControl>
              <FormLabel htmlFor="email">Email</FormLabel>
              <TextField
                error={emailError}
                helperText={emailErrorMessage}
                id="email"
                type="email"
                name="email"
                placeholder="@ejemplo.com"
                autoComplete="email"
                autoFocus
                required
                fullWidth
                variant="outlined"
                value={email} 
                onChange={(e) => setEmail(e.target.value)}
                color={emailError ? 'error' : 'primary'}
              />
            </FormControl>
            <Button
              type="submit" 
              fullWidth
              variant="contained"
            >
              Ingresar
            </Button>
            
          </Box>
          
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {/* Modal de Olvidé mi Contraseña o Confirmación 1 */}
            <ConfirmarClienteModal 
              open={open} 
              handleClose={handleClose} 
              email={''} // Pasa un email vacío si solo es el modal de ForgotPassword
            />
            
            {/* Modal de Confirmación de Cliente 2 (abierto desde handleSubmit) */}
            <ConfirmarClienteModal 
                open={openConfirmacion} 
                handleClose={handleCloseConfirmacion} 
                email={emailToConfirm} 
            />
          </Box>
        </Card>
      </SignInContainer>
    </AppTheme>
  );
}
