import mongoose from "mongoose";

const missionSchema = mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },
        title: {
            type: String,
            required: true
        },
        content: {
            type: String,
            required: true
        },
        category: {
            type: String,
            enum: ["Workout", "Learning", "Personal"],
            required: true
        },
        repetition: {
            type: String,
            enum: ["once", "daily"],
            required: true
        },
        xpReward: {
            type: Number,
            default: 25
        },
        skillType: {
            type: String,
            enum: ["discipline", "knowledge", "strength", "focus"],
            default: "discipline"
        },
        status: {
            type: String,
            enum: ["Pending", "Complete", "Skip"],
            default: "Pending"
        },
        dueDate: {
            type: Date,
            default: Date.now
        },
        completedAt: {
            type: Date
        },
        lastResetDate: {
            type: Date,
            default: Date.now
        }
    },
    { timestamps: true })


export const Mission = mongoose.model("Mission", missionSchema)