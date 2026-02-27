import mongoose from 'mongoose'

const ActivityLogSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true
        },
        action: {
            type: String,
            required: true,
            trim: true
        },
        tone: {
            type: String,
            enum: ['positive', 'negative'],
            required: true,
            default: 'positive'
        },
        entityType: {
            type: String,
            enum: ['todo', 'user'],
            required: true
        },
        entityId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true
        },
        metadata: {
            type: mongoose.Schema.Types.Mixed,
            default: {}
        }
    },
    { timestamps: true }
)

if (process.env.NODE_ENV !== 'production' && mongoose.models.ActivityLog) {
    mongoose.deleteModel('ActivityLog')
}

export default mongoose.models.ActivityLog || mongoose.model('ActivityLog', ActivityLogSchema)
