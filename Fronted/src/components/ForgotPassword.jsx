import * as React from 'react';
import { useState } from 'react';
import PropTypes from 'prop-types';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import OutlinedInput from '@mui/material/OutlinedInput';
import Alert from '@mui/material/Alert'; // Nuevo: Para mostrar alertas de éxito/error

// Importaciones para la funcionalidad de autenticación
import useAuth from '../hooks/useAuth'; 
import { useNavigate } from 'react-router-dom';

// Renombramos la función para reflejar su nuevo propósito
function ConfirmarClienteModal({ open, handleClose, email }) { 
  const [codigo, setCodigo] = useState('');
  const [alerta, setAlerta] = useState({});
  const { confirmarCliente } = useAuth(); // Usar la función de AuthProvider
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setAlerta({}); // Limpiar alertas

    // Validación básica del código (6 dígitos numéricos)
    if (codigo.trim().length !== 6 || !/^\d{6}$/.test(codigo.trim())) {
      setAlerta({ msg: 'El código debe ser de 6 dígitos numéricos.', error: true });
      return;
    }
    
    // Si el email no está presente (no debería pasar), mostramos un error
    if (!email) {
        setAlerta({ msg: 'Error: Email de cliente no proporcionado.', error: true });
        return;
    }

    try {
      // Llamar a la función de confirmación del AuthProvider
      const resultado = await confirmarCliente(codigo, email);

      if (resultado.error) {
        setAlerta(resultado);
      } else {
        // Confirmación exitosa
        setAlerta(resultado);
        
        // Cierra el modal y redirige a la zona privada
        setTimeout(() => {
          handleClose();
          navigate('/admin'); // Redirige a la ruta de administración
        }, 1500);
      }
    } catch (error) {
      setAlerta({ msg: 'Error de servidor. Intente de nuevo.', error: true });
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      slotProps={{
        paper: {
          component: 'form',
          onSubmit: handleSubmit, // Usar la nueva función de envío
          sx: { backgroundImage: 'none' },
        },
      }}
    >
      <DialogTitle>Confirmación de Cliente</DialogTitle>
      <DialogContent
        sx={{ display: 'flex', flexDirection: 'column', gap: 2, width: '100%' }}
      >
        <DialogContentText>
          Hemos enviado un código de 6 dígitos al correo: 
          <span style={{ fontWeight: 'bold' }}> {email}</span>. Ingresa el código para confirmar tu sesión.
        </DialogContentText>
        
        {/* Mostrar alertas */}
        {alerta.msg && (
          <Alert severity={alerta.error ? 'error' : 'success'}>
            {alerta.msg}
          </Alert>
        )}

        <OutlinedInput
          autoFocus
          required
          margin="dense"
          id="codigo"
          name="codigo"
          placeholder="Ej: 123456"
          type="text"
          fullWidth
          value={codigo}
          // Limitar la entrada a 6 dígitos
          onChange={(e) => setCodigo(e.target.value.substring(0, 6))} 
        />
      </DialogContent>
      <DialogActions sx={{ pb: 3, px: 3 }}>
        <Button onClick={handleClose}>Cancelar</Button>
        <Button variant="contained" type="submit">
          Confirmar
        </Button>
      </DialogActions>
    </Dialog>
  );
}

ConfirmarClienteModal.propTypes = {
  handleClose: PropTypes.func.isRequired,
  open: PropTypes.bool.isRequired,
  email: PropTypes.string.isRequired, // Ahora requiere el email
};

export default ConfirmarClienteModal;