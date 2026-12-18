import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';

const uploadOnCloudinary = async (localFilePath) => {
    cloudinary.config({
        cloud_name: `${process.env.CLOUDNAME}`,
        api_key: `${process.env.CLOUDINARY_API_KEY}`,
        api_secret: `${process.env.CLOUDINARY_API_SECRET}`, 
    });

    try {
        if (!localFilePath) return null;

        const response = await cloudinary.uploader.upload(localFilePath, { resource_type: 'auto' })
        console.log("Image uploaded successfully")
        fs.unlink(localFilePath)
        return response.url

    } catch (error) {
        console.log(`Failed to upload image! ${error}`)
        fs.unlink(localFilePath)
    }
}

export {uploadOnCloudinary}