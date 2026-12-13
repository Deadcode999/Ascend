import mongoose from "mongoose";

const db_connect = async() => {
    try {
        const connectionInstance = await mongoose.connect(`${process.env.MONGODB_CONNECTION}`)
        console.log("Database connected successfully")
        console.log("Host:",connectionInstance.connection.host)
    } catch (error) {
        console.log("Database connection failed! :",error )
    }
}

export {db_connect}
