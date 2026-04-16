import moment from 'moment';

// Get the current date and time in ISO 8601 format (UTC)
export const getCurrentISO8601DateTime = (): string => {
  return new Date().toISOString();
};

// Get the current timestamp as a Date object
export const getTimeStamp = (): Date => {
  return new Date();
};

// Calculate the remaining duration in minutes between the current time and the expiration time
export const getRemainingDuration = (expiredAt: string): number => {
  const difference = moment(expiredAt).diff(moment());
  return moment.duration(difference).asMinutes();
};

// Calculate the OTP expiry time based on a given duration in minutes
export const getOtpExpiryTime = (minutes: string): string => {
  const otpExpiry = new Date();
  otpExpiry.setMinutes(otpExpiry.getMinutes() + parseInt(minutes));
  return otpExpiry.toISOString();
};
