import { Mission } from "../models/mission.model.js";
import { User } from "../models/user.model.js";
import { apiResponse } from "../utils/ApiResponse.js";
import mongoose from "mongoose";
import { asyncHandler } from "../utils/asyncHandler.js";
import { getISTStartOfDay } from "../utils/dateHelper.js";

const addMission = asyncHandler(async (req, res) => {
    const { title, content, category, repetition, skillType } = req.body

    if ([title, content, category, repetition, skillType].some(feild => !feild || !feild.trim())) {
        return res.status(400).json({ message: "All feilds are required and not be empty." })
    }

    const mission = await Mission.create({
        user: req.user?._id,
        title,
        content,
        category,
        repetition,
        skillType
    })

    res.status(201).json(
        new apiResponse(201, mission, "Mission added successfully.")
    )
}
)

const getAllMission = asyncHandler(async (req, res) => {
    const missions = await Mission.find({ user: req.user?._id })

    if (!missions.length) {
        return res.status(200).json(new apiResponse(200, [], "There is no mission."))
    }

    res.status(200).json(
        new apiResponse(200, missions, "Mission fetched successfully.")
    )
}
)

const getMission = asyncHandler(async (req, res) => {

    const user = await User.findById(req.user?._id)

    if (!user) {
        return res.status(404).json({ message: "User not found." });
    }

    const todayStart = getISTStartOfDay()

    const dailyMissions = await Mission.find(
        {
            user: user._id,
            repetition: "daily",
            lastResetDate: { $lt: todayStart }
        }
    )

    if (dailyMissions.length > 0) {

        let skipDailyMission = 0

        dailyMissions.forEach((mission) => {

            const lastActiveDay = getISTStartOfDay(new Date(mission.lastResetDate))

            const dayPassed = Math.round((todayStart - lastActiveDay) / (1000 * 60 * 60 * 24))

            if (mission.status === "Pending") {
                skipDailyMission += dayPassed
            } else if (mission.status === "Complete") {
                skipDailyMission += (dayPassed - 1)
            }
        })

        if (skipDailyMission > 0) {
            user.skippedMission += skipDailyMission
        }

        await Mission.updateMany(
            {
                user: user._id,
                repetition: "daily",
                lastResetDate: { $lt: todayStart }
            },
            {
                $set: {
                    status: "Pending",
                    lastResetDate: new Date()
                }
            }
        )
    }

    const overDueOnceMission = await Mission.find(
        {
            user: user._id,
            repetition: "once",
            status: "Pending",
            dueDate: { $lt: todayStart }
        }
    )

    if (overDueOnceMission.length > 0) {
        user.skippedMission += overDueOnceMission.length

        await Mission.updateMany(
            {
                user: user._id,
                repetition: "once",
                status: "Pending",
                dueDate: { $lt: todayStart }
            },
            {
                $set: { status: "Skip" }
            }
        )
    }

    if (user.isModified("skippedMission")) {
        await user.save({ validateBeforeSave: false })
    }

    const activeMissions = await Mission.find(
        {
            user: user._id,
            $or: [
                { repetition: "daily" },
                { repetition: "once", status: "Pending", dueDate: { $gte: todayStart } },
                { repetition: "once", status: "Complete", completedAt: { $gte: todayStart } }]
        }
    )

    return res.status(200).json(
        new apiResponse(
            200,
            {
                missions: activeMissions,
                skippedMission: user.skippedMission
            },
            "Today's missions fetched successfully."
        )
    );
}
)

const updateMission = asyncHandler(async (req, res) => {
    const { missionId } = req.params

    const { title, content, category, repetition, skillType } = req.body

    if ([title, content, category, repetition, skillType].some(feild => !feild || !feild.trim())) {
        return res.status(400).json({ message: "All feilds are required and not be empty." })
    }

    if (!mongoose.isValidObjectId(missionId)) {
        return res.status(400).json({ message: "Invaild ID." })
    }

    const editedMission = await Mission.findOneAndUpdate(
        {
            user: req.user?._id,
            _id: missionId
        },
        {
            $set: {
                title,
                content,
                category,
                repetition,
                skillType
            }
        },
        { new: true }
    )

    if (!editedMission) {
        return res.status(404).json({ message: "Mission not found or unauthorized." });
    }

    res.status(200)
        .json(new apiResponse(200, editedMission, "Mission updated successfully."))

}
)

const completeMission = asyncHandler(async (req, res) => {
    const { missionId } = req.params

    if (!mongoose.isValidObjectId(missionId)) {
        return res.status(400).json({ message: "Invalid Id" })
    }

    const mission = await Mission.findOne({
        user: req.user?._id,
        _id: missionId
    })

    if (!mission) {
        return res.status(404).json({ message: "Mission not found or unauthorized" })
    }

    if (!(mission.status === "Pending")) {
        return res.status(400).json({ message: `Cannot complete mission because it is already marked as ${mission.status}.` })
    }

    mission.status = "Complete"
    mission.completedAt = new Date()

    await mission.save({ validateBeforeSave: false })

    const user = await User.findById(req.user?._id)

    user.totalXP += mission.xpReward
    user.totalMission += 1
    user.skills[mission.skillType] += mission.xpReward

    if (mission.category === "Workout") {
        user.workoutMission += 1
    }

    while (user.totalXP >= user.xpForLevelUp) {
        user.level += 1
        user.xpForLevelUp += Math.round(user.xpForLevelUp * (25 / 100))
    }

    const todayStart = getISTStartOfDay()

    if (!user.lastCompleteDate) {
        user.streak = 1
        user.todayXP = mission.xpReward
    } else {
        const last = getISTStartOfDay(new Date(user.lastCompleteDate))

        const diffInDays = Math.round((todayStart - last) / (1000 * 60 * 60 * 24))

        if (diffInDays === 1) {
            user.streak += 1
            user.todayXP = mission.xpReward
        } else if (diffInDays > 1) {
            user.streak = 1
            user.todayXP = mission.xpReward
        } else if (diffInDays === 0) {
            user.todayXP += mission.xpReward
        }
    }

    user.lastCompleteDate = new Date()

    await user.save({ validateBeforeSave: false })

    return res.status(200).json(new apiResponse(200, {
        mission, user: {
            level: user.level,
            totalXP: user.totalXP,
            todayXP: user.todayXP,
            xpForLevelUp: user.xpForLevelUp,
            streak: user.streak,
            skills: user.skills,
            totalMission: user.totalMission,
            workoutMission: user.workoutMission
        }
    }, "Mission completed successfully!"))
}
)

const deleteMission = asyncHandler(async (req, res) => {
    const { missionId } = req.params

    if (!mongoose.isValidObjectId(missionId)) {
        return res.status(400).json({ message: "Invaild ID." })
    }

    const deleted = await Mission.findOneAndDelete({
        _id: missionId,
        user: req.user?._id
    })

    if (!deleted) {
        return res.status(404).json({ message: "Mission not found or unauthorized." });
    }

    return res.status(200).json(new apiResponse(200, {}, "Mission deleted successfully."));

}
)


export { addMission, getAllMission, getMission, updateMission, completeMission, deleteMission }







