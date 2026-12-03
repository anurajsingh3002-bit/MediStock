import { useEffect, useMemo, useState } from 'react';
import { Add, CheckCircle, DeleteOutline, LocalPrintshop, ReceiptLong, Search } from '@mui/icons-material';
import { Alert, Box, Button, Card, CardContent, Chip, Divider, Grid, InputAdornment, MenuItem, Stack, TextField, Typography, List } from '@mui/material';
import { api } from '../api/client';
import LoadingState from '../components/LoadingState';
import PageHeader from '../components/PageHeader';
import type { Medicine, Sale } from '../types';

type SaleLine = { medicineId: string; quantity: number; unitPrice: number; discount: number };
type Bill = { invoiceNumber: string; lines: Sale[] };

function printBill(bill: Bill) {
  const first = bill.lines[0];
  const gross = bill.lines.reduce((sum, sale) => sum + sale.unitPrice * sale.quantity, 0);
  const discount = bill.lines.reduce((sum, sale) => sum + sale.discount, 0);
  const total = bill.lines.reduce((sum, sale) => sum + sale.totalAmount, 0);

  const items = bill.lines.map(sale => `<tr><td>${sale.medicine.name}</td><td align="center">${sale.quantity}</td><td align="right">₹${sale.unitPrice.toFixed(2)}</td><td align="right">₹${sale.totalAmount.toFixed(2)}</td></tr>`).join('');

  const win = window.open('', '_blank', 'width=760,height=900');
  if (!win) return;

  win.document.write(`<html><head><title>${bill.invoiceNumber}</title><style>body{font-family:Arial,sans-serif;padding:36px;color:#182234}h1{margin:0}.muted{color:#687386}.row{display:flex;justify-content:space-between;margin:10px 0}.box{border:1px solid #d7dce5;border-radius:14px;padding:18px;margin:18px 0}.total{font-size:22px;font-weight:800}table{width:100%;border-collapse:collapse}th,td{padding:10px;border-bottom:1px solid #e2e6ec;text-align:left}</style></head><body><h1>MediStock</h1><p class="muted">Pharmacy billing receipt</p><div class="box"><div class="row"><b>Invoice</b><span>${bill.invoiceNumber}</span></div><div class="row"><b>Date</b><span>${first.saleDate}</span></div><div class="row"><b>Patient</b><span>${first.patientName || 'Walk-in patient'}</span></div><div class="row"><b>Mobile</b><span>${first.patientMobile || '—'}</span></div></div><table><tr><th>Medicine</th><th>Qty</th><th align="right">Price</th><th align="right">Total</th></tr>${items}</table><div class="box"><div class="row"><span>Gross amount</span><span>₹${gross.toFixed(2)}</span></div><div class="row"><span>Discount</span><span>- ₹${discount.toFixed(2)}</span></div><div class="row total"><span>Net amount</span><span>₹${total.toFixed(2)}</span></div></div><p class="muted">Thank you for choosing MediStock pharmacy services.</p><script>window.print()</script></body></html>`);
  win.document.close();
}

export default function SalesPage() {
  const [medicines, setMedicines] = useState<Medicine[] | null>(null);
  const [recent, setRecent] = useState<Sale[]>([]);
  const [patientName, setPatientName] = useState('');
  const [patientMobile, setPatientMobile] = useState('');
  const [search, setSearch] = useState('');
  const [lines, setLines] = useState<SaleLine[]>([{ medicineId: '', quantity: 1, unitPrice: 0, discount: 0 }]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [lastBill, setLastBill] = useState<Bill | null>(null);

  useEffect(() => {
    Promise.all([api.medicines(), api.sales()])
      .then(([m, s]) => {
        setMedicines(m);
        setRecent(s.slice(-12).reverse());
      })
      .catch(e => setError(e instanceof Error ? e.message : 'Unable to load billing'));
  }, []);

  const filteredMedicines = useMemo(
    () => (medicines ?? []).filter(m => m.quantity > 0 && m.name.toLowerCase().includes(search.toLowerCase())),
    [medicines, search]
  );

  const groupedRecent = useMemo(() => {
    const map = new Map<string, Sale[]>();

    for (const sale of recent) map.set(sale.invoiceNumber, [...(map.get(sale.invoiceNumber) ?? []), sale]);

    return [...map.values()].slice(0, 5);
  }, [recent]);

  const gross = lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
  const discount = lines.reduce((sum, line) => Math.min(Math.max(0, line.discount), line.unitPrice * line.quantity), 0);
  const total = Math.max(0, gross - discount);

  const validName = !patientName || /^[A-Za-z][A-Za-z .'-]{1,119}$/.test(patientName);
  const validMobile = !patientMobile || /^\d{10}$/.test(patientMobile);

  const validLines = lines.every((line, index) => {
    const m = medicines?.find(x => x.id === Number(line.medicineId));

    if (!m || line.quantity < 1 || line.quantity > m.quantity || line.unitPrice < 0 || line.discount < 0) return false;

    return lines.findIndex(x => x.medicineId === line.medicineId) === index;
  });

  const valid = validName && validMobile && validLines;

  const setLine = (index: number, patch: Partial<SaleLine>) =>
    setLines(current => current.map((line, i) => i === index ? { ...line, ...patch } : line));

  const addMedicine = () =>
    setLines(current => [...current, { medicineId: '', quantity: 1, unitPrice: 0, discount: 0 }]);

  const removeMedicine = (index: number) =>
    setLines(current => current.length === 1 ? current : current.filter((_, i) => i !== index));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    setBusy(true);
    setError('');
    setMessage('');

    try {
      const sales = await api.recordBatchSale({
        items: lines.map(line => ({
          medicineId: Number(line.medicineId),
          quantity: line.quantity,
          patientName: patientName.trim(),
          patientMobile,
          unitPrice: line.unitPrice,
          discount: Math.min(Math.max(0, line.discount), line.unitPrice * line.quantity)
        }))
      });

      const invoiceNumber = sales[0]?.invoiceNumber ?? '';

      setLastBill({ invoiceNumber, lines: sales });
      setRecent(current => [...sales, ...current].slice(0, 12));
      setMessage('Bill generated and inventory updated successfully.');
      setLines([{ medicineId: '', quantity: 1, unitPrice: 0, discount: 0 }]);
      setPatientName('');
      setPatientMobile('');
      setSearch('');
      api.medicines().then(setMedicines);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create bill');
    }
    finally {
      setBusy(false);
    }
  };

  if (!medicines) return <LoadingState label="Opening billing desk…" />;

  return (
    <Box className="fade-up">
      <PageHeader eyebrow="BILLING DESK" title="Create a pharmacy bill">
        <Typography color="text.secondary">
          Add one or multiple medicines to a single patient bill, calculate discounts and print a clean receipt.
        </Typography>
      </PageHeader>

      {message && <Alert icon={<CheckCircle />} severity="success" sx={{ mb: 2 }}>{message}</Alert>}
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, lg: 7 }}>
          <Card className="liquid-glass">
            <CardContent sx={{ p: { xs: 2, md: 3 } }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
                <Box>
                  <Typography variant="h6">Patient & medicines</Typography>
                  <Typography variant="body2" color="text.secondary">
                    One bill can contain multiple medicines.
                  </Typography>
                </Box>
                <ReceiptLong color="primary" />
              </Stack>

              <Box component="form" onSubmit={submit} display="grid" gap={2} noValidate>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <TextField
                      fullWidth
                      label="Patient name"
                      value={patientName}
                      onChange={e => setPatientName(e.target.value)}
                      helperText={patientName && !validName ? 'Use letters, spaces, apostrophe, dot or hyphen.' : 'Optional for walk-in billing.'}
                      error={!validName}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <TextField
                      fullWidth
                      label="Mobile number"
                      value={patientMobile}
                      onChange={e => setPatientMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      helperText={patientMobile && !validMobile ? 'Enter exactly 10 digits.' : 'Optional'}
                      error={!validMobile}
                    />
                  </Grid>
                </Grid>

                <TextField
                  fullWidth
                  label="Search medicines"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Type to filter available medicines…"
                  InputProps={{ startAdornment: <InputAdornment position="start"><Search /></InputAdornment> }}
                />

                <Stack gap={1.5}>
                  {lines.map((line, index) => {
                    const selected = medicines.find(m => m.id === Number(line.medicineId));
                    const selectedOtherIds = new Set(lines.filter((_, i) => i !== index).map(x => Number(x.medicineId)).filter(Boolean));
                    const options = filteredMedicines.filter(m => !selectedOtherIds.has(m.id) || m.id === selected?.id);
                    const lineGross = line.unitPrice * line.quantity;
                    const lineDiscount = Math.min(Math.max(0, line.discount), lineGross);

                    return (
                      <Card key={index} variant="outlined" className="liquid-glass line-item-card">
                        <CardContent sx={{ p: { xs: 1.5, md: 2 } }}>
                          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.2}>
                            <Typography fontWeight={850}>Medicine {index + 1}</Typography>
                            {lines.length > 1 && (
                              <Button color="error" size="small" startIcon={<DeleteOutline />} onClick={() => removeMedicine(index)}>
                                Remove
                              </Button>
                            )}
                          </Stack>

                          <Grid container spacing={1.5}>
                            <Grid size={{ xs: 12, md: 7 }}>
                              <TextField
                                select
                                fullWidth
                                required
                                label="Medicine"
                                value={line.medicineId}
                                onChange={e => setLine(index, { medicineId: e.target.value, quantity: 1, discount: 0 })}
                                helperText={selected ? `${selected.quantity} units available` : 'Select a medicine'}
                              >
                                {options.map(m => (
                                  <MenuItem key={m.id} value={m.id}>
                                    {m.name} — {m.quantity} available
                                  </MenuItem>
                                ))}
                              </TextField>
                            </Grid>

                            <Grid size={{ xs: 6, md: 2.5 }}>
                              <TextField
                                fullWidth
                                required
                                type="number"
                                label="Qty"
                                value={line.quantity}
                                onChange={e => setLine(index, { quantity: Number(e.target.value) })}
                                inputProps={{ min: 1, max: selected?.quantity ?? undefined }}
                                error={!!selected && (line.quantity < 1 || line.quantity > selected.quantity)}
                              />
                            </Grid>

                            <Grid size={{ xs: 6, md: 2.5 }}>
                              <TextField
                                fullWidth
                                required
                                type="number"
                                label="Price / unit"
                                value={line.unitPrice}
                                onChange={e => setLine(index, { unitPrice: Number(e.target.value) })}
                                inputProps={{ min: 0, step: '0.01' }}
                                InputProps={{ startAdornment: <InputAdornment position="start">₹</InputAdornment> }}
                              />
                            </Grid>

                            <Grid size={{ xs: 12, md: 4 }}>
                              <TextField
                                fullWidth
                                type="number"
                                label="Discount"
                                value={line.discount}
                                onChange={e => setLine(index, { discount: Number(e.target.value) })}
                                inputProps={{ min: 0, step: '0.01' }}
                                InputProps={{ startAdornment: <InputAdornment position="start">₹</InputAdornment> }}
                              />
                              <Typography variant="caption" color="text.secondary">
                                Line total: ₹{Math.max(0, lineGross - lineDiscount).toFixed(2)}
                              </Typography>
                            </Grid>
                          </Grid>
                        </CardContent>
                      </Card>
                    );
                  })}
                </Stack>

                <Button variant="outlined" startIcon={<Add />} onClick={addMedicine}>
                  Add medicine
                </Button>

                <Card variant="outlined" sx={{ borderRadius: 3, background: 'transparent' }}>
                  <CardContent>
                    <Stack direction="row" justifyContent="space-between">
                      <Typography color="text.secondary">Gross</Typography>
                      <Typography>₹{gross.toFixed(2)}</Typography>
                    </Stack>
                    <Stack direction="row" justifyContent="space-between" mt={1}>
                      <Typography color="text.secondary">Discount</Typography>
                      <Typography color="error.main">− ₹{discount.toFixed(2)}</Typography>
                    </Stack>
                    <Divider sx={{ my: 1.5 }} />
                    <Stack direction="row" justifyContent="space-between">
                      <Typography variant="h6">Total amount</Typography>
                      <Typography variant="h5" fontWeight={900} sx={{ whiteSpace: 'nowrap' }}>
                        ₹{total.toFixed(2)}
                      </Typography>
                    </Stack>
                  </CardContent>
                </Card>

                <Button type="submit" variant="contained" size="large" disabled={busy || !valid} startIcon={<ReceiptLong />}>
                  {busy ? 'Generating bill…' : `Generate bill & record ${lines.length} medicine${lines.length > 1 ? 's' : ''}`}
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, lg: 5 }}>
          <Card className="liquid-glass">
            <CardContent>
              <Typography variant="h6">Latest bill</Typography>
              <Typography variant="body2" color="text.secondary" mb={2}>
                Print this after creating a bill.
              </Typography>

              {lastBill ? (
                <>
                  <Stack gap={1}>
                    <Stack direction="row" justifyContent="space-between">
                      <Typography color="text.secondary">Invoice</Typography>
                      <Typography fontWeight={800}>{lastBill.invoiceNumber}</Typography>
                    </Stack>
                    <Stack direction="row" justifyContent="space-between">
                      <Typography color="text.secondary">Medicines</Typography>
                      <Typography fontWeight={700} textAlign="right">
                        {lastBill.lines.map(s => s.medicine.name).join(', ')}
                      </Typography>
                    </Stack>
                    <Stack direction="row" justifyContent="space-between">
                      <Typography color="text.secondary">Patient</Typography>
                      <Typography>{lastBill.lines[0].patientName || 'Walk-in patient'}</Typography>
                    </Stack>
                    <Stack direction="row" justifyContent="space-between">
                      <Typography color="text.secondary">Total</Typography>
                      <Typography variant="h6" fontWeight={900}>
                        ₹{lastBill.lines.reduce((sum, s) => sum + s.totalAmount, 0).toFixed(2)}
                      </Typography>
                    </Stack>
                    <Button variant="outlined" startIcon={<LocalPrintshop />} onClick={() => printBill(lastBill)}>
                      Print bill
                    </Button>
                  </Stack>
                </>
              ) : (
                <Box py={5} textAlign="center">
                  <ReceiptLong sx={{ fontSize: 48, color: 'text.disabled' }} />
                  <Typography color="text.secondary" mt={1}>
                    Your next receipt will appear here.
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>

          <Card className="liquid-glass" sx={{ mt: 2.5 }}>
            <CardContent>
              <Typography variant="h6">Recent bills</Typography>
              <List>
                {groupedRecent.map(group => {
                  const first = group[0];
                  const groupTotal = group.reduce((sum, s) => sum + s.totalAmount, 0);

                  return (
                    <Box key={first.invoiceNumber} py={1.2} sx={{ borderBottom: 1, borderColor: 'divider' }}>
                      <Stack direction="row" justifyContent="space-between" gap={1}>
                        <Box minWidth={0}>
                          <Typography fontWeight={800}>
                            {group.map(s => s.medicine.name).join(', ')}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {first.invoiceNumber} • {first.patientName || 'Walk-in patient'}
                          </Typography>
                        </Box>
                        <Chip size="small" label={`₹${groupTotal.toFixed(2)}`} />
                      </Stack>
                    </Box>
                  );
                })}
                {!groupedRecent.length && <Typography color="text.secondary" py={3}>No bills yet.</Typography>}
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
