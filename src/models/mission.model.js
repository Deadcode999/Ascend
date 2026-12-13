import mongoose from "mongoose";

const missionSchema = mongoose.Schema(
    {
        Title: {
            type: String,
            required: true
        },
        content: {
            type: String,
            required: true
        },
        Categeory: {
            type: String,
            required: true
        },
        Repetition: {
            type: String,
            required: true
        },
        xp : {
            type : Number,
            default: 25
        },

    },
    { timestamps: true })


export const Mission = mongoose.model("Mission", missionSchema)