import e from 'express'
import cookieParser from 'cookie-parser'
import cors from 'cors'

const app = e()

app.use(cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true
}))

app.use(e.urlencoded({ extended: true }))
app.use(e.json())
app.use(cookieParser())

import userRouter from "./routes/user.route.js"
import missionRouter from "./routes/mission.route.js"

app.use("/api/v1/user", userRouter)
app.use("/api/v1/mission", missionRouter)

export { app }
