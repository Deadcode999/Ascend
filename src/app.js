import e from 'express'
import cookieParser from 'cookie-parser'
import cors from 'cors'

const app = e()

app.use(cors({origin : process.env.CORS_ORIGIN}))

app.use(e.urlencoded({extended:true}))
app.use(e.json())
app.use(cookieParser())



export {app}
