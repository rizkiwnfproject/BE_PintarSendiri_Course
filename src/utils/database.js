import mongoose from "mongoose";

export default function connectDB() {
    const DATABASE_URL = process.env.DATABASE_URL ?? "Database Gagal Diambil"

    try {
        mongoose.connect(DATABASE_URL)
    } catch (error) {
        console.log(error)
        process.exit(1)
    }

    const dbConnection = mongoose.connection

    dbConnection.once('open', (_) => {
        console.log(`Database Connect ${DATABASE_URL}`);
    })
    dbConnection.on('error', (err) => {
        console.log(`Database Error ${err}`);
    })
}