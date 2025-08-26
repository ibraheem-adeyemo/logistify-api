import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protect = async (req, res, next) => {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
        try {
            token = req.headers.authorization.split(" ")[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            req.user = await User.findById(decoded.id).select("-password");
            if (!req.user) {
                return res.status(401).json({ message: "User not found" });
            }
            next();
        } catch (error) {
            res.status(401).json({ message: "Not authorized, token failed" });
        }
    } else {
        res.status(401).json({ message: "No token, not authorized" });
    }
};

export const admin = (req, res, next) => {
    if (req.user && req.user.role === "admin") {
        next();
    } else {
        res.status(403).json({ message: "Admin access required" });
    }
};

export const driver = (req, res, next) => {
    if (req.user && req.user.role === "driver") {
        next();
    } else {
        res.status(403).json({ message: "Driver access required" });
    }
};

export const customer = (req, res, next) => {
    if (req.user && req.user.role === "customer") {
        next();
    } else {
        res.status(403).json({ message: "Customer access required" });
    }
};

export const customerOrAdmin = (req, res, next) => {
    if (req.user && (req.user.role === "customer" || req.user.role === "admin")) {
        next();
    } else {
        res.status(403).json({ message: "Customer or Admin access required" });
    }
}