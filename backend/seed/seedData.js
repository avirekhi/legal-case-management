/**
 * Seed script - populates the database with sample data for testing.
 * Run with: npm run seed
 * WARNING: This clears existing data in Users, Clients, Lawyers, Cases, Hearings collections.
 */
const dotenv = require("dotenv");
const connectDB = require("../config/db");
const User = require("../models/User");
const Client = require("../models/Client");
const Lawyer = require("../models/Lawyer");
const Case = require("../models/Case");
const Hearing = require("../models/Hearing");

dotenv.config();

const seed = async () => {
  try {
    await connectDB();

    console.log("Clearing existing data...");
    await Promise.all([
      User.deleteMany(),
      Client.deleteMany(),
      Lawyer.deleteMany(),
      Case.deleteMany(),
      Hearing.deleteMany(),
    ]);

    console.log("Creating users...");
    await User.create([
      {
        name: "Admin User",
        email: "admin@lawfirm.com",
        password: "admin123",
        role: "admin",
      },
      {
        name: "Staff User",
        email: "staff@lawfirm.com",
        password: "staff123",
        role: "staff",
      },
    ]);

    console.log("Creating clients...");
    const clients = await Client.create([
      {
        name: "Rohan Mehta",
        email: "rohan.mehta@example.com",
        phone: "9811122334",
        address: "45 Green Park, New Delhi",
        occupation: "Business Owner",
        notes: "Long-term client, property disputes.",
      },
      {
        name: "Priya Sharma",
        email: "priya.sharma@example.com",
        phone: "9822334455",
        address: "12 Vasant Vihar, New Delhi",
        occupation: "Software Engineer",
        notes: "Referred by Rohan Mehta.",
      },
      {
        name: "Amit Verma Enterprises",
        email: "contact@amitverma.co",
        phone: "9833445566",
        address: "8 Nehru Place, New Delhi",
        occupation: "Corporate",
        notes: "Handles multiple contract disputes.",
      },
      {
        name: "Sunita Rao",
        email: "sunita.rao@example.com",
        phone: "9844556677",
        address: "22 Saket, New Delhi",
        occupation: "Teacher",
        notes: "Family law matter.",
      },
    ]);

    console.log("Creating lawyers...");
    const lawyers = await Lawyer.create([
      {
        name: "Adv. Karan Malhotra",
        email: "karan.malhotra@lawfirm.com",
        phone: "9900011122",
        specialization: "Criminal Law",
        barCouncilId: "D/1234/2010",
        experienceYears: 14,
        status: "Active",
      },
      {
        name: "Adv. Neha Kapoor",
        email: "neha.kapoor@lawfirm.com",
        phone: "9900022233",
        specialization: "Corporate Law",
        barCouncilId: "D/2345/2012",
        experienceYears: 11,
        status: "Active",
      },
      {
        name: "Adv. Sanjay Gupta",
        email: "sanjay.gupta@lawfirm.com",
        phone: "9900033344",
        specialization: "Family Law",
        barCouncilId: "D/3456/2008",
        experienceYears: 16,
        status: "Active",
      },
      {
        name: "Adv. Ritika Singh",
        email: "ritika.singh@lawfirm.com",
        phone: "9900044455",
        specialization: "Property & Real Estate Law",
        barCouncilId: "D/4567/2015",
        experienceYears: 8,
        status: "Active",
      },
    ]);

    console.log("Creating cases...");
    const cases = await Case.create([
      {
        caseNumber: "CASE-2026-001",
        title: "Mehta vs. Delhi Development Authority",
        caseType: "Property",
        description: "Dispute regarding land allotment and possession rights.",
        client: clients[0]._id,
        lawyer: lawyers[3]._id,
        status: "In Progress",
        courtName: "Delhi High Court",
        filingDate: new Date("2026-02-10"),
        documents: [
          {
            documentName: "Sale Deed Copy",
            description: "Original registered sale deed of the disputed property.",
          },
          {
            documentName: "DDA Allotment Letter",
            description: "Copy of allotment letter issued by DDA in 2015.",
          },
        ],
      },
      {
        caseNumber: "CASE-2026-002",
        title: "State vs. Unknown (FIR 234/2026)",
        caseType: "Criminal",
        description: "Criminal defense representation for theft allegation.",
        client: clients[1]._id,
        lawyer: lawyers[0]._id,
        status: "Pending",
        courtName: "Tis Hazari Court",
        filingDate: new Date("2026-05-02"),
        documents: [
          {
            documentName: "FIR Copy",
            description: "First Information Report filed at local police station.",
          },
        ],
      },
      {
        caseNumber: "CASE-2026-003",
        title: "Amit Verma Enterprises vs. Global Supplies Ltd.",
        caseType: "Contract Dispute",
        description: "Breach of supply contract and recovery of damages.",
        client: clients[2]._id,
        lawyer: lawyers[1]._id,
        status: "In Progress",
        courtName: "Delhi District Court, Saket",
        filingDate: new Date("2026-03-18"),
        documents: [
          {
            documentName: "Supply Agreement",
            description: "Signed contract between both parties dated 2024.",
          },
          {
            documentName: "Legal Notice",
            description: "Notice sent to Global Supplies Ltd. for breach.",
          },
        ],
      },
      {
        caseNumber: "CASE-2026-004",
        title: "Rao vs. Rao (Divorce Petition)",
        caseType: "Family",
        description: "Mutual consent divorce petition and alimony settlement.",
        client: clients[3]._id,
        lawyer: lawyers[2]._id,
        status: "Closed",
        courtName: "Family Court, Saket",
        filingDate: new Date("2025-11-20"),
        documents: [
          {
            documentName: "Marriage Certificate",
            description: "Registered marriage certificate.",
          },
          {
            documentName: "Settlement Agreement",
            description: "Mutually agreed settlement terms.",
          },
        ],
      },
      {
        caseNumber: "CASE-2026-005",
        title: "Mehta Family Property Partition",
        caseType: "Property",
        description: "Partition suit among family members for ancestral property.",
        client: clients[0]._id,
        lawyer: lawyers[3]._id,
        status: "Pending",
        courtName: "Delhi High Court",
        filingDate: new Date("2026-06-05"),
        documents: [],
      },
    ]);

    console.log("Creating hearings...");
    const today = new Date();
    const addDays = (date, days) => {
      const d = new Date(date);
      d.setDate(d.getDate() + days);
      return d;
    };

    await Hearing.create([
      {
        case: cases[0]._id,
        hearingDate: addDays(today, 5),
        hearingTime: "10:30 AM",
        courtRoom: "Court Room 4",
        judge: "Hon. Justice A.K. Sinha",
        purpose: "Arguments on possession rights",
        status: "Scheduled",
      },
      {
        case: cases[1]._id,
        hearingDate: addDays(today, 2),
        hearingTime: "11:00 AM",
        courtRoom: "Court Room 12",
        judge: "Hon. Judge R. Bhatia",
        purpose: "Bail hearing",
        status: "Scheduled",
      },
      {
        case: cases[2]._id,
        hearingDate: addDays(today, 10),
        hearingTime: "2:00 PM",
        courtRoom: "Court Room 7",
        judge: "Hon. Judge S. Menon",
        purpose: "Evidence submission",
        status: "Scheduled",
      },
      {
        case: cases[2]._id,
        hearingDate: addDays(today, -15),
        hearingTime: "10:00 AM",
        courtRoom: "Court Room 7",
        judge: "Hon. Judge S. Menon",
        purpose: "First hearing / case admission",
        status: "Completed",
        remarks: "Case admitted, next date scheduled.",
      },
      {
        case: cases[4]._id,
        hearingDate: addDays(today, 20),
        hearingTime: "9:30 AM",
        courtRoom: "Court Room 4",
        judge: "Hon. Justice A.K. Sinha",
        purpose: "Preliminary hearing",
        status: "Scheduled",
      },
    ]);

    console.log("\n✅ Seed data inserted successfully!\n");
    console.log("Login credentials:");
    console.log("  Admin -> admin@lawfirm.com / admin123");
    console.log("  Staff -> staff@lawfirm.com / staff123\n");

    process.exit(0);
  } catch (error) {
    console.error("Error seeding data:", error);
    process.exit(1);
  }
};

seed();
