import { useState } from 'react';
import { Box, Button, Typography, LinearProgress, Alert } from '@mui/material';
import UploadForm from '../components/UploadForm';
import ProgressList from '../components/ProgressList';

export default function Home() {
  const [fileId, setFileId] = useState<string | null>(null);
  const [progress, setProgress] = useState<{ processedPages: number; totalPages: number }>({ processedPages: 0, totalPages: 0 });

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        SenseThings QR Validator
      </Typography>
      <UploadForm
        onUploaded={(resp) => {
          setFileId(resp.fileId);
          setProgress({ processedPages: 0, totalPages: resp.totalPages || 0 });
        }}
        onProgress={(p) => setProgress({ processedPages: p.processedPages, totalPages: p.totalPages })}
      />

      {fileId ? (
        <Box mt={3}>
          <Alert severity="info">File ID: {fileId}</Alert>
          <Box mt={2}>
            <LinearProgress variant="determinate" value={progress.totalPages ? (progress.processedPages / progress.totalPages) * 100 : 0} />
            <Typography variant="body2" mt={1}>
              {progress.processedPages} / {progress.totalPages} pages processed
            </Typography>
          </Box>
          <ProgressList fileId={fileId} />
          <Box mt={2}>
            <Button href={`/results/${fileId}`} variant="contained">View Results</Button>
          </Box>
        </Box>
      ) : null}
    </Box>
  );
}


