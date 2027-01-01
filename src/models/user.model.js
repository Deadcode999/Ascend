import mongoose from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const userSchema = mongoose.Schema(
    {
        name: {
            type: String,
            required: true
        },
        username: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
        },
        password: {
            type: String,
            required: true
        },
        avatar: {
            type: String,
        },
        totalMission: {
            type: Number,
            default: 0
        },
        level: {
            type: Number,
            default: 0
        },
        xpForLevelUp: {
            type: Number,
            default: 100
        },
        totalXP: {
            type: Number,
            default: 0
        },
        todayXP: {
            type: Number,
            default: 0
        },
        streak: {
            type: Number,
            default: 0
        },
        skippedMission: {
            type: Number,
            default: 0
        },
        lastCompleteDate: {
            type: Date,
            default: null
        },
        skills: {
            knowledge: { type: Number, default: 0 },
            discipline: { type: Number, default: 0 },
            strength: { type: Number, default: 0 },
            focus: { type: Number, default: 0 }
        },
        workoutMission: {
            type: Number,
            default: 0
        },        
        refreshToken: {
            type: String
        }

    },
    { timestamps: true })

userSchema.pre("save", async function () {
    if (!this.isModified("password")) return

    this.password = await bcrypt.hash(this.password, 10)
})

userSchema.methods.isPasswordCorrect = async function (password) {
    return await bcrypt.compare(password, this.password)
}

userSchema.methods.generateAccessToken = function () {
    return jwt.sign(
        {
            _id: this._id
        },
        process.env.ACCESS_TOKEN_SECRET,
        { expiresIn: process.env.ACCESS_TOKEN_EXPIRY })
}

userSchema.methods.generateRefreshToken = function () {
    return jwt.sign(
        {
            _id: this._id
        },
        process.env.REFRESH_TOKEN_SECRET,
        { expiresIn: process.env.REFRESH_TOKEN_EXPIRY })
}

export const User = mongoose.model("User", userSchema)           