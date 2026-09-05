const mongoose = require("mongoose");
const User = require("./src/models/user");
const Connection = require("./src/models/connections");
const ConnectionRequest = require("./src/models/connectionRequest");

async function run() {
    await mongoose.connect("mongodb+srv://Vineet_Chandel:MONGO_vineet1234@first-db.pavdvuh.mongodb.net/CodeSarthi");
    console.log("Connected");
    
    // Find a user who has connections/requests
    const request = await ConnectionRequest.findOne({});
    if (!request) {
        console.log("No requests found in DB.");
        process.exit(0);
    }
    
    const userId = request.requesterId;
    console.log("Testing with User ID:", userId);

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

    const excludedObjectIds = Array.from(excludedIds).map(id => new mongoose.Types.ObjectId(id));
    console.log("Excluded IDs:", excludedObjectIds.length);

    // Test pipeline
    const pipeline = [];
    if (excludedObjectIds.length > 0) {
        pipeline.push({ $match: { _id: { $nin: excludedObjectIds } } });
    }
    pipeline.push({ $limit: 10 });

    const developers = await User.aggregate(pipeline);
    console.log("Found developers:", developers.length);
    
    const intersection = developers.filter(d => excludedIds.has(d._id.toString()));
    console.log("Are there any excluded devs in the result? ", intersection.length > 0 ? "YES (FAIL)" : "NO (PASS)");
    
    process.exit(0);
}
run().catch(console.error);
