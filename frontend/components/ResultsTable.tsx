import { useMemo } from 'react';
import { Box, Button, Chip, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';

type Row = {
  fileId: string;
  pageIndex: number;
  qrText: string | null;
  classification: 'Valid' | 'Invalid' | 'Unreadable' | 'Duplicate';
  imageBase64: string;
  createdAt: string;
};

export default function ResultsTable({ rows, onRefresh }: { rows: Row[]; onRefresh: () => void }) {
  const csv = useMemo(() => {
    const header = ['fileId', 'pageIndex', 'classification', 'qrText', 'createdAt'];
    const lines = rows.map((r) => [r.fileId, r.pageIndex, r.classification, r.qrText ?? '', r.createdAt].join(','));
    return [header.join(','), ...lines].join('\n');
  }, [rows]);

  const download = (content: string, filename: string, type = 'text/plain') => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Box>
      <Box mb={2} display="flex" gap={1}>
        <Button variant="outlined" onClick={() => download(JSON.stringify(rows, null, 2), 'results.json', 'application/json')}>Download JSON</Button>
        <Button variant="outlined" onClick={() => download(csv, 'results.csv', 'text/csv')}>Download CSV</Button>
        <Button variant="contained" onClick={onRefresh}>Refresh</Button>
      </Box>
      <TableContainer component={Paper}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Page</TableCell>
              <TableCell>Thumbnail</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>QR Text</TableCell>
              <TableCell>Created</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.pageIndex}>
                <TableCell>{r.pageIndex + 1}</TableCell>
                <TableCell>{r.imageBase64 ? <img src={r.imageBase64} alt="thumb" style={{ width: 120 }} /> : null}</TableCell>
                <TableCell><Chip label={r.classification} color={
                  r.classification === 'Valid' ? 'success' :
                  r.classification === 'Invalid' ? 'warning' :
                  r.classification === 'Duplicate' ? 'info' : 'default'
                } /></TableCell>
                <TableCell>{r.qrText ?? ''}</TableCell>
                <TableCell>{new Date(r.createdAt).toLocaleString()}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}


