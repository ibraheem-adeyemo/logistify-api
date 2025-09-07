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
  {
    pickupLocation: "Ikeja, Lagos",
    dropoffLocation: "Yaba, Lagos",
    packageDetails: "Books",
    recipientName: "Tunde",
    recipientPhone: "08123456789",
    price: 1500,
    images: [
      "https://images.pexels.com/photos/590493/pexels-photo-590493.jpeg",
      "https://cdn.pixabay.com/photo/2015/09/05/20/02/reading-925589_1280.jpg"
    ]
  },
  {
    pickupLocation: "Lekki, Lagos",
    dropoffLocation: "Victoria Island, Lagos",
    packageDetails: "Laptop",
    recipientName: "Ngozi",
    recipientPhone: "08098765432",
    price: 2500,
    images: [
      "https://images.pexels.com/photos/18105/pexels-photo.jpg"
    ]
  },
  {
    pickupLocation: "Surulere, Lagos",
    dropoffLocation: "Ajah, Lagos",
    packageDetails: "Shoes",
    recipientName: "Emeka",
    recipientPhone: "08111222333",
    price: 1200,
    images: [
      "https://images.pexels.com/photos/267320/pexels-photo-267320.jpeg",
      "https://cdn.pixabay.com/photo/2016/11/29/09/32/adult-1868750_1280.jpg",
      "https://images.pexels.com/photos/298863/pexels-photo-298863.jpeg"
    ]
  },
  {
    pickupLocation: "Maryland, Lagos",
    dropoffLocation: "Ikeja, Lagos",
    packageDetails: "Clothes",
    recipientName: "Bola",
    recipientPhone: "08033445566",
    price: 1800,
    images: [
      "https://images.pexels.com/photos/2983464/pexels-photo-2983464.jpeg"
    ]
  },
  {
    pickupLocation: "Oshodi, Lagos",
    dropoffLocation: "Iyana Ipaja, Lagos",
    packageDetails: "Groceries",
    recipientName: "Chidi",
    recipientPhone: "08122334455",
    price: 900,
    images: [
      "https://images.pexels.com/photos/264636/pexels-photo-264636.jpeg",
      "https://cdn.pixabay.com/photo/2017/01/20/15/06/vegetables-1995056_1280.jpg"
    ]
  },
  {
    pickupLocation: "Yaba, Lagos",
    dropoffLocation: "Surulere, Lagos",
    packageDetails: "Phone",
    recipientName: "Amina",
    recipientPhone: "08055667788",
    price: 2000,
    images: [
      "https://images.pexels.com/photos/1092671/pexels-photo-1092671.jpeg"
    ]
  },
  {
    pickupLocation: "Ikeja, Lagos",
    dropoffLocation: "Lekki, Lagos",
    packageDetails: "Tablet",
    recipientName: "Segun",
    recipientPhone: "08133445566",
    price: 3000,
    images: [
      "https://images.pexels.com/photos/35550/ipad-tablet-technology-touch.jpg",
      "https://cdn.pixabay.com/photo/2014/12/27/15/40/tablet-582919_1280.jpg",
      "https://images.pexels.com/photos/461077/pexels-photo-461077.jpeg",
      "https://cdn.pixabay.com/photo/2016/11/29/09/16/adult-1868750_1280.jpg"
    ]
  },
  {
    pickupLocation: "Ajah, Lagos",
    dropoffLocation: "Victoria Island, Lagos",
    packageDetails: "Perfume",
    recipientName: "Funmi",
    recipientPhone: "08099887766",
    price: 1700,
    images: [
      "https://images.pexels.com/photos/965989/pexels-photo-965989.jpeg"
    ]
  },
  {
    pickupLocation: "Yaba, Lagos",
    dropoffLocation: "Oshodi, Lagos",
    packageDetails: "Camera",
    recipientName: "Kunle",
    recipientPhone: "08144556677",
    price: 2200,
    images: [
      "https://images.pexels.com/photos/51383/photographer-tourist-camera-photograph-51383.jpeg",
      "https://cdn.pixabay.com/photo/2016/03/27/19/40/camera-1284085_1280.jpg"
    ]
  },
  {
    pickupLocation: "Ikeja, Lagos",
    dropoffLocation: "Maryland, Lagos",
    packageDetails: "Gift",
    recipientName: "Ada",
    recipientPhone: "08066778899",
    price: 1100,
    images: [
      "https://images.pexels.com/photos/1303086/pexels-photo-1303086.jpeg"
    ]
  }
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
      driver: drivers[idx % drivers.length]?._id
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