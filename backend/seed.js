import fs from "fs";
import os from "os";
import path from "path";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { User } from "./models/user.model.js";
import { Company } from "./models/company.model.js";
import { Job } from "./models/job.model.js";
import { Application } from "./models/application.model.js";

dotenv.config();
const [email, flag] = process.argv.slice(2);

// name, website domain (used for the logo)
const companyList = [
    ["Google", "google.com"], ["Microsoft", "microsoft.com"], ["Amazon", "amazon.in"], ["Meta", "meta.com"],
    ["Apple", "apple.com"], ["Netflix", "netflix.com"], ["Adobe", "adobe.com"], ["Salesforce", "salesforce.com"],
    ["Oracle", "oracle.com"], ["IBM", "ibm.com"], ["Intel", "intel.com"], ["NVIDIA", "nvidia.com"],
    ["Cisco", "cisco.com"], ["SAP", "sap.com"], ["Uber", "uber.com"], ["Airbnb", "airbnb.com"],
    ["Spotify", "spotify.com"], ["Atlassian", "atlassian.com"], ["PayPal", "paypal.com"], ["LinkedIn", "linkedin.com"],
    ["Flipkart", "flipkart.com"], ["Swiggy", "swiggy.com"], ["Zomato", "zomato.com"], ["Paytm", "paytm.com"],
    ["Razorpay", "razorpay.com"], ["PhonePe", "phonepe.com"], ["CRED", "cred.club"], ["Meesho", "meesho.com"],
    ["Zoho", "zoho.com"], ["Freshworks", "freshworks.com"], ["Infosys", "infosys.com"], ["TCS", "tcs.com"],
    ["Wipro", "wipro.com"], ["HCLTech", "hcltech.com"], ["Accenture", "accenture.com"], ["Deloitte", "deloitte.com"],
    ["Capgemini", "capgemini.com"], ["Samsung", "samsung.com"], ["Qualcomm", "qualcomm.com"], ["Ola", "olacabs.com"]
];

// group: [skills, base salary (LPA), titles]
const roleGroups = [
    ["React,JavaScript,CSS", 8, ["Frontend Developer", "React Frontend Developer", "Junior Frontend Developer", "Senior Frontend Developer", "UI Engineer", "Web Developer"]],
    ["Node.js,Express,MongoDB", 10, ["Backend Developer", "Node.js Backend Developer", "Junior Backend Developer", "Senior Backend Developer", "API Developer", "Java Backend Developer"]],
    ["React,Node.js,MongoDB", 12, ["FullStack Developer", "MERN FullStack Developer", "Junior FullStack Developer", "Senior FullStack Developer", "Next.js FullStack Developer", "Product Engineer"]],
    ["Java,DSA,SQL", 11, ["Software Engineer", "Associate Software Engineer", "Software Development Engineer", "Systems Engineer", "Platform Engineer", "Embedded Software Engineer"]],
    ["Docker,AWS,CI/CD", 14, ["DevOps Engineer", "Cloud Engineer", "Site Reliability Engineer", "Cloud Architect", "Network Engineer", "Security Engineer"]],
    ["Python,Statistics,SQL", 15, ["Data Scientist", "Machine Learning Engineer", "AI Engineer", "Data Engineer", "NLP Engineer", "Computer Vision Engineer"]],
    ["SQL,Excel,Power BI", 7, ["Data Analyst", "Business Analyst", "BI Developer", "Product Analyst", "Database Administrator", "Operations Analyst"]],
    ["Kotlin,Swift,REST APIs", 9, ["Android Developer", "iOS Developer", "Mobile App Developer", "React Native Developer", "Flutter Developer", "Game Developer"]],
    ["Testing,Selenium,JavaScript", 6, ["QA Engineer", "Automation Test Engineer", "Software Tester", "SDET", "Performance Test Engineer", "Technical Support Engineer"]],
    ["Figma,Photoshop,Illustrator", 6, ["Graphic Designer", "UI/UX Designer", "Product Designer", "Visual Designer", "Motion Designer", "UX Researcher"]]
];
const roles = roleGroups.flatMap(([skills, salary, titles]) => titles.map((title) => [title, skills, salary]));
const locations = ["Delhi NCR", "Bangalore", "Hyderabad", "Pune", "Mumbai", "Jaipur"];

try {
    await mongoose.connect(process.env.MONGO_URI);
    const recruiter = await User.findOne({ email, role: "recruiter" });
    if (!recruiter) throw new Error("No recruiter found with that email.");

    const oldJobs = await Job.find().lean();
    const oldIds = oldJobs.map((job) => job._id);
    const oldApps = await Application.find({ job: { $in: oldIds } }).lean();
    console.log(`Database: ${mongoose.connection.name}. Old jobs: ${oldJobs.length}, applications: ${oldApps.length}`);

    if (flag !== "--yes") {
        console.log("Nothing changed. Add --yes to replace them with 60 new jobs.");
    } else {
        const backup = path.join(os.homedir(), `hireboard-backup-${Date.now()}.json`);
        fs.writeFileSync(backup, JSON.stringify({ oldJobs, oldApps }, null, 2));
        console.log(`Backup saved: ${backup}`);

        const companies = [];
        for (const [name, domain] of companyList) {
            const details = {
                website: `https://${domain}`,
                logo: `https://www.google.com/s2/favicons?domain=${domain}&sz=128`
            };
            let company = await Company.findOne({ name });
            if (company) {
                company.set(details);
                await company.save();
            } else {
                company = await Company.create({ name, ...details, userId: recruiter._id, location: "India" });
            }
            companies.push(company);
        }

        // 60 different roles across 40 companies (20 companies get two)
        const jobs = roles.map(([title, skills, salary], i) => {
            const company = companies[i % companies.length];
            const level = /Senior|Architect/.test(title) ? 4 : /Junior|Associate/.test(title) ? 0 : 1 + (i % 2);
            return {
                title,
                description: `${company.name} is hiring a ${title} with skills in ${skills.split(",").join(", ")}.`,
                requirements: skills.split(","),
                salary: salary + level,
                experienceLevel: level,
                location: locations[(i + Math.floor(i / 6)) % locations.length],
                jobType: "Full Time",
                position: 1 + (i % 4),
                company: company._id,
                created_by: recruiter._id
            };
        });
        await Job.insertMany(jobs);
        await Application.deleteMany({ job: { $in: oldIds } });
        await Job.deleteMany({ _id: { $in: oldIds } });
        console.log("Done: 60 jobs added, old jobs removed.");
    }
} catch (error) {
    console.error(error.message);
} finally {
    await mongoose.disconnect();
}