Backend (NestJS)
----------------

Endpoints
- POST `/api/upload` (multipart `file`) → `{ fileId, message, totalPages }`
- GET `/api/results?fileId=...`
- GET `/api/status?fileId=...`

Socket events
- `progress` → `{ fileId, pageIndex, processedPages, totalPages }`
- `pageProcessed` → `{ fileId, pageIndex, classification, qrText, imageBase64 }`
- `done` → `{ fileId }`

Run
```
npm install
npm run start:dev
```

Env
```
MONGO_URI=mongodb://127.0.0.1:27017/sensethings
PORT=3000
VALIDATION_REGEX=.+
```

Dockerfile installs: ghostscript, graphicsmagick.


