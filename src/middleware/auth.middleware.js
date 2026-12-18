import jwt from 'jsonwebtoken'
import { User } from '../models/user.model'

const verifyJwt = async (req, res, next) => {
    try {
        const token = req.cookies?.accessToken
    
        if (!token) {
            res.status(401).json({ message: "Invalid Access token" })
        }
    
        const decodedToken = await jwt.verify(token, process.env.ACCESS_TOKEN_SECRET)
    
        if (!decodedToken) {
            res.status(401).json({ message: "Invalid Access token" })
        }
    
        const user = await User.findById(decodedToken?._id).select(
            "-password -refreshToken"
        )
    
        if (!user) {
            res.status(401).json({ message: "Invalid Access token" })
        }
    
        req.user = user
    
        next()
    } catch (error) {
        console.log(error)
    }
}

export {verifyJwt}