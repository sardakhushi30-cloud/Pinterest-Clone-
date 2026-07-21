import { User } from "../models/userModels.js";
import { Notification } from "../models/notificationModels.js";
import bcrypt from "bcrypt";
import TryCatch from "../utils/TryCatch.js";
import generateToken from "../utils/generateToken.js";
import getDataUrl from "../utils/urlGenerator.js";
import cloudinary from "cloudinary";
import { getReceiverSocketId, io } from "../index.js";

export const registerUser = TryCatch(async (req, res) => {
  const { name, email, password } = req.body;

  let user = await User.findOne({ email });

  if (user)
    return res.status(400).json({
      message: "Already have an account with this email",
    });

  const hashPassword = await bcrypt.hash(password, 10);

  user = await User.create({
    name,
    email,
    password: hashPassword,
  });

  generateToken(user._id, res);

  res.status(201).json({
    user,
    message: "User Registered Successfully",
  });
});

export const loginUser = TryCatch(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });

  if (!user)
    return res.status(400).json({
      message: "No user found with this email",
    });

  const comparePassword = await bcrypt.compare(password, user.password);

  if (!comparePassword)
    return res.status(400).json({
      message: "Invalid password",
    });

  generateToken(user._id, res);

  res.json({
    user,
    message: "Logged in successfully",
  });
});

export const myProfile = TryCatch(async (req, res) => {
  const user = await User.findById(req.user._id).select("-password");
  res.json(user);
});

export const userProfile = TryCatch(async (req, res) => {
  const user = await User.findById(req.params.id).select("-password");
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json(user);
});

export const updateProfile = TryCatch(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) return res.status(404).json({ message: "User not found" });

  const { name, bio } = req.body;

  if (name) user.name = name;
  if (bio !== undefined) user.bio = bio;

  if (req.file) {
    const fileUrl = getDataUrl(req.file);
    if (user.userPic && user.userPic.id) {
      await cloudinary.v2.uploader.destroy(user.userPic.id).catch(() => {});
    }
    const cloud = await cloudinary.v2.uploader.upload(fileUrl.content, {
      folder: "moodnest_avatars",
    });
    user.userPic = {
      id: cloud.public_id,
      url: cloud.secure_url,
    };
  }

  await user.save();

  res.json({
    message: "Profile updated successfully",
    user,
  });
});

export const followAndUnfollowUser = TryCatch(async (req, res) => {
  const user = await User.findById(req.params.id);
  const loggedInUser = await User.findById(req.user._id);

  if (!user)
    return res.status(400).json({
      message: "No user found with this id",
    });

  if (user._id.toString() === loggedInUser._id.toString())
    return res.status(400).json({
      message: "You cannot follow yourself",
    });

  if (user.followers.includes(loggedInUser._id)) {
    const indexFollowing = loggedInUser.following.indexOf(user._id);
    const indexFollowers = user.followers.indexOf(loggedInUser._id);

    loggedInUser.following.splice(indexFollowing, 1);
    user.followers.splice(indexFollowers, 1);

    await loggedInUser.save();
    await user.save();

    res.json({
      message: "User Unfollowed",
      isFollowing: false,
    });
  } else {
    loggedInUser.following.push(user._id);
    user.followers.push(loggedInUser._id);

    await loggedInUser.save();
    await user.save();

    // Create Notification
    const notification = await Notification.create({
      recipient: user._id,
      sender: loggedInUser._id,
      type: "follow",
    });

    const receiverSocketId = getReceiverSocketId(user._id);
    if (receiverSocketId && io) {
      io.to(receiverSocketId).emit("newNotification", notification);
    }

    res.json({
      message: "User Followed",
      isFollowing: true,
    });
  }
});

export const getFollowersList = TryCatch(async (req, res) => {
  const user = await User.findById(req.params.id).populate(
    "followers",
    "name email userPic bio"
  );
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json(user.followers);
});

export const getFollowingList = TryCatch(async (req, res) => {
  const user = await User.findById(req.params.id).populate(
    "following",
    "name email userPic bio"
  );
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json(user.following);
});

export const searchUsers = TryCatch(async (req, res) => {
  const { query } = req.query;
  if (!query) return res.json([]);

  const users = await User.find({
    $or: [
      { name: { $regex: query, $options: "i" } },
      { email: { $regex: query, $options: "i" } },
    ],
  }).select("name email userPic bio followers");

  res.json(users);
});

export const getSavedPins = TryCatch(async (req, res) => {
  const user = await User.findById(req.params.id || req.user._id).populate({
    path: "savedPins.pin",
    populate: { path: "owner", select: "name userPic" },
  });

  if (!user) return res.status(404).json({ message: "User not found" });

  res.json(user.savedPins);
});

export const logOutUser = TryCatch(async (req, res) => {
  res.cookie("token", "", { maxAge: 0 });

  res.json({
    message: "Logged Out Successfully",
  });
});