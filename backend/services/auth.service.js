import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';

const SALT_ROUNDS = 12;

export function toPublicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

function signToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn },
  );
}

export async function registerUser({ name, email, password, role }) {
  const existingUser = await User.exists({ email });
  if (existingUser) {
    throw new AppError(409, 'Există deja un cont cu acest email.');
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  let user;
  try {
    user = await User.create({
      name,
      email,
      passwordHash,
      role,
    });
  } catch (error) {
    if (error?.code === 11000) {
      throw new AppError(409, 'Există deja un cont cu acest email.');
    }
    throw error;
  }

  return {
    token: signToken(user),
    user: toPublicUser(user),
  };
}

export async function loginUser({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');

  if (!user) {
    throw new AppError(401, 'Email sau parolă incorectă.');
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatches) {
    throw new AppError(401, 'Email sau parolă incorectă.');
  }

  return {
    token: signToken(user),
    user: toPublicUser(user),
  };
}

export async function getCurrentUser(userId) {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError(401, 'Sesiunea nu mai este validă.');
  }

  return toPublicUser(user);
}
