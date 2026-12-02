
const User = require("../models/user");

// ==================================
// 1. CREATE USER - POST
// ==================================

const createUser = async (req, res) => {
    try {
        const { name, email, age } = req.body;

        // Check required fields
        if (!name || !email || age === undefined) {
            return res.status(400).json({
                success: false,
                message: "Name, email and age are required"
            });
        }

        // Check duplicate email
        const existingUser = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already exists"
            });
        }

        // Create user
        const user = await User.create({
            name,
            email,
            age
        });

        res.status(201).json({
            success: true,
            message: "User Created Successfully",
            data: user
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// ==================================
// 2. GET ALL USERS - GET
// ==================================

const getUsers = async (req, res) => {
    try {
        const users = await User.find().sort({
            createdAt: -1
        });

        res.status(200).json({
            success: true,
            totalUsers: users.length,
            data: users
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==================================
// 3. GET USER BY ID - GET
// ==================================

const getUserById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!/^[0-9a-fA-F]{24}$/.test(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid User ID"
            });
        }

        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User Not Found"
            });
        }

        res.status(200).json({
            success: true,
            data: user
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==================================
// 4. UPDATE USER - PUT
// ==================================

const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, age } = req.body;

        if (!/^[0-9a-fA-F]{24}$/.test(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid User ID"
            });
        }

        const updates = {};

        if (name !== undefined) updates.name = name;
        if (email !== undefined) {
            updates.email = email.trim().toLowerCase();
        }
        if (age !== undefined) updates.age = age;

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide data to update"
            });
        }

        const user = await User.findByIdAndUpdate(
            id,
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User Not Found"
            });
        }

        res.status(200).json({
            success: true,
            message: "User Updated Successfully",
            data: user
        });

    } catch (error) {
        res.status(error.code === 11000 ? 409 : 400).json({
            success: false,
            message: error.code === 11000
                ? "Email already exists"
                : error.message
        });
    }
};


// ==================================
// 5. DELETE USER - DELETE
// ==================================

const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        if (!/^[0-9a-fA-F]{24}$/.test(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid User ID"
            });
        }

        const user = await User.findByIdAndDelete(id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User Not Found"
            });
        }

        res.status(200).json({
            success: true,
            message: "User Deleted Successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==================================
// EXPORT ALL FUNCTIONS
// ==================================

module.exports = {
    createUser,
    getUsers,
    getUserById,
    updateUser,
    deleteUser
};
