const cds = require('@sap/cds');
const axios = require('axios');

module.exports = cds.service.impl(async function () {
    // Handler for the resetPassword action
    this.on('resetPassword', async (req) => {
        console.log("mnbvcxfghjkmnbvhyu");
        const emailID = req.data.emailID;

        if (!emailID) {
            req.error(400, 'Email ID is required');
            return;
        }

        try {
            // Check if the user exists in BTP
            const userExists = await checkBtpUserExists(emailID);
            if (!userExists) {
                return `User with email ${emailID} does not exist`;
            }

            // Send the forgot password link
            const responseMessage = await sendForgotPasswordLink(emailID);
            return responseMessage;
        } catch (error) {
            console.error("Error during password reset:", error.message);
            req.error(500, "Unable to process the password reset request. Please try again later.");
        }
    });
});

// Function to check if a BTP user exists
async function checkBtpUserExists(emailID) {
    const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${Buffer.from('858b5457-bbe5-4fff-9b15-400baf0afe64:h:98.ZZl1e[KKCI3ZWfuOOsY26cJebUyCg4').toString('base64')}`
    };

    try {
        const response = await axios.get(
            `https://a8emy1lrr.accounts.ondemand.com/service/scim/Users?filter=emails eq "${emailID}"`,
            { headers }
        );

        console.log("Total Results:", response.data.totalResults);
        return response.data.totalResults === 1;
    } catch (error) {
        console.error("Error in checkBtpUserExists:", error.message);
        return false;
    }
}

// Function to send the forgot password link
async function sendForgotPasswordLink(email) {
    const bodyData = { identifier: email };
    const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${Buffer.from('858b5457-bbe5-4fff-9b15-400baf0afe64:h:98.ZZl1e[KKCI3ZWfuOOsY26cJebUyCg4').toString('base64')}`
    };

    try {
        const response = await axios.post(
            "https://a8emy1lrr.accounts.ondemand.com/service/users/forgotPassword",
            bodyData,
            { headers }
        );

        console.log("Forgot password link sent, response status:", response.status);
        return `A password reset link has been sent to your email: ${email}`;
    } catch (error) {
        console.error("Error in sendForgotPasswordLink:", error.message);
        throw new Error("Unable to send forgot password link. Please try again later.");
    }
}
