import mongoose from "mongoose"

const categoryModel = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    // relasi one to many, diberikan array
    courses: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Course'
        }
    ]
}, { timestamps: true })

export default mongoose.model('Category', categoryModel)