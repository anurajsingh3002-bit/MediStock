import { useEffect, useMemo, useState } from 'react';
import { Add, DeleteOutline, EditOutlined, FilterAltOutlined, Inventory2, Search } from '@mui/icons-material';
import { Alert, Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, Grid, IconButton, InputAdornment, MenuItem, Paper, Select, Stack, TextField, Tooltip, Typography } from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import { api } from '../api/client';
import LoadingState from '../components/LoadingState';
import PageHeader from '../components/PageHeader';
import type { Medicine } from '../types';
import { LOW_STOCK_LIMIT, dateLabel, daysUntil, isExpiringSoon } from '../utils/medicine';
import { useSearchParams } from 'react-router-dom';

const blank: Omit<Medicine, 'id'> = { name: '', quantity: 0, expiryDate: '' };

export default function MedicinesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedMedicine = searchParams.get('search') || '';
  const [rows, setRows] = useState<Medicine[] | null>(null);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const [query, setQuery] = useState(requestedMedicine);
  const [stockFilter, setStockFilter] = useState('all');

  useEffect(() => {
    setQuery(requestedMedicine);
  }, [requestedMedicine]);

  const load = () =>
    api.medicines().then(setRows).catch(e => setError(e instanceof Error ? e.message : 'Unable to load inventory'));

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();

    return (rows ?? [])
      .filter(m => !requestedMedicine ? m.name.toLocaleLowerCase().includes(term) : m.name.trim().toLocaleLowerCase() === term)
      .filter(m => stockFilter === 'all' || (stockFilter === 'low' ? m.quantity <= LOW_STOCK_LIMIT : m.quantity > LOW_STOCK_LIMIT))
      .sort((a,b) => a.name.localeCompare(b.name));
  }, [rows, query, stockFilter, requestedMedicine]);

  const close = () => {
    setOpen(false);
    setEditing(null);
    setForm(blank);
  };

  const save = async () => {
    if (!form.name.trim() || form.quantity < 0 || !form.expiryDate) return;

    try {
      if (editing) await api.updateMedicine(editing, form);
      else await api.addMedicine(form);
      close();
      await load();
    } catch(e) {
      setError(e instanceof Error ? e.message : 'Unable to save medicine');
    }
  };

  const columns: GridColDef<Medicine>[] = [
    {
      field: 'name',
      headerName: 'Medicine',
      flex: 1,
      minWidth: 190,
      renderCell: p => (
        <Stack direction="row" alignItems="center" gap={1} sx={{ minWidth: 0, width: '100%' }}>
          <Box sx={{ width: 34, height: 34, borderRadius: 2, display:'grid',placeItems:'center', bgcolor:'primary.main', color:'primary.contrastText' }}>
            <Inventory2 fontSize="small" />
          </Box>
          <Typography fontWeight={780} noWrap sx={{ minWidth: 0 }}>
            {p.row.name}
          </Typography>
        </Stack>
      )
    },
    {
      field: 'quantity',
      headerName: 'Stock',
      width: 130,
      renderCell: p => (
        <Chip label={`${p.value} UNITS`} size="small" color={p.value <= LOW_STOCK_LIMIT ? 'warning' : 'success'} />
      )
    },
    {
      field: 'expiryDate',
      headerName: 'Expiry',
      width: 155,
      renderCell: p => (
        <Chip label={dateLabel(p.value)} size="small" color={isExpiringSoon(p.row) ? 'error' : 'default'} />
      )
    },
    {
      field: 'status',
      headerName: 'Status',
      width: 120,
      sortable: false,
      renderCell: p => {
        const days = daysUntil(p.row.expiryDate);

        return (
          <Typography variant="body2" fontWeight={700} color={days <= 30 ? 'error.main' : 'success.main'}>
            {days < 0 ? 'Expired' : days <= 30 ? `${days} days` : 'Healthy'}
          </Typography>
        );
      }
    },
    {
      field: 'actions',
      headerName: '',
      width: 110,
      sortable: false,
      renderCell: p => (
        <Stack direction="row">
          <Tooltip title="Edit">
            <IconButton
              aria-label={`Edit ${p.row.name}`}
              onClick={() => {
                setEditing(p.row.id);
                setForm({ name: p.row.name, quantity: p.row.quantity, expiryDate: p.row.expiryDate });
                setOpen(true);
              }}
            >
              <EditOutlined />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete">
            <IconButton
              aria-label={`Delete ${p.row.name}`}
              color="error"
              onClick={async () => {
                if (window.confirm(`Delete ${p.row.name}?`)) {
                  try {
                    await api.deleteMedicine(p.row.id);
                    await load();
                  } catch(e) {
                    setError(e instanceof Error ? e.message : 'Unable to delete medicine');
                  }
                }
              }}
            >
              <DeleteOutline />
            </IconButton>
          </Tooltip>
        </Stack>
      )
    },
  ];

  if (!rows) return <LoadingState label="Preparing your medicine inventory…" />;

  return (
    <Box className="fade-up">
      <PageHeader eyebrow="INVENTORY" title="Medicine inventory">
        <Typography color="text.secondary">
          Search, filter and manage every medicine in your pharmacist workspace.
        </Typography>
      </PageHeader>

      <Card className="liquid-glass" sx={{ mb: 2.5 }}>
        <CardContent>
          <Grid container spacing={1.5} alignItems="center">
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                placeholder="Search by medicine name…"
                value={query}
                onChange={e => {
                  setQuery(e.target.value);
                  if (requestedMedicine) setSearchParams({});
                }}
                InputProps={{ startAdornment: <InputAdornment position="start"><Search /></InputAdornment> }}
              />
            </Grid>
            <Grid size={{ xs: 8, sm: 5, md: 3 }}>
              <FormControl fullWidth>
                <Select
                  value={stockFilter}
                  onChange={e => setStockFilter(e.target.value)}
                  startAdornment={<InputAdornment position="start"><FilterAltOutlined fontSize="small" /></InputAdornment>}
                >
                  <MenuItem value="all">All stock</MenuItem>
                  <MenuItem value="low">Low stock</MenuItem>
                  <MenuItem value="healthy">Healthy stock</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 4, sm: 7, md: 3 }}>
              <Button fullWidth variant="contained" startIcon={<Add />} className="liquid-tap" onClick={() => setOpen(true)}>
                Add medicine
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}

      {requestedMedicine && !filtered.length && <Alert severity="info" sx={{ mb: 2 }}>No medicine found.</Alert>}

      <Paper className="liquid-glass medicine-grid-shell" sx={{ height: { xs: 600, md: 620 }, overflow: 'hidden' }}>
        <DataGrid
          rows={filtered}
          columns={columns}
          rowHeight={64}
          columnHeaderHeight={60}
          disableRowSelectionOnClick
          pageSizeOptions={[10,25,50]}
          initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
        />
      </Paper>

      <Dialog open={open} onClose={close} fullWidth maxWidth="xs">
        <DialogTitle>{editing ? 'Edit medicine' : 'Add medicine'}</DialogTitle>
        <DialogContent>
          <Box component="form" display="grid" gap={2} mt={1} noValidate>
            <TextField
              label="Medicine name"
              required
              value={form.name}
              onChange={e => setForm({...form,name:e.target.value})}
              inputProps={{ maxLength:150 }}
              helperText="Letters, numbers and common medicine punctuation."
            />
            <TextField
              label="Quantity"
              type="number"
              required
              value={form.quantity}
              onChange={e => setForm({...form,quantity:Number(e.target.value)})}
              inputProps={{ min:0 }}
            />
            <TextField
              label="Expiry date"
              type="date"
              required
              value={form.expiryDate}
              onChange={e => setForm({...form,expiryDate:e.target.value})}
              InputLabelProps={{shrink:true}}
              inputProps={{ min: new Date().toISOString().slice(0,10) }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={close}>Cancel</Button>
          <Button variant="contained" onClick={save} disabled={!form.name.trim() || form.quantity < 0 || !form.expiryDate}>
            Save medicine
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
