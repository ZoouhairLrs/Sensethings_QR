import { useRef, useState, useEffect } from 'react';
import { Box, Button, Paper, Typography } from '@mui/material';
import axios from 'axios';
import { io, Socket } from 'socket.io-client';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

type Props = {
  onUploaded: (resp: { fileId: string; totalPages?: number }) => void;
  onProgress?: (p: { processedPages: number; totalPages: number }) => void;
};

export default function UploadForm({ onUploaded, onProgress }: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [localFileId, setLocalFileId] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      socket?.disconnect();
    };
  }, [socket]);

  const handleUpload = async () => {
    const file = inputRef.current?.files?.[0];
    if (!file) return;
    const form = new FormData();
    form.append('file', file);
    const { data } = await axios.post(`${API_URL}/api/upload`, form, { headers: { 'Content-Type': 'multipart/form-data' } });
    onUploaded(data);
    setLocalFileId(data.fileId);
    const s = io(API_URL, { transports: ['websocket'] });
    s.on('progress', (payload) => {
      if (payload.fileId === data.fileId) onProgress?.(payload);
    });
    s.on('done', (payload) => {
      if (payload.fileId === data.fileId) {
        s.disconnect();
      }
    });
    setSocket(s);
  };

  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Typography variant="h6" gutterBottom>Upload PDF with QR codes</Typography>
      <Box display="flex" gap={2} alignItems="center">
        <input ref={inputRef} type="file" accept="application/pdf" />
        <Button variant="contained" onClick={handleUpload}>Upload</Button>
      </Box>
    </Paper>
  );
}


