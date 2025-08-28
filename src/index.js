import express from "express"
import dotenv from 'dotenv'
import cors from 'cors'
import bodyParser from 'body-parser'

import routes from './routes/routes.js'
import connectDB from "./utils/database.js"


const app = express()

dotenv.config()

connectDB()

const port = 3000

app.use(cors())
app.use(bodyParser.json())
app.use(express.static('public'))

app.get('/', (req, res) => {
    res.json({ text: 'Hallo Ini Backend Course Pintar Sendiri' })
})

app.use('/api', routes)

app.listen(port, () => {
    console.log('App Running in Port : ', port, 'localhost:3000')
})