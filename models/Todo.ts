import mongoose from 'mongoose'

const TodoSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true
        },
        content: {
            type: String,
            required: true,
            default: ''
        },
        visibility: {
            type: String,
            enum: ['private', 'public'],
            default: 'private',
            required: true
        },
        completed: {
            type: Boolean,
            default: false
        },
        completionVersion: {
            type: Number,
            default: 0
        },
        favorite: {
            type: Boolean,
            default: false
        },
        dueDate: {
            type: Date,
            default: null
        },
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true
        },
        deleted: {
            type: Boolean,
            default: false
        }
    },
    { timestamps: true }
)

if (process.env.NODE_ENV !== 'production' && mongoose.models.Todo) {
    mongoose.deleteModel('Todo')
}

export default mongoose.models.Todo || mongoose.model('Todo', TodoSchema)
