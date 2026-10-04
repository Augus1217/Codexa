const axios = require('axios');

async function test() {
  try {
    // We don't have the user's cookie, but we can query the DB directly to see what the API *would* return
    const mongoose = require('mongoose');
    const ArchitectureAnalysis = require('./Backend/src/models/architectureAnalysis');
    const uri = 'mongodb+srv://Vineet_Chandel:MONGO_vineet1234@first-db.pavdvuh.mongodb.net/CodeSarthi';
    
    await mongoose.connect(uri);
    const analysis = await ArchitectureAnalysis.findOne({ status: 'completed' }).sort({ createdAt: -1 }).lean();
    
    if (!analysis) {
      console.log('No completed analysis found');
    } else {
      console.log('Found analysis:', analysis._id);
      console.log('Architecture keys:', Object.keys(analysis.architecture || {}));
      console.log('Applications:', analysis.architecture?.applications?.length);
      console.log('Databases:', analysis.architecture?.databases?.length);
      console.log('Relationships:', analysis.architecture?.relationships?.length);
      
      // Let's print out exactly what an application node looks like
      console.log('Sample App:', JSON.stringify(analysis.architecture?.applications?.[0], null, 2));
      console.log('Sample Rel:', JSON.stringify(analysis.architecture?.relationships?.[0], null, 2));
    }
    
    await mongoose.disconnect();
  } catch (err) {
    console.error(err);
  }
}
test();
