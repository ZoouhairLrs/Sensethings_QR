# Sensethings QR Validator

A full-stack application for uploading PDF documents and extracting/validating QR codes with real-time processing and live updates.

## 🚀 Features

- **PDF Upload**: Upload PDF documents with QR codes
- **Real-time Processing**: Live page-by-page QR code extraction and validation
- **QR Code Classification**: Automatically categorizes QR codes as Valid, Invalid, Unreadable, or Duplicate
- **Live Progress**: Real-time updates via WebSocket connections
- **Results Export**: Export results as CSV or JSON
- **Modern UI**: Clean, responsive interface built with Material-UI

## 🏗️ Architecture

- **Frontend**: Next.js 14 + React 18 + Material-UI + Socket.IO Client
- **Backend**: NestJS + TypeScript + Socket.IO
- **Database**: MongoDB with Mongoose ODM
- **PDF Processing**: pdf2pic + Jimp + jsQR for QR code extraction
- **Real-time**: Socket.IO for live updates

## 📋 Prerequisites

- Node.js 18+
- MongoDB (or Docker)
- For PDF processing: ghostscript and graphicsmagick

## 🚀 Quick Start

### Option 1: Docker (Recommended)

```bash
# Clone the repository
git clone <repository-url>
cd sensethings-qr-validator

# Start all services
docker compose up --build

# Access the application
# Frontend: http://localhost:3001
# Backend API: http://localhost:3000
```

### Option 2: Local Development

```bash
# Backend
cd backend
npm install
npm run start:dev

# Frontend (in another terminal)
cd frontend
npm install
npm run dev
```

## 🔧 Environment Variables

Create `.env` files in the respective directories:

**Backend (.env):**
```
MONGO_URI=mongodb://127.0.0.1:27017/sensethings
PORT=3000
VALIDATION_REGEX=.+
```

**Frontend (.env.local):**
```
NEXT_PUBLIC_API_URL=http://localhost:3000
```

## 📡 API Endpoints

### Backend API
- `POST /api/upload` - Upload PDF file (multipart form-data)
- `GET /api/results?fileId=<id>` - Get processing results
- `GET /api/status?fileId=<id>` - Get processing status

### WebSocket Events
- `progress` - Processing progress updates
- `pageProcessed` - Individual page completion
- `done` - Processing completion

## 🗂️ Project Structure

```
sensethings-qr-validator/
├── backend/                 # NestJS API server
│   ├── src/
│   │   ├── qr/            # QR processing module
│   │   ├── sockets/       # WebSocket module
│   │   └── main.ts        # Application entry point
│   ├── Dockerfile
│   └── package.json
├── frontend/               # Next.js React app
│   ├── components/        # React components
│   ├── pages/            # Next.js pages
│   └── package.json
├── docker-compose.yml     # Docker orchestration
└── README.md
```

## 🔍 QR Code Classification

The system automatically classifies QR codes into four categories:

- **Valid**: QR code decoded and matches validation regex
- **Invalid**: QR code decoded but doesn't match validation regex
- **Unreadable**: QR code could not be decoded
- **Duplicate**: QR code text already exists for the same file

## 🛠️ Development

### Prerequisites for PDF Processing
On Ubuntu/Debian:
```bash
sudo apt-get update && sudo apt-get install -y ghostscript graphicsmagick
```

### Running Tests
```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

### Building for Production
```bash
# Backend
cd backend
npm run build
npm run start:prod

# Frontend
cd frontend
npm run build
npm run start
```

## 📊 Database Schema

### QRResult Collection
```typescript
{
  fileId: string;           // Unique file identifier
  pageIndex: number;        // Page number in PDF
  qrText: string | null;    // Decoded QR code text
  classification: 'Valid' | 'Invalid' | 'Unreadable' | 'Duplicate';
  imageBase64: string;      // Base64 encoded page image
  createdAt: Date;          // Processing timestamp
}
```

## 🔧 Configuration

### Validation Rules
- **Unreadable**: No QR code could be decoded from the page
- **Duplicate**: QR code text already exists for the same fileId
- **Valid**: QR code matches the `VALIDATION_REGEX` pattern
- **Invalid**: QR code decoded but doesn't match the regex

### Custom Validation
Modify the `VALIDATION_REGEX` environment variable to customize validation rules:
- Default: `.+` (accepts any non-empty string)
- Example: `^[A-Z0-9]{10}$` (10-character alphanumeric codes)

## 🐳 Docker Details

The Docker setup includes:
- **Backend**: Custom image with ghostscript and graphicsmagick pre-installed
- **Frontend**: Node.js 18 with volume mounting for development
- **MongoDB**: Official MongoDB 7 image with persistent storage

## 📝 Notes & Limitations

- PDF processing requires ghostscript and graphicsmagick
- Low-resolution PDFs may fail to decode QR codes
- Duplicate detection uses unique partial index on `(qrText, fileId)`
- Maximum file size: 25MB (configurable)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is part of a technical assignment for Sensethings.

---

**Built with ❤️ using Next.js, NestJS, MongoDB, and Socket.IO**