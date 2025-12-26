import express from "express"
import multer from "multer"
import cors from "cors"
import fs from "fs"
import path from "path"
import QRCode from "qrcode"
import { v4 as uuid } from "uuid"

const app = express()
const PORT = 3000

app.use(cors())

// Ensure uploads folder exists
const uploadDir = "./uploads"
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir)
}

// Multer config
const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname)
    cb(null, uuid() + ext)
  }
})

const upload = multer({ storage })

// 1️⃣ Upload image
app.post("/upload", upload.single("image"), async (req, res) => {
  const fileName = req.file.filename
  const downloadUrl = `http://localhost:${PORT}/download/${fileName}`

  const qr = await QRCode.toDataURL(downloadUrl);

  res.json({
    qr
  })
})

// 2️⃣ Download once & delete
app.get("/download/:file", (req, res) => {
  const filePath = path.join(uploadDir, req.params.file)

  if (!fs.existsSync(filePath)) {
    return res.status(404).send("File not found")
  }

  res.download(filePath, () => {
    fs.unlinkSync(filePath) // delete after download
  })
})

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`)
})
