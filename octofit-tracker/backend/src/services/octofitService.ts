import { Activity, Team, User, Workout } from '../models/index.js';
import mongoose from 'mongoose';

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (!input || typeof input !== 'object') {
    throw Object.assign(new Error('Valid activity data is required'), { status: 400 });
  }
  const { userId, teamId, type, minutes } = input as {
    userId?: unknown;
    teamId?: unknown;
    type?: unknown;
    minutes?: unknown;
  };
  if (
    typeof userId !== 'string' ||
    typeof teamId !== 'string' ||
    typeof type !== 'string' ||
    !type.trim() ||
    typeof minutes !== 'number' ||
    !Number.isFinite(minutes) ||
    minutes < 1 ||
    !mongoose.isValidObjectId(userId) ||
    !mongoose.isValidObjectId(teamId)
  ) {
    throw Object.assign(new Error('Invalid activity data'), { status: 400 });
  }
  const [user, team] = await Promise.all([
    User.findById(userId).lean(),
    Team.findById(teamId).lean(),
  ]);
  if (!user || !team) {
    throw Object.assign(new Error('Activity references an unknown user or team'), { status: 404 });
  }
  return Activity.create({
    user: user._id,
    team: team._id,
    type: type.trim(),
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (!input || typeof input !== 'object') {
    throw Object.assign(new Error('Team name is required'), { status: 400 });
  }
  const { name, mascot, members } = input as {
    name?: unknown;
    mascot?: unknown;
    members?: unknown;
  };
  if (typeof name !== 'string' || !name.trim()) {
    throw Object.assign(new Error('Team name is required'), { status: 400 });
  }
  if (typeof mascot !== 'string' || !mascot.trim()) {
    throw Object.assign(new Error('Team mascot is required'), { status: 400 });
  }
  const memberIds = Array.isArray(members)
    ? members.filter((member): member is string => typeof member === 'string' && mongoose.isValidObjectId(member))
    : [];
  if (Array.isArray(members) && memberIds.length !== members.length) {
    throw Object.assign(new Error('Team contains invalid member IDs'), { status: 400 });
  }
  const team = await Team.create({ name: name.trim(), mascot: mascot.trim(), members: memberIds });
  for (const memberId of memberIds) {
    await User.updateOne({ _id: memberId }, { $set: { team: team._id } });
  }
  return team;
}

export async function getLeaderboard() {
  const [teams, activities] = await Promise.all([
    Team.find().lean(),
    Activity.find().lean(),
  ]);
  const totals = new Map<string, number>();
  for (const activity of activities) {
    const teamId = activity.team.toString();
    totals.set(teamId, (totals.get(teamId) ?? 0) + activity.points);
  }
  return teams
    .map((team) => ({ teamName: team.name, totalPoints: totals.get(team._id.toString()) ?? 0 }))
    .sort((a, b) => b.totalPoints - a.totalPoints || a.teamName.localeCompare(b.teamName))
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail }).lean();
  if (!user) {
    throw Object.assign(new Error('Unknown user'), { status: 404 });
  }
  const [recentActivity, workouts] = await Promise.all([
    Activity.findOne({ user: user._id }).sort({ occurredAt: -1 }).lean(),
    Workout.find().lean(),
  ]);
  if (workouts.length === 0) return [];
  const recentType = recentActivity?.type;
  const matchingGoal = workouts.find((workout) => workout.focus === user.fitnessGoal);
  const matchingActivity = recentType
    ? workouts.find((workout) => workout.focus === recentType)
    : undefined;
  const suggestion = matchingGoal ?? matchingActivity ?? workouts[0];
  const reason = matchingGoal
    ? `Matches your ${user.fitnessGoal} fitness goal${recentType ? ` and recent ${recentType} activity` : ''}.`
    : matchingActivity
      ? `Recommended based on your recent ${recentType} activity.`
      : 'A general workout based on your recent activity.';
  return [{ ...suggestion, reason }];
}

export { User };
