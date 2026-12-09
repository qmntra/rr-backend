import moment from 'moment-timezone';

const currentISTDateTime = moment().utcOffset('+05:30').format('YYYY-MM-DDTHH:mm'); //* This will create problem that's why i have create a function below.

function getCurrentISTDateTime() {
    return moment.utc(moment().utcOffset('+05:30').format('YYYY-MM-DDTHH:mm')).toDate();
}
function getCurrentISTDateTimeWithSecond() {
    return moment.utc(moment().utcOffset('+05:30').format('YYYY-MM-DDTHH:mm:ss')).toDate();
}

const DEFAULT_TIMEZONE = 'Asia/Kolkata';

function parseZonedDateTime(date, time, timezone = DEFAULT_TIMEZONE) {
    if (!date || !time) return null;

    const parsedDateTime = moment.tz(`${date} ${time}`, 'DD-MMMM-YYYY HH:mm', timezone || DEFAULT_TIMEZONE);
    if (!parsedDateTime.isValid()) throw new Error('Invalid date or time format');

    return parsedDateTime.toDate();
}

function formatWhatsAppDateTime(value, timezone = DEFAULT_TIMEZONE) {
    if (!value) return '';

    const date = moment(value);
    if (!date.isValid()) return '';

    return date.tz(timezone || DEFAULT_TIMEZONE).format('DD MMMM YYYY, hh:mm A z');
}

export default { currentISTDateTime, getCurrentISTDateTime, getCurrentISTDateTimeWithSecond, parseZonedDateTime, formatWhatsAppDateTime };
