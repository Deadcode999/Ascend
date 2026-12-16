import mongoose from "mongoose";

const missionSchema = mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "users"
        },
        title: {
            type: String,
            required: true
        },
        content: {
            type: String,
            required: true
        },
        categeory: {
            type: String,
            enum: ["Workout", "Learning", "Personal"],
            required: true
        },
        repetition: {
            type: String,
            enum: ["Once", "daily"],
            required: true
        },
        xpReward: {
            type: Number,
            default: 25
        },
        skillType: {
            type: String,
            enum: ["Discipline", "Knowledge", "Strength", "Focus"],
            default: "Discipline"
        },
        status: {
            type: String,
            enum: ["Pending", "Complete"],
            default: "Pending"
        },
        dueDate: {
            type: Date,
            default: Date.now
        },
        completedAt: {
            type: Date
        }
    },
    { timestamps: true })


export const Mission = mongoose.model("Mission", missionSchema)