export const canModerate = (role?: string | null) => role === 'admin' || role === 'moderator'
