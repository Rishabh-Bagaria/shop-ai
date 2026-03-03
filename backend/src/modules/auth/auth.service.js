import { Sequelize } from 'sequelize';
import { createUser, findUserById, findUserByUsername, updateUserProfileById } from '../users/user.repository.js';
import { comparePassword, hashPassword } from '../../utils/auth/password.js';

function sanitizeUser(user) {
  return {
    id: user.id,
    username: user.username,
    name: user.name ?? null,
    email: user.email ?? null,
    address: user.address ?? null
  };
}

export async function signup({ username, password }) {
  const passwordHash = await hashPassword(password);

  try {
    const user = await createUser({ username, passwordHash });
    return sanitizeUser(user);
  } catch (error) {
    if (error instanceof Sequelize.UniqueConstraintError) {
      const conflict = new Error('Username is already taken.');
      conflict.status = 409;
      throw conflict;
    }

    throw error;
  }
}

export async function signin({ username, password }) {
  const user = await findUserByUsername(username);
  if (!user) {
    const error = new Error('Invalid credentials');
    error.status = 401;
    throw error;
  }

  const isValid = await comparePassword(password, user.password_hash);
  if (!isValid) {
    const error = new Error('Invalid credentials');
    error.status = 401;
    throw error;
  }

  return sanitizeUser(user);
}

export async function getUserByIdOrThrow(id) {
  const user = await findUserById(id);
  if (!user) {
    const error = new Error('Authentication required');
    error.status = 401;
    throw error;
  }

  return sanitizeUser(user);
}

export async function updateUserProfile(userId, profile, options = {}) {
  await updateUserProfileById(userId, profile, options);
  const user = await findUserById(userId, options);
  return sanitizeUser(user);
}
