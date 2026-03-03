import { getUserByIdOrThrow, updateUserProfile } from '../auth/auth.service.js';
import { validateProfilePatch } from './user.profile.schema.js';

export async function getMyProfile(req, res) {
  const user = await getUserByIdOrThrow(req.user.id);
  res.json({
    profile: {
      name: user.name,
      email: user.email,
      address: user.address
    }
  });
}

export async function putMyProfile(req, res) {
  const patch = validateProfilePatch(req.body);
  const user = await updateUserProfile(req.user.id, patch);

  res.json({
    profile: {
      name: user.name,
      email: user.email,
      address: user.address
    }
  });
}
