import { Router } from "express";
import { upload } from "../middleware/multer.middleware.js";

const router = Router()

router.route('/register').post(upload.single('avatar'),)


export { router }
