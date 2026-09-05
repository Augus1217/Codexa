const User = require("../models/user");
const Project = require("../models/project");

/**
 * Get community metrics
 */
exports.getExploreMetrics = async (req, res) => {
    try {
        const totalDevelopers = await User.countDocuments();
        const totalProjects = await Project.countDocuments();
        const publicProjects = await Project.countDocuments({ visibility: 'public' });
        
        // Active this month (Users updated in last 30 days)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const activeDevelopers = await User.countDocuments({ updatedAt: { $gte: thirtyDaysAgo } });

        res.status(200).json({
            success: true,
            data: {
                totalDevelopers,
                totalProjects,
                publicProjects,
                activeDevelopers
            }
        });
    } catch (error) {
        console.error("Error in getExploreMetrics:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
};

/**
 * Get public projects
 */
exports.getPublicProjects = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const projects = await Project.find({ visibility: 'public' })
            .populate('createdBy', 'firstName lastName username photoUrl skills')
            .sort({ updatedAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean();

        res.status(200).json({
            success: true,
            data: projects
        });
    } catch (error) {
        console.error("Error in getPublicProjects:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
};

/**
 * Base aggregation pipeline for developers with builder score
 */
const getDeveloperAggregationPipeline = () => [
    {
        $lookup: {
            from: "projects",
            localField: "_id",
            foreignField: "createdBy",
            as: "ownedProjects"
        }
    },
    {
        $lookup: {
            from: "teammembers", // Verify exact collection name, mongoose usually lowercases and pluralizes -> teammembers
            localField: "_id",
            foreignField: "userId",
            as: "teamMemberships"
        }
    },
    {
        $addFields: {
            totalProjectsCount: { $size: "$ownedProjects" },
            publicProjectsCount: {
                $size: {
                    $filter: {
                        input: "$ownedProjects",
                        as: "p",
                        cond: { $eq: ["$$p.visibility", "public"] }
                    }
                }
            },
            completedProjectsCount: {
                $size: {
                    $filter: {
                        input: "$ownedProjects",
                        as: "p",
                        cond: { $eq: ["$$p.status", "completed"] }
                    }
                }
            },
            contributionsCount: { $size: "$teamMemberships" },
            
            daysSinceLastUpdate: {
                $dateDiff: {
                    startDate: "$updatedAt",
                    endDate: new Date(),
                    unit: "day"
                }
            },
            daysSinceCreation: {
                $dateDiff: {
                    startDate: "$createdAt",
                    endDate: new Date(),
                    unit: "day"
                }
            }
        }
    },
    {
        $addFields: {
            // Cap raw counts to prevent quantity dominating quality (Anti-gaming Rule 1)
            rawProjectScore: {
                $add: [
                    { $multiply: [ { $min: ["$totalProjectsCount", 20] }, 1.25 ] }, // Max 25 (Project creation)
                    { $multiply: [ { $min: ["$completedProjectsCount", 10] }, 2.0 ] }, // Max 20 (Completion matters)
                    { $multiply: [ { $min: ["$publicProjectsCount", 15] }, 1.0 ] },   // Max 15 (Public showcase)
                    { $multiply: [ { $min: ["$contributionsCount", 15] }, 1.0 ] },    // Max 15 (Contributions)
                ]
            },
            
            // Recent activity score (Max 15 points) - Time decay
            // Formula: max(0, 15 - daysSinceLastUpdate/4)
            recentActivityScore: {
                $max: [
                    0,
                    { $subtract: [ 15, { $divide: [ { $min: ["$daysSinceLastUpdate", 60] }, 4 ] } ] }
                ]
            },

            // Consistency Score (Max 10 points)
            // If they've been on the platform for > 30 days and have > 1 project, they get 10 points.
            consistencyScore: {
                $cond: [
                    { $and: [
                        { $gt: ["$totalProjectsCount", 1] },
                        { $gt: ["$daysSinceCreation", 30] }
                    ]},
                    10,
                    0
                ]
            },

            hasPhoto: { 
                $cond: [
                    { $and: [
                        { $ne: ["$photoUrl.url", null] }, 
                        { $ne: ["$photoUrl.url", "https://geographyandyou.com/images/user-profile.png"] }
                    ]}, 
                    5, 
                    0
                ] 
            }
        }
    },
    {
        $addFields: {
            builderScore: {
                $round: [
                    {
                        $add: [
                            "$rawProjectScore",
                            "$recentActivityScore",
                            "$consistencyScore",
                            "$hasPhoto"
                        ]
                    },
                    0
                ]
            }
        }
    },
    {
        $project: {
            password: 0,
            termsAccepted: 0,
            ownedProjects: 0, 
            teamMemberships: 0 
        }
    }
];

/**
 * Get Developers (Discover)
 */
exports.getExploreDevelopers = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 12;
        const skip = (page - 1) * limit;

        const mongoose = require("mongoose");
        const Connection = require("../models/connections");
        const ConnectionRequest = require("../models/connectionRequest");
        
        let excludedObjectIds = [];
        
        if (req.user && req.user._id) {
            const userId = req.user._id;
            
            const connections = await Connection.find({
                $or: [{ requesterId: userId }, { receiverId: userId }]
            });
            
            const requests = await ConnectionRequest.find({
                $or: [{ requesterId: userId }, { receiverId: userId }]
            });

            const excludedIds = new Set([userId.toString()]);
            
            connections.forEach(c => {
                if (c.requesterId) excludedIds.add(c.requesterId.toString());
                if (c.receiverId) excludedIds.add(c.receiverId.toString());
            });
            
            requests.forEach(r => {
                if (r.requesterId) excludedIds.add(r.requesterId.toString());
                if (r.receiverId) excludedIds.add(r.receiverId.toString());
            });

            excludedObjectIds = Array.from(excludedIds).map(id => new mongoose.Types.ObjectId(id));
        }

        const pipeline = [];
        
        if (excludedObjectIds.length > 0) {
            pipeline.push({ $match: { _id: { $nin: excludedObjectIds } } });
        }
        
        pipeline.push(
            ...getDeveloperAggregationPipeline(),
            { $sort: { createdAt: -1 } },
            { $skip: skip },
            { $limit: limit }
        );

        const developers = await User.aggregate(pipeline);

        res.status(200).json({
            success: true,
            data: developers
        });
    } catch (error) {
        console.error("Error in getExploreDevelopers:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
};

/**
 * Get Leaderboard (Top Builders)
 */
exports.getLeaderboard = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 10;
        const pipeline = [
            ...getDeveloperAggregationPipeline(),
            { $sort: { builderScore: -1 } },
            { $limit: limit }
        ];

        const developers = await User.aggregate(pipeline);

        res.status(200).json({
            success: true,
            data: developers
        });
    } catch (error) {
        console.error("Error in getLeaderboard:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
};

/**
 * Global Search
 */
exports.globalSearch = async (req, res) => {
    try {
        const query = req.query.q || '';
        if (!query.trim()) {
            return res.status(200).json({ success: true, data: { developers: [], projects: [] } });
        }

        const regex = new RegExp(query, 'i');

        // Search Projects (Public Only)
        const projects = await Project.find({
            visibility: 'public',
            $or: [
                { title: regex },
                { description: regex }
            ]
        })
        .populate('createdBy', 'firstName lastName username photoUrl')
        .sort({ updatedAt: -1 })
        .limit(10)
        .lean();

        // Get excluded IDs for developers
        const mongoose = require("mongoose");
        const Connection = require("../models/connections");
        const ConnectionRequest = require("../models/connectionRequest");
        
        let excludedObjectIds = [];
        
        if (req.user && req.user._id) {
            const userId = req.user._id;
            
            const connections = await Connection.find({
                $or: [{ requesterId: userId }, { receiverId: userId }]
            });
            
            const requests = await ConnectionRequest.find({
                $or: [{ requesterId: userId }, { receiverId: userId }]
            });

            const excludedIds = new Set([userId.toString()]);
            
            connections.forEach(c => {
                if (c.requesterId) excludedIds.add(c.requesterId.toString());
                if (c.receiverId) excludedIds.add(c.receiverId.toString());
            });
            
            requests.forEach(r => {
                if (r.requesterId) excludedIds.add(r.requesterId.toString());
                if (r.receiverId) excludedIds.add(r.receiverId.toString());
            });

            excludedObjectIds = Array.from(excludedIds).map(id => new mongoose.Types.ObjectId(id));
        }

        const matchStage = {
            $match: {
                $or: [
                    { firstName: regex },
                    { lastName: regex },
                    { username: regex },
                    { profession: regex },
                    { "skills.name": regex }
                ]
            }
        };

        if (excludedObjectIds.length > 0) {
            matchStage.$match._id = { $nin: excludedObjectIds };
        }

        // Search Developers with Aggregation
        const devPipeline = [
            matchStage,
            ...getDeveloperAggregationPipeline(),
            { $sort: { builderScore: -1 } },
            { $limit: 10 }
        ];
        const developers = await User.aggregate(devPipeline);

        res.status(200).json({
            success: true,
            data: {
                developers,
                projects
            }
        });
    } catch (error) {
        console.error("Error in globalSearch:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
};
