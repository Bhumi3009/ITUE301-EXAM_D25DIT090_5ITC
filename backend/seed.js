// Run once: npm run seed
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

const hubs = [
  { name: 'Ahmedabad Central Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
  { name: 'Mumbai Andheri Hub', city: 'Mumbai', pincode: '400053', isOperational: true },
  { name: 'Delhi North Hub', city: 'Delhi', pincode: '110007', isOperational: true },
  { name: 'Surat Closed Hub', city: 'Surat', pincode: '395003', isOperational: false },
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);

  for (const h of hubs) {
    await Hub.findOneAndUpdate({ name: h.name }, h, { upsert: true, new: true });
  }

  const users = [
    { name: 'Agent One', email: 'agent@swiftparcel.com', password: 'Agent@123', role: 'agent', phone: '9000000001' },
    { name: 'Demo Customer', email: 'customer@swiftparcel.com', password: 'Customer@123', role: 'customer', phone: '9000000002' },
  ];
  for (const u of users) {
    const exists = await Customer.findOne({ email: u.email });
    if (!exists) {
      await Customer.create({ ...u, password: await bcrypt.hash(u.password, 10) });
    }
  }

  console.log('Seed done: 4 hubs (1 non-operational), agent@swiftparcel.com / Agent@123, customer@swiftparcel.com / Customer@123');
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
