import User from "../models/user.model.js";

// Get all users (admin only)
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({})
      .select("-password") // Exclude password field
      .sort({ createdAt: -1 }); // Sort by newest first

    return res.status(200).json(users);
  } catch (error) {
    console.error("GET ALL USERS ERROR:", error);
    return res.status(500).json({ message: "Failed to fetch users" });
  }
};

// Get user by ID (admin only)
export const getUserById = async (req, res) => {
  try {
    const  id  = req.params.id;
    const user = await User.findById(id).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json(user);
  } catch (error) {
    console.error("GET USER BY ID ERROR:", error);
    return res.status(500).json({ message: "Failed to fetch user" });
  }
};


