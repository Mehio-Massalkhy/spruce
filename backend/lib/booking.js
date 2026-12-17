export const SERVICE_FEE = 2;

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function bookingTotal(hourlyRate, hours) {
    return Math.round((hourlyRate * hours + SERVICE_FEE) * 100) / 100;
}

function weekdayOf(date) {
    const [year, month, day] = date.split("-").map(Number);
    const index = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
    return DAY_NAMES[index];
}

function timeToMinutes(time) {
    const [hours, minutes] = time.split(":").map(Number);
    return hours * 60 + minutes;
}

export function fitsSchedule(schedule, date, startTime, hours) {
    if (!Array.isArray(schedule)) {
        return false;
    }
    const day = weekdayOf(date);
    const start = timeToMinutes(startTime);
    const end = start + hours * 60;
    return schedule.some((block) => {
        return block.day === day
            && start >= timeToMinutes(block.start)
            && end <= timeToMinutes(block.end);
    });
}

export function hasConflict(bookings, date, startTime, hours) {
    const start = timeToMinutes(startTime);
    const end = start + hours * 60;
    return bookings.some((booking) => {
        if (booking.date !== date) return false;
        const existingStart = timeToMinutes(booking.startTime);
        const existingEnd = existingStart + booking.hours * 60;
        return start < existingEnd && existingStart < end;
    });
}
