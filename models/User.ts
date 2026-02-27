import mongoose from 'mongoose'

const UserSchema = new mongoose.Schema(
    {
        name: String,
        email: { type: String, unique: true },
        image: String,
        followers: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User',
                default: []
            }
        ],
        following: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User',
                default: []
            }
        ]
    },
    { timestamps: true }
)

export default mongoose.models.User || mongoose.model('User', UserSchema)
