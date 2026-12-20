import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { parsePreferences } from '../utils/preferences.js';
import { syncAchievements } from '../services/achievementStats.js';
import { syncPacks } from '../services/packs.js';
import { calculateLevel } from '../services/gamification.js';

function signToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

export async function register(req, res, next) {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ code: 'missingFields', message: 'username, email and password are required' });
    }

    const exists = await User.findOne({ $or: [{ email }, { username }] });
    if (exists) {
      return res.status(409).json({ code: 'accountTaken', message: 'Email or username already in use' });
    }

    // Display preferences chosen before signing up (optional; bad values
    // are just dropped rather than failing the registration).
    const { prefs } = parsePreferences(req.body.preferences);
    const user = await User.create({ username, email, password, preferences: prefs });
    const token = signToken(user._id);
    res.status(201).json({ token, user: user.toPublicJSON() });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ code: 'missingFields', message: 'email and password are required' });
    }

    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ code: 'invalidCredentials', message: 'Invalid credentials' });
    }

    const token = signToken(user._id);
    res.json({ token, user: user.toPublicJSON() });
  } catch (err) {
    next(err);
  }
}

// Also unlocks any achievement the user now qualifies for (app load is the
// one request every visit makes). A failure there never blocks the login.
// The achievement and pack checks run together (2026-12-02; one after the
// other they were most of this request's ~300 ms). Each award is its own
// guarded update, so neither can pay twice; only the level both set from
// their own read of the XP is put right afterwards when both paid.
export async function getMe(req, res) {
  const startXP = req.user.totalXP || 0;
  const [ach, packs] = await Promise.all([
    syncAchievements(req.user).catch(err => { console.error('achievement sync failed', err); return null; }),
    syncPacks(req.user).catch(err => { console.error('pack sync failed', err); return null; }),
  ]);
  const newAchievements = ach?.newAchievements ?? [];
  const newPacks = packs?.newPacks ?? [];
  let achievementProgress = ach?.progress ?? packs?.progress ?? null;
  // Both paid: one level-up moment, from the level before the first of them.
  if (ach?.progress && packs?.progress) {
    try {
      const fresh = await User.findById(req.user._id, 'totalXP').lean();
      const levelInfo = calculateLevel(fresh.totalXP);
      await User.updateOne({ _id: req.user._id }, { $set: { explorerLevel: levelInfo.level } });
      req.user.totalXP = fresh.totalXP;
      req.user.explorerLevel = levelInfo.level;
      achievementProgress = { levelBefore: calculateLevel(startXP).level, levelInfo, totalXP: fresh.totalXP };
    } catch (err) {
      console.error('level fix-up failed', err);
    }
  }
  res.json({ user: req.user.toPublicJSON(), newAchievements, achievementProgress, newPacks });
}
