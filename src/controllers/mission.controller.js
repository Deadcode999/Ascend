import { use } from "bcrypt/promises.js";
import { Mission } from "../models/mission.model.js";
import { User } from "../models/user.model.js";
import { apiResponse } from "../utils/ApiResponse.js";
import mongoose from "mongoose";

const addMission = async (req, res) => {
    const { title, content, categeory, repetition, skillType } = req.body

    if ([title, content, categeory, repetition, skillType].some(feild => !feild || !feild.trim())) {
        return res.status(400).json({ message: "All feild are required and not be empty." })
    }

    const mission = await Mission.create({
        user: req.user?._id,
        title,
        content,
        categeory,
        repetition,
        skillType
    })

    res.status(200).json(
        new apiResponse(200, mission, "Mission added successfully.")
    )
}

const getAllMission = async (req, res) => {
    const missions = await Mission.find({ user: req.user?._id })

    if (!missions.length) {
        return res.status(200).json(new apiResponse(200, [], "There is no mission."))
    }

    res.status(200).json(
        new apiResponse(200, missions, "Mission fetched successfully.")
    )
}

const getMission = async () => {

}

const updateMission = async (req, res) => {
    const { missionId } = req.params

    const { title, content, category, repetition, skillType } = req.body

    if ([title, content, category, repetition, skillType].some(feild => !feild || !feild.trim())) {
        return res.status(400).json({ message: "All feild are required and not be empty." })
    }

    if (!mongoose.isValidObjectId(missionId)) {
        return res.status(400).json({ message: "Invaild id." })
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

const completeMission = async (req, res) => {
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
        return res.status(400).json({ message: "Mission already completed." })
    }

    mission.status = "Complete"
    mission.completedAt = new Date()

    await mission.save()

    const user = await User.findById(req.user?._id)

    user.totalXP += mission.xpReward
    user.skills[mission.skillType] += mission.xpReward


    while (user.totalXP >= user.xpForLevelUp) {
        user.level += 1
        user.xpForLevelUp += Math.round(user.xpForLevelUp * (25 / 100))
    }

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    if (!user.lastCompleteDate) {
        user.streak = 1
    } else {
        const last = new Date(user.lastCompleteDate)
        last.setHours(0, 0, 0, 0)

        const diffInDays = Math.round((today - last) / (1000 * 60 * 60 * 24))

        if (diffInDays === 1) {
            user.streak += 1
        } else if (diffInDays > 1) {
            user.streak = 1
        }
    }

    user.lastCompleteDate = new Date()
    await user.save()


    return res.status(200).json(new apiResponse(200, {
        mission, user: {
            level: user.level,
            totalXP: user.totalXP,
            xpForLevelUp: user.xpForLevelUp,
            streak: user.streak,
            skills: user.skills
        }
    }, "Mission completed successfully!"))

}

export { addMission, getAllMission, getMission, updateMission, completeMission }







