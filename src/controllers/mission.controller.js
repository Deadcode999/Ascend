import { Mission } from "../models/mission.model.js";
import { apiResponse } from "../utils/ApiResponse.js";
import mongoose from "mongoose";

const addMission = async (req, res) => {
    const { title, content, category, repetition, skillType } = req.body

    if ([title, content, category, repetition, skillType].some(feild => !feild || !feild.trim())) {
        return res.status(400).json({ message: "All feild are required and not be empty." })
    }

    const mission = await Mission.create({
        user: req.user?._id,
        title,
        content,
        category,
        repetition,
        skillType
    })

    res.status(200).json(
        new apiResponse(200, mission, "Mission added successfully.")
    )
}

const getMission = async (req, res) => {
    const missions = await Mission.find({ user: req.user?._id })

    if (!missions.length) {
        return res.status(200).json(new apiResponse(200, [], "There is no mission."))
    }

    res.status(200).json(
        new apiResponse(200, missions, "Mission fetched successfully.")
    )
}

const updateMission = async (req, res) => {
    const missionId = req.params

    const { title, content, category, repetition, skillType } = req.body

    if ([title, content, category, repetition, skillType].some(feild => !feild || !feild.trim())) {
        return res.status(400).json({ message: "All feild are required and not be empty." })
    }

    if (!mongoose.isValidObjectId(missionId)) {
        return res.status(400).json({ message: "Invaild id." })
    }

    const editedMission = await Mission.findOneAndUpdate(
        {
            user: req.user,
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


export { addMission, getMission, updateMission }