export const publicUser = (user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    providerKind: user.providerKind ?? undefined,
    providerId: user.providerId ?? user.provider?.id ?? undefined
});

export const toCleaner = (worker) => ({
    id: worker.id,
    providerId: worker.providerId,
    name: worker.name,
    nationality: worker.nationality,
    bio: worker.bio,
    hourlyRate: worker.hourlyRate,
    rating: worker.rating,
    reviews: worker.reviews,
    services: worker.services,
    schedule: worker.schedule,
    avatarEmoji: worker.avatarEmoji,
    avatarTone: worker.avatarTone,
    avatarUri: worker.avatarUri ?? undefined,
    active: worker.active
});

export const toProvider = (provider) => ({
    id: provider.id,
    kind: provider.kind,
    name: provider.name,
    tagline: provider.tagline,
    bio: provider.bio,
    city: provider.city,
    distanceKm: provider.distanceKm,
    rating: provider.rating,
    reviews: provider.reviews,
    avatarEmoji: provider.avatarEmoji,
    avatarTone: provider.avatarTone,
    avatarUri: provider.avatarUri ?? undefined,
    verified: provider.verified,
    responseTime: provider.responseTime,
    services: provider.services,
    hourlyRate: provider.hourlyRate,
    nationality: provider.nationality,
    schedule: provider.schedule,
    workers: (provider.workers ?? []).map(toCleaner)
});

export const toBooking = (booking) => ({
    id: booking.id,
    userId: booking.userId,
    providerId: booking.providerId,
    providerName: booking.providerName,
    cleanerId: booking.cleanerRef,
    cleanerName: booking.cleanerName,
    date: booking.date,
    startTime: booking.startTime,
    hours: booking.hours,
    hourlyRate: booking.hourlyRate,
    total: booking.total,
    address: booking.address,
    notes: booking.notes,
    status: booking.status,
    createdAt: booking.createdAt.toISOString()
});
