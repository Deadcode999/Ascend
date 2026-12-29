import { Router } from "express";
import { verifyJwt } from "../middleware/auth.middleware.js";
import {
    addMission,
    completeMission,
    deleteMission,
    getAllMission,
    getMission,
    updateMission
} from "../controllers/mission.controller.js";

const router = Router()

router.route("/addMission").post(verifyJwt, addMission)
router.route("/").get(verifyJwt, getMission)
router.route("/getAllMission").get(verifyJwt, getAllMission)
router.route("/update/:missionId").patch(verifyJwt, updateMission)
router.route("/completeMission/:missionId").patch(verifyJwt, completeMission)
router.route("/delete/:missionId").delete(verifyJwt, deleteMission)



export default router 