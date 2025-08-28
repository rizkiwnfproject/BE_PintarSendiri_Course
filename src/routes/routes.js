import express from 'express'
import globalRoutes from './globalRoutes.js'
import authRoutes from './authRoutes.js'
import paymentRoutes from './paymentRoutes.js'
import courseRoutes from './courseRoutes.js'
import studentRoutes from './studentRoutes.js'
import overviewRoutes from './overviewRoutes.js'

const router = express.Router()

router.use(globalRoutes)
router.use(paymentRoutes)
router.use(authRoutes)
router.use(courseRoutes)
router.use(studentRoutes)
router.use(overviewRoutes)

export default router
