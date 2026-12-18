import dotenv from 'dotenv';
dotenv.config()

import { db_connect } from './db/db.js';
import { app } from './app.js';


db_connect().then(() => {
    app.listen(process.env.PORT, () => {
        console.log(`Server is running on http://localhost:${process.env.PORT}`)
    })
}).catch((err) => {
    console.log("connection failed!")
})