"use strict";

class Dates {

    static FormatRelativeTime(date) {

        const OneDayInSeconds = 3600 * 24;

        const now = new Date();

        const diffInSeconds = Math.round((date - now) / 1000);
        const diffInDays = Math.floor(diffInSeconds / (60 * 60 * 24));

        const rtf = new Intl.RelativeTimeFormat('en', {numeric: 'auto'});

        if (Math.abs(diffInSeconds) < 120) {
            return "Just now";
        }

        if (Math.abs(diffInSeconds) < OneDayInSeconds) {

            let secondsLimit = diffInSeconds;

            const units = [
                ['second', 60],
                ['minute', 60],
                ['house', 24],
            ];

            for (const [unit, limit] of units) {

                if (Math.abs(secondsLimit) < limit) {

                    let relativeTime = rtf.format(Math.round(secondsLimit), unit);

                    return `${relativeTime.charAt(0).toUpperCase()}${relativeTime.slice(1)}`;
                }

                secondsLimit /= limit;
            }
        }

        if (Math.abs(diffInSeconds) >= OneDayInSeconds && Math.abs(diffInDays) < 7) {

            return date.toLocaleDateString('en-US', { weekday: 'long' });
        }

        return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });
    }
}