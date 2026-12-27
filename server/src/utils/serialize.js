const PUBLIC_USER_FIELDS = {
  id: true,
  username: true,
  avatarUrl: true,
  bio: true,
  githubUrl: true,
  linkedinUrl: true,
  createdAt: true,
};

// Everything the signed-in user needs — deliberately excludes passwordHash.
const PRIVATE_USER_FIELDS = {
  ...PUBLIC_USER_FIELDS,
  email: true,
};

function publicUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    username: user.username,
    avatarUrl: user.avatarUrl ?? null,
    bio: user.bio ?? null,
    githubUrl: user.githubUrl ?? null,
    linkedinUrl: user.linkedinUrl ?? null,
    createdAt: user.createdAt,
  };
}

function privateUser(user) {
  if (!user) return null;
  return {
    ...publicUser(user),
    email: user.email,
  };
}

module.exports = { PUBLIC_USER_FIELDS, PRIVATE_USER_FIELDS, publicUser, privateUser };
