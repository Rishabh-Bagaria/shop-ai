import { User } from '../../models/index.js';

export function normalizeUsername(username) {
  return String(username || '')
    .trim()
    .toLowerCase();
}

export function findUserByUsername(username) {
  return User.findOne({
    where: {
      username: normalizeUsername(username)
    }
  });
}

export function findUserById(id, options = {}) {
  return User.findByPk(id, options);
}

export function createUser({ username, passwordHash }, options = {}) {
  return User.create(
    {
      username: normalizeUsername(username),
      password_hash: passwordHash
    },
    options
  );
}

export function updateUserProfileById(id, profile, options = {}) {
  const payload = {};
  if (profile.name !== undefined) payload.name = profile.name;
  if (profile.email !== undefined) payload.email = profile.email;
  if (profile.address !== undefined) payload.address = profile.address;

  return User.update(payload, {
    where: { id },
    ...options
  });
}
