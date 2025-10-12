import { useEffect, useState } from 'react';
import { Box, Card, CardContent, Chip, Grid, Typography } from '@mui/material';
import { io } from 'socket.io-client';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

type Props = { fileId: string };

type PageState = {
  pageIndex: number;
  classification: 'Valid' | 'Invalid' | 'Unreadable' | 'Duplicate' | 'Pending';
  imageBase64?: string;
  qrText?: string | null;
};

export default function ProgressList({ fileId }: Props) {
  const [pages, setPages] = useState<PageState[]>([]);

  useEffect(() => {
    const socket = io(API_URL, { transports: ['websocket'] });
    socket.on('pageProcessed', (p: any) => {
      if (p.fileId !== fileId) return;
      setPages((prev) => {
        const next = [...prev];
        const idx = next.findIndex((x) => x.pageIndex === p.pageIndex);
        const entry = { pageIndex: p.pageIndex, classification: p.classification, imageBase64: p.imageBase64, qrText: p.qrText } as PageState;
        if (idx >= 0) next[idx] = entry; else next.push(entry);
        return next.sort((a, b) => a.pageIndex - b.pageIndex);
      });
    });
    socket.on('done', (p: any) => { if (p.fileId === fileId) socket.disconnect(); });
    return () => { socket.disconnect(); };
  }, [fileId]);

  if (pages.length === 0) return null;

  return (
    <Box mt={2}>
      <Grid container spacing={2}>
        {pages.map((p) => (
          <Grid item xs={12} md={6} lg={4} key={p.pageIndex}>
            <Card>
              {p.imageBase64 ? <img src={p.imageBase64} alt={`Page ${p.pageIndex + 1}`} style={{ width: '100%', height: 200, objectFit: 'cover' }} /> : null}
              <CardContent>
                <Typography variant="subtitle1">Page {p.pageIndex + 1}</Typography>
                <Chip label={p.classification} color={
                  p.classification === 'Valid' ? 'success' :
                  p.classification === 'Invalid' ? 'warning' :
                  p.classification === 'Duplicate' ? 'info' : 'default'
                } />
                {p.qrText ? <Typography variant="body2" mt={1}>{p.qrText}</Typography> : null}
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}


