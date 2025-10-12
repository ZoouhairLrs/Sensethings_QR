import { useRouter } from 'next/router';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { Box, Typography } from '@mui/material';
import ResultsTable from '../../components/ResultsTable';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

async function fetchResults(fileId: string) {
  const { data } = await axios.get(`${API_URL}/api/results`, { params: { fileId } });
  return data as any[];
}

export default function ResultsPage() {
  const router = useRouter();
  const fileId = router.query.fileId as string;
  const { data, refetch } = useQuery({
    queryKey: ['results', fileId],
    queryFn: () => fetchResults(fileId),
    enabled: !!fileId,
  });

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Results for {fileId}
      </Typography>
      <ResultsTable rows={data || []} onRefresh={refetch} />
    </Box>
  );
}


