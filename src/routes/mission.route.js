import { Router } from "express";
import {
    addMission,
    getMission,
    updateMission
} from "../controllers/mission.controller";

const router = Router()

router.route("/addMission").post(addMission)
router.route("/").get(getMission)
router.route("/:missionId").patch(updateMission)



export { router }