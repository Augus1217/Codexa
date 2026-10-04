const mongoose = require('mongoose');
const ArchitectureAnalysis = require('./src/models/architectureAnalysis');
const uri = 'mongodb+srv://Vineet_Chandel:MONGO_vineet1234@first-db.pavdvuh.mongodb.net/CodeSarthi';

async function test() {
  try {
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
      
      console.log('Sample App:', JSON.stringify(analysis.architecture?.applications?.[0], null, 2));
      console.log('Sample Rel:', JSON.stringify(analysis.architecture?.relationships?.[0], null, 2));
    }
    
    await mongoose.disconnect();
  } catch (err) {
    console.error(err);
  }
}
test();
