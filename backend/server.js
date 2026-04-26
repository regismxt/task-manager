import express from 'express'
import mongoose from 'mongoose'
import cors from 'cors'
import dotenv from 'dotenv'
import taskRoutes from './src/routes/taskRoutes.js'

dotenv.config()
const app = express()

app.use(cors())
app.use(express.json())
app.use('/api/tasks', taskRoutes)

mongoose.connect(process.env.MONGO_URI)
  .then(() => app.listen(3001, () => console.log('Server on :3001')))
  .catch(err => console.error(err))