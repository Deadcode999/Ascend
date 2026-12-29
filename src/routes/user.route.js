import { Router } from "express";
import { upload } from "../middleware/multer.middleware.js";
import { verifyJwt } from "../middleware/auth.middleware.js";
import {
    getCurrentUser,
    loginUser,
    logoutUser,
    registerUser
} from "../controllers/user.controller.js";

const router = Router()

router.route('/register').post(upload.single('avatar'), registerUser)
router.route('/login').post(loginUser)
router.route('/logout').post(verifyJwt, logoutUser)
router.route('/current-user').get(verifyJwt, getCurrentUser)



export default router