import { User } from "../models/user.model.js"
import { uploadOnCloudinary } from "../utils/cloudinary.js"
import { apiResponse } from "../utils/ApiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"
import { getISTStartOfDay } from "../utils/dateHelper.js"

const generateTokens = async (userID) => {
    try {
        const user = await User.findById(userID)
        const accessToken = await user.generateAccessToken()
        const refreshToken = await user.generateRefreshToken()

        user.refreshToken = refreshToken
        await user.save({ validateBeforeSave: false })

        return { accessToken, refreshToken }

    } catch (error) {
        console.log(`Error While Generating Access and Refresh Token! ${error}`)
        throw error
    }
}

const registerUser = asyncHandler(async (req, res) => {
    const { name, username, email, password } = req.body

    if ([name, username, email, password].some(field => !field || !field.trim())) {
        return res.status(400).json({ message: "All feilds are required and not be empty." })
    }

    const isUserExist = await User.findOne({
        $or: [{ username: username.toLowerCase() }, { email: email.toLowerCase() }]
    })

    if (isUserExist) {
        return res.status(409).json({
            message: "User with this username or email already exists."
        })
    }

    const avatarPath = req.file?.path

    if (!avatarPath) {
        return res.status(400).json({ message: "Profile image is required." })
    }

    const avatar = await uploadOnCloudinary(avatarPath)

    if (!avatar) {
        return res.status(400).json({ message: "file is required." })
    }

    const user = await User.create({
        name: name,
        username: username.toLowerCase(),
        email: email,
        password: password,
        avatar: avatar
    })

    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken"
    )

    if (!createdUser) {
        return res.status(500).json({ message: "Something went wrong while registring user." })
    }

    res.status(201).json(
        new apiResponse(201, createdUser, "User registered successfully.")
    )
}
)

const loginUser = asyncHandler(async (req, res) => {
    const { username, password } = req.body

    if (!username || !password) {
        return res.status(400).json({ message: "All feild are required and not be empty." })
    }

    const user = await User.findOne({ username: username.toLowerCase() })

    if (!user) {
        return res.status(401).json({ message: "Invalid username or password." })
    }

    const isPasswordCorrect = await user.isPasswordCorrect(password)

    if (!isPasswordCorrect) {
        return res.status(401).json({ message: "Invalid username or password." })
    }

    const { accessToken, refreshToken } = await generateTokens(user._id)

    const loggedInUser = await User.findById(user._id).select(
        "-password -refreshToken"
    )

    const options = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax"
    }

    res.status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json(
            new apiResponse(200, loggedInUser, "User login successfully.")
        )

}
)

const logoutUser = asyncHandler(async (req, res) => {
    const user = req.user

    await User.findByIdAndUpdate(
        user?._id,
        { $unset: { refreshToken: 1 } },
        { new: true }
    )

    const options = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax"
    }

    res.status(200)
        .clearCookie("accessToken", options)
        .clearCookie("refreshToken", options)
        .json({ message: "User logout successfully" })

}
)

const getCurrentUser = asyncHandler(async (req, res) => {

    const user = await User.findById(req.user?._id).select(
        "-password -refreshToken"
    )

    if (!user) {
        return res.status(404).json({ message: "User not found." });
    }

    const todayStart = getISTStartOfDay()


    if (!user.lastCompleteDate) {
        user.streak = 0
        user.todayXP = 0
    } else {
        const last = getISTStartOfDay(new Date(user.lastCompleteDate))

        const diffInDays = Math.round((todayStart - last) / (1000 * 60 * 60 * 24))

        if (diffInDays > 1) {
            user.streak = 0
            user.todayXP = 0
        } else if (diffInDays === 1) {
            user.todayXP = 0
        }
    }


    if (user.isModified("streak") || user.isModified("todayXP")) {
        await user.save({ validateBeforeSave: false });
    }

    return res.status(200).
        json(new apiResponse(200, user, "User fetched successfully."))

}
)


export { registerUser, loginUser, logoutUser, getCurrentUser }