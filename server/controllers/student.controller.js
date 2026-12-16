// Owner: Dev C (ג)

import User from "../models/User.js";
import Program from "../models/Program.js";

// TODO: Body: { joinCode }. Published programs only.
// Wrong code -> 404. Already joined -> 409.
export async function joinProgram(req, res) {
  res.status(501).json({ message: "TODO (Dev C): joinProgram" });
}

// TODO: Returns courses, summary, progress by skill and the recommended skill,
// only for the logged-in student. Uses services/progress.js.
export async function getDashboard(req, res) {
  res.status(501).json({ message: "TODO (Dev C): getDashboard" });
}
