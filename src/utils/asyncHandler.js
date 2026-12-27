
const asyncHandler = (requestHandler) => {
    return async (req, res, next) => {
        try {
            await requestHandler(req, res, next)
        } catch (error) {
            res.status(500).json({
                success: false,
                message: "Internal Server Error"
            });
        }
    }

}

export {asyncHandler}