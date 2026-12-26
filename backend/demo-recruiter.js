// Turns the recruiter who owns the jobs into the demo recruiter login.
// Preview:  node demo-recruiter.js
// Apply:    node demo-recruiter.js --yes
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { User } from "./models/user.model.js";
import { Job } from "./models/job.model.js";

dotenv.config();

try {
    await mongoose.connect(process.env.MONGO_URI);
    const owners = await Job.aggregate([{ $group: { _id: "$created_by", jobs: { $sum: 1 } } }, { $sort: { jobs: -1 } }]);
    if (!owners.length) throw new Error("No jobs found.");

    const user = await User.findOne({ _id: owners[0]._id, role: "recruiter" });
    if (!user) throw new Error("The owner of the jobs is not a recruiter account.");
    console.log(`Recruiter: ${user.email}, jobs: ${owners[0].jobs}`);

    if (process.argv[2] !== "--yes") {
        console.log("Nothing changed. Add --yes to make this the demo recruiter.");
    } else {
        user.email = "demo.recruiter@gmail.com";
        user.password = await bcrypt.hash("demo@1234", 10);
        await user.save();
        console.log("Done. Login: demo.recruiter@gmail.com / demo@1234");
    }
} catch (error) {
    console.error(error.message);
} finally {
    await mongoose.disconnect();
}