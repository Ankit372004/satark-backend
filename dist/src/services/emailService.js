export const sendEmail = async (to, subject, body) => {
    // Mock Email sending
    console.log(`[MOCK SMTP] ------------------------------`);
    console.log(`[MOCK SMTP] To: ${to}`);
    console.log(`[MOCK SMTP] Subject: ${subject}`);
    console.log(`[MOCK SMTP] Body: ${body}`);
    console.log(`[MOCK SMTP] ------------------------------`);
    // In a real app, use nodemailer
    return true;
};
export const sendSMS = async (to, message) => {
    // Mock SMS
    console.log(`[MOCK SMS] To: ${to} | Message: ${message}`);
    return true;
};
//# sourceMappingURL=emailService.js.map