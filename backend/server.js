require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
require('./listeners/notificationListener'); // register event listener once

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => console.log(`SwiftParcel API running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });
