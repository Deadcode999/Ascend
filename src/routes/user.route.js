import { Router } from "express";
import { upload } from "../middleware/multer.middleware.js";
import { verifyJwt } from "../middleware/auth.middleware.js";
import {
    loginUser,
    logoutUser,
    registerUser
} from "../controllers/user.controller.js";

const router = Router()

router.route('/register').post(upload.single('avatar'), registerUser)
router.route('/login').post(verifyJwt, loginUser)
router.route('/logout').post(verifyJwt, logoutUser)


export { router }
