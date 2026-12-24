const cron = require('node-cron');
const streakService = require('./streakService');

exports.initializeCronJobs = () => {
  // Ensure cronTime is always a string and trim any whitespace
  const cronTime = (process.env.STREAK_CHECK_TIME || '59 23 * * *').trim();
  const timezone = (process.env.TIMEZONE || 'America/New_York').trim();
  
  // Basic validation/logging to debug potential issues
  if (typeof cronTime !== 'string' || cronTime.length === 0) {
    console.error('CRON_ERROR: STREAK_CHECK_TIME is not a valid string or is empty:', cronTime);
    return; // Prevent scheduling with invalid cronTime
  }
  if (typeof timezone !== 'string' || timezone.length === 0) {
    console.error('CRON_ERROR: TIMEZONE is not a valid string or is empty:', timezone);
    // Fallback to a known good timezone if the provided one is invalid
    timezone = 'UTC'; 
  }
  
  try {
    cron.schedule(cronTime, async () => {
      console.log('Running daily streak calculation cron job...');
      await streakService.calculateDailyStreaks();
    }, {
      scheduled: true,
      timezone: timezone
    });
    console.log(`Cron job scheduled for "${cronTime}" in timezone "${timezone}"`);
  } catch (error) {
    console.error('Failed to schedule cron job:', error.message);
    console.error('Please check your STREAK_CHECK_TIME and TIMEZONE environment variables in the .env file.');
  }
};