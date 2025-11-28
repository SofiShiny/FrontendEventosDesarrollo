import React from 'react';
import { Box, Paper, Typography, Button, Tooltip } from '@mui/material';
import EventSeatIcon from '@mui/icons-material/EventSeat';
import type { Asiento } from '../types/api';

interface SeatGridProps {
  seats: Asiento[];
  onSeatClick?: (seatId: string) => void;
  isInteractive?: boolean;
}

const SeatGrid: React.FC<SeatGridProps> = ({ seats, onSeatClick, isInteractive = false }) => {
  // Sort seats by row and number to display correctly
  const sortedSeats = [...seats].sort((a, b) => {
    if (a.fila === b.fila) {
      return a.numero - b.numero;
    }
    return a.fila.localeCompare(b.fila);
  });

  // Group by row
  const rows: { [key: string]: Asiento[] } = {};
  sortedSeats.forEach(seat => {
    if (!rows[seat.fila]) {
      rows[seat.fila] = [];
    }
    rows[seat.fila].push(seat);
  });

  const getSeatColor = (status: string) => {
    switch (status) {
      case 'Disponible':
        return 'primary';
      case 'Reservado':
        return 'warning';
      case 'Ocupado':
        return 'error';
      default:
        return 'disabled';
    }
  };

  return (
    <Paper elevation={2} sx={{ p: 2, mt: 2, overflowX: 'auto' }}>
        <Typography variant="h6" align="center" gutterBottom>Mapa de Asientos</Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, alignItems: 'center' }}>
            {Object.keys(rows).map(rowKey => (
                <Box key={rowKey} sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                    <Typography sx={{ width: 30, fontWeight: 'bold' }}>{rowKey}</Typography>
                    {rows[rowKey].map(seat => (
                         <Tooltip key={seat.id} title={`Fila ${seat.fila} - Asiento ${seat.numero} (${seat.estado})`}>
                            <span>
                                <Button
                                    variant={seat.estado === 'Disponible' ? "outlined" : "contained"}
                                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                                    color={getSeatColor(seat.estado) as any}
                                    sx={{ minWidth: 40, p: 1 }}
                                    disabled={!isInteractive || seat.estado !== 'Disponible'}
                                    onClick={() => onSeatClick && onSeatClick(seat.id)}
                                >
                                    <EventSeatIcon />
                                    <Typography variant="caption" sx={{ ml: 0.5, display: { xs: 'none', md: 'block'} }}>
                                        {seat.numero}
                                    </Typography>
                                </Button>
                            </span>
                         </Tooltip>
                    ))}
                </Box>
            ))}
            {seats.length === 0 && <Typography>No hay asientos disponibles para mostrar.</Typography>}
        </Box>
        <Box sx={{ mt: 3, display: 'flex', gap: 2, justifyContent: 'center' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <EventSeatIcon color="primary" /> <Typography variant="caption">Disponible</Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <EventSeatIcon color="warning" /> <Typography variant="caption">Reservado</Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <EventSeatIcon color="error" /> <Typography variant="caption">Ocupado</Typography>
            </Box>
        </Box>
    </Paper>
  );
};

export default SeatGrid;
