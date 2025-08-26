import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import User from "./models/User.js";
import Order from "./models/Order.js";

dotenv.config();

const users = [
  { name: "Alice Johnson", phone: "08011112222", email: "alice@example.com", password: "password123", role: "customer" },
  { name: "Bob Smith", phone: "08022223333", email: "bob@example.com", password: "password123", role: "customer" },
  { name: "Carol Williams", phone: "08033334444", email: "carol@example.com", password: "password123", role: "customer" },
  { name: "David Brown", phone: "08044445555", email: "david@example.com", password: "password123", role: "driver" },
  { name: "Eve Davis", phone: "08055556666", email: "eve@example.com", password: "password123", role: "driver" },
  { name: "Frank Miller", phone: "08066667777", email: "frank@example.com", password: "password123", role: "driver" },
  { name: "Grace Wilson", phone: "08077778888", email: "grace@example.com", password: "password123", role: "admin" },
  { name: "Henry Moore", phone: "08088889999", email: "henry@example.com", password: "password123", role: "customer" },
  { name: "Ivy Taylor", phone: "08099990000", email: "ivy@example.com", password: "password123", role: "driver" },
  { name: "Jack Anderson", phone: "08000001111", email: "jack@example.com", password: "password123", role: "customer" }
];

const ordersData = [
  { pickupLocation: "Ikeja, Lagos", dropoffLocation: "Yaba, Lagos", packageDetails: "Books", recipientName: "Tunde", recipientPhone: "08123456789", price: 1500 },
  { pickupLocation: "Lekki, Lagos", dropoffLocation: "Victoria Island, Lagos", packageDetails: "Laptop", recipientName: "Ngozi", recipientPhone: "08098765432", price: 2500 },
  { pickupLocation: "Surulere, Lagos", dropoffLocation: "Ajah, Lagos", packageDetails: "Shoes", recipientName: "Emeka", recipientPhone: "08111222333", price: 1200 },
  { pickupLocation: "Maryland, Lagos", dropoffLocation: "Ikeja, Lagos", packageDetails: "Clothes", recipientName: "Bola", recipientPhone: "08033445566", price: 1800 },
  { pickupLocation: "Oshodi, Lagos", dropoffLocation: "Iyana Ipaja, Lagos", packageDetails: "Groceries", recipientName: "Chidi", recipientPhone: "08122334455", price: 900 },
  { pickupLocation: "Yaba, Lagos", dropoffLocation: "Surulere, Lagos", packageDetails: "Phone", recipientName: "Amina", recipientPhone: "08055667788", price: 2000 },
  { pickupLocation: "Ikeja, Lagos", dropoffLocation: "Lekki, Lagos", packageDetails: "Tablet", recipientName: "Segun", recipientPhone: "08133445566", price: 3000 },
  { pickupLocation: "Ajah, Lagos", dropoffLocation: "Victoria Island, Lagos", packageDetails: "Perfume", recipientName: "Funmi", recipientPhone: "08099887766", price: 1700 },
  { pickupLocation: "Yaba, Lagos", dropoffLocation: "Oshodi, Lagos", packageDetails: "Camera", recipientName: "Kunle", recipientPhone: "08144556677", price: 2200 },
  { pickupLocation: "Ikeja, Lagos", dropoffLocation: "Maryland, Lagos", packageDetails: "Gift", recipientName: "Ada", recipientPhone: "08066778899", price: 1100 }
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");

    // Clear existing data
    await User.deleteMany();
    await Order.deleteMany();

    // Hash passwords and insert users
    const userDocs = [];
    for (const user of users) {
      const hashedPassword = await bcrypt.hash(user.password, 10);
      userDocs.push({ ...user, password: hashedPassword });
    }
    const createdUsers = await User.insertMany(userDocs);

    // Get customers and drivers
    const customers = createdUsers.filter(u => u.role === "customer");
    const drivers = createdUsers.filter(u => u.role === "driver");

    // Assign customers and drivers to orders
    const orders = ordersData.map((order, idx) => ({
      ...order,
      customer: customers[idx % customers.length]._id,
      driver: drivers[idx % drivers.length]?._id // Some orders may not have a driver if not enough drivers
    }));

    await Order.insertMany(orders);

    console.log("Database seeded!");
    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

seed();