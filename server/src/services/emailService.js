const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    this.transporter = null;
    this.isConfigured = false;
    this.initializeTransporter();
  }

  initializeTransporter() {
    try {
      // Check if email configuration is provided
      if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        console.warn('Email configuration not found. Email reminders will be disabled.');
        return;
      }

      this.transporter = nodemailer.createTransporter({
        host: process.env.EMAIL_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.EMAIL_PORT) || 587,
        secure: false, // true for 465, false for other ports
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS
        },
        // Add additional options for better reliability
        tls: {
          rejectUnauthorized: false
        },
        connectionTimeout: 60000, // 60 seconds
        greetingTimeout: 30000, // 30 seconds
        socketTimeout: 60000 // 60 seconds
      });
      
      this.isConfigured = true;
      console.log('Email service initialized successfully');
    } catch (error) {
      console.error('Failed to initialize email service:', error);
      this.isConfigured = false;
    }
  }

  async sendTaskReminder(userEmail, taskTitle, taskTime, taskDate) {
    try {
      if (!this.isConfigured || !this.transporter) {
        console.warn('Email service not configured. Cannot send reminder.');
        return { success: false, error: 'Email service not configured' };
      }

      const mailOptions = {
        from: process.env.EMAIL_FROM,
        to: userEmail,
        subject: `Task Reminder: ${taskTitle}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #5eead4, #4fd1c7); padding: 20px; border-radius: 10px 10px 0 0;">
              <h1 style="color: #000; margin: 0; text-align: center;">🔔 Sched Reminder</h1>
            </div>
            <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px;">
              <h2 style="color: #333; margin-bottom: 20px;">Don't forget your upcoming task!</h2>
              
              <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #5eead4;">
                <h3 style="color: #333; margin: 0 0 10px 0;">${taskTitle}</h3>
                <p style="color: #666; margin: 5px 0;"><strong>📅 Date:</strong> ${new Date(taskDate).toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}</p>
                <p style="color: #666; margin: 5px 0;"><strong>⏰ Time:</strong> ${taskTime ? new Date(`2000-01-01T${taskTime}`).toLocaleTimeString('en-US', {
                  hour: 'numeric',
                  minute: '2-digit',
                  hour12: true
                }) : 'No specific time'}</p>
              </div>
              
              <div style="text-align: center; margin-top: 30px;">
                <p style="color: #666; margin-bottom: 20px;">Stay organized and productive with Sched! 🚀</p>
                <a href="${process.env.FRONTEND_URL}" 
                   style="background: #5eead4; color: #000; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
                  Open Sched
                </a>
              </div>
            </div>
          </div>
        `
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log(`Reminder email sent successfully to ${userEmail}:`, info.messageId);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error(`Error sending reminder email to ${userEmail}:`, error);
      return { success: false, error: error.message };
    }
  }

  async testConnection() {
    try {
      if (!this.isConfigured || !this.transporter) {
        console.warn('Email service not configured');
        return false;
      }

      await this.transporter.verify();
      console.log('Email service is ready');
      return true;
    } catch (error) {
      console.error('Email service connection failed:', error.message);
      console.log('Please check your email configuration in .env file:');
      console.log('- EMAIL_HOST (default: smtp.gmail.com)');
      console.log('- EMAIL_PORT (default: 587)');
      console.log('- EMAIL_USER (your email address)');
      console.log('- EMAIL_PASS (your app password)');
      console.log('- EMAIL_FROM (sender email address)');
      return false;
    }
  }
}

module.exports = new EmailService();