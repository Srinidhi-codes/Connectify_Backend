import { publishToQueue } from "../config/rabbitMq.js";
import { redisClient } from "../index.js";
import { APIError, asyncHandler } from "../middleware/errorHandlerMiddleware.js";
import { generateToken } from "../utils/generateToken.js";
import { User } from "../model/index.js";
import { AuthenticatedRequest } from "../middleware/isAuthMiddleware.js";
import cloudinary from "../config/clodinary.js";

export const loginUser = asyncHandler(async(req,res) =>{
    const {email} = req.body
    // const rateLimitKey = `otp:ratelimit:${email}`;
    // const rateLimit = await redisClient.get(rateLimitKey);
    // if(rateLimit){
    //     res.status(429).json({
    //         message: "Too many requests. Please wait before requesting new OTP"
    //     });
    //     return;
    // }

    // const otp = Math.floor(100000 + Math.random() * 90000).toString()
    // await redisClient.set(`otp:${email}`, otp,{EX: 300});
    // await redisClient.set(rateLimitKey, "1", { EX: 60 });
    // const message = {
    //     to: email,
    //     subject: "Your OTP code:",
    //     body: `Your OTP is: ${otp}. It is valid for 5 minutes.`
    // }
    // await publishToQueue("send-otp",message)
    res.status(200).json({
        message: "OTP send to your email."
    })
})

export const verifyUser = asyncHandler(async(req,res) => {
    const {email, otp: enteredOtp} = req.body;
    if(!email || !enteredOtp){
        throw new APIError("Email and OTP Required", 400)
    }
    // const storedOtp = await redisClient.get(`otp:${email}`)
    const storedOtp = "123456"
    if(!storedOtp || storedOtp !== enteredOtp){
        throw new APIError("Invalid or Expired OTP",400)
    }
    await redisClient.del(`otp:${email}`)

    let user = await User.findOne({email})

    if(!user){
        const name = email.slice(0,8)
        user = await User.create({name,email})
    }

    const token = generateToken(user)

    res.json({
        message:"User verified",
        user,
        token
    })
})

export const myProfile = asyncHandler(async(req:AuthenticatedRequest,res) => {
    const user = req.user
    res.json(user)
})

export const updateProfile = asyncHandler(
  async (req: AuthenticatedRequest, res) => {
    const userId = req.user?._id;
    const { name, email, status } = req.body;
    const imageFile = req.file;

    if (!userId) {
      throw new APIError("Unauthorized", 401);
    }

    const user = await User.findById(userId);
    if (!user) {
      throw new APIError("User not found", 404);
    }

    if (!name && !email && !status && !imageFile) {
      throw new APIError(
        "At least one field (name, email, status, image) is required",
        400
      );
    }

    if (name) {
      user.name = name.trim();
    }

    if (email && email !== user.email) {
      const emailExists = await User.findOne({ email });
      if (emailExists) {
        throw new APIError("Email already in use", 400);
      }

      user.email = email.toLowerCase();
      user.isEmailVerified = false;
    }

    if (status) {
      user.status = status.trim();
    }

    if (imageFile) {
      if (user.image?.publicId) {
        await cloudinary.uploader.destroy(user.image.publicId);
      }

      user.image = {
        url: imageFile.path,
        publicId: imageFile.filename,
      };
    }

    user.lastSeen = new Date(); // ⭐ recommended

    await user.save();

    const token = generateToken(user);

    res.status(200).json({
      message: "Profile updated successfully",
      user,
      token,
    });
  }
);


export const getAllUsers = asyncHandler(async (req: AuthenticatedRequest, res) => {
  const users = await User.find();

  res.json(users);
});

export const getAUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  res.json(user);
});
