import mongoose from "mongoose"

const TodoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    completed: {
      type: Boolean,
      default: false,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    deleted: {
      type: Boolean,
      default: false, // soft delete
    },
  },
  { timestamps: true }
)

export default mongoose.models.Todo ||
  mongoose.model("Todo", TodoSchema)