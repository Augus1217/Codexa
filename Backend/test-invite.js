const axios = require('axios');
async function test() {
  try {
    const res = await axios.get('http://localhost:8000/api/teams/invite/invalid-code');
    console.log('SUCCESS:', res.status, res.data);
  } catch (err) {
    console.log('ERROR:', err.response?.status, err.response?.data);
  }
}
test();
