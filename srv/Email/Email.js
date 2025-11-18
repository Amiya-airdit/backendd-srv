var mailer = require("nodemailer");
const user = require("../UserManagement/user");
const { session } = require("passport");
var smtpTransport = require("nodemailer-smtp-transport");

var emailConfigurations = function (callback) {
    let defaultConfig = {
        "Host": "smtp.office365.com",
        "Port": "587",
        "Email": "noreply.qcm@think-gas.com",
        "Password": "Quk98571"
    }
    callback(defaultConfig);
}
// async function sendEmailToQualityUser(db,userId, session,data, action, title) { 
//     userId = userId ? userId : "amiyapradhan1999@gmail.com";
//     var userData =  await db.collection("Users").findOne({ username: userId  },{session});
//     const departmentName = userData?.departments.name;
//     var QualityUserData = await  db.collection("Users").find({ "departments.name": departmentName, $or: [{ type: 7 }, { adminType: "Quality User" }] },{session}).toArray();
//     const email = QualityUserData ? QualityUserData.email : "kalaikovan@airditsoftware.com";
//     let cc = userData? userData.email :"kalaikovanb143@gmail.com";
//     // sendautomailwithcc(email, `${action}`, title, userData.email);
//    await sendautomailwithcc(email, `${action}`, title,cc);
//    return true;
// } 

async function sendEmailToQualityUser(db, userId, session, data, action, title) {
    try {
        userId = userId || "amiyapradhan1999@gmail.com";
        // userId = "amiyapradhan1999@gmail.com";
        const userData = await db.collection("Users").findOne({ username: userId }, { session });
        const departmentName = userData?.departments?.name || userData?.departments[0]?.name;
        const qualityUserData = await db.collection("Users")
            .find({
                "departments.name": departmentName,
                $and: [{ type: 7 }, { adminType: "Quality User" }]
            }, { session })
            .toArray();
        const fallbackEmail = "kalaikovan@airditsoftware.com";
        const cc = userData?.username || "kalaikovanb143@gmail.com";
        const qualityUserEmails = qualityUserData.length > 0
            ? qualityUserData.map(user => user.username)
            : [fallbackEmail];

        try {
            await sendautomailwithcc(cc, action, title, qualityUserEmails)
        } catch (err) {
            console.log("Mail sending failed");
            const emailPromises = qualityUserEmails.map(email => sendautomailwithcc(email, action, title, cc));
            await Promise.all(emailPromises);
        }


        return true;
    } catch (err) {
        console.log("Error sending email to quality user:", err);
        return false;
    }
}


async function sendautomailwithcc(toemail, textBody, subject, cc) {
    emailConfigurations(function (emailConfig) {
        // var transport = mailer.createTransport(smtpTransport({
        //     host: emailConfig.Host,
        //     secureConnection: false, // use SSL                    
        //     //ssl : true,
        //     port: emailConfig.Port,
        //     auth: {
        //         user: emailConfig.Email,
        //         pass: emailConfig.Password
        //     }
        // }));

        // var mail = {
        //     //from :"sw_gis_admin@tatapower.com",
        //     from: emailConfig.Email,
        //     to: toemail,
        //     cc: cc,
        //     subject: subject,
        //     html: textBody

        // }

        const transport = mailer.createTransport({
            service: "gmail",
            auth: {
                user: "kalaikovanb143@gmail.com",
                pass: "jkph uixx uemx sxbc",
            },
        });
        var mail = {
            from: "kalaikovanb143@gmail.com",
            to: toemail,
            cc: cc,
            subject: subject,
            html: textBody
        }

        transport.sendMail(mail, function (error, response) {
            if (error) {
                console.log(error);

                return false;

            } else {
                //console.log("mail sent success");	
            }

            transport.close();
            return true;

        });
    })
}

async function sendautomailforExport(toemail, textBody, subject, cc) {
    emailConfigurations(function (emailConfig) {
        const transport = mailer.createTransport({
            service: "gmail",
            auth: {
                user: "kalaikovanb143@gmail.com",
                pass: "jkph uixx uemx sxbc",
            },
        });
        var mail = {
            from: "kalaikovanb143@gmail.com",
            to: "sameer.yamrajtembhurne@think-gas.com",
            cc: "shubham.kalokhe@think-gas.com",
            subject: subject,
            html: textBody
        }

        transport.sendMail(mail, function (error, response) {
            if (error) {
                console.log(error);

                return false;

            } else {
                //console.log("mail sent success");	
            }

            transport.close();
            return true;

        });
    })
}

function sendAutomailwithAttachmentExport(toemail, textBody, subject, file, cc, callback) {
    emailConfigurations(function (emailConfig) {
        const transport = mailer.createTransport({
            service: "gmail",
            auth: {
                user: "kalaikovanb143@gmail.com",
                pass: "jkph uixx uemx sxbc",
            },
        });

        var mail = {
            from: "kalaikovanb143@gmail.com",
            // to: "kalaikovan@airditsoftware.com",
            to: "sameer.yamrajtembhurne@think-gas.com",
            cc: "shubham.kalokhe@think-gas.com",
            subject: subject,
            html: textBody,
            attachments: [
                {
                    path: file
                }
            ]
        }


        transport.sendMail(mail, function (error, response) {
            if (error) {
                console.log(error);
                callback(false);

            } else {
                console.log("mail sent success");
                transport.close();
                callback(true)
            }



        });
    })
}

function sendAutomailwithAttachment(toemail, textBody, subject, file, cc, callback) {
    emailConfigurations(function (emailConfig) {
        const transport = mailer.createTransport({
            service: "gmail",
            auth: {
                user: "kalaikovanb143@gmail.com",
                pass: "jkph uixx uemx sxbc",
            },
        });

        var mail = {
            from: "kalaikovanb143@gmail.com",
            to: toemail,
            cc: cc,
            subject: subject,
            html: textBody,
            attachments: [
                {
                    path: file
                }
            ]
        }


        transport.sendMail(mail, function (error, response) {
            if (error) {
                console.log(error);

                //return false;
                callback(false);

            } else {
                console.log("mail sent success");
                transport.close();
                //return true;
                callback(true)
            }



        });
    })
}


async function sendEmailWithAttachmentForSupportTeam(fileName, fileBuffer, supportteam, data, fileName) {
    const mailTransporter = mailer.createTransport({
        service: 'gmail',
        auth: {
            user: 'kalaikovanb143@gmail.com',
            pass: 'jkph uixx uemx sxbc',
        },
    });

    const mailOptions = {
        from: 'kalaikovanb143@gmail.com',
        to: supportteam.to,
        cc: supportteam.cc,
        subject: `‼️ Batch Upload Failure Notification - High Importance ‼️`,
        text: `
            Hello Support Team,

            An error occurred during the batch upload for the following file:

            Error Details:User Upload Failure

            Here are the details:
            - User: ${data.username}
            - Department: ${data.departmentName}
            - Project: ${data.projectName}
            - File Name: ${fileName}

            Please look into this issue as soon as possible.

            Best regards,
            Your System
        `,
        attachments: [
            {
                filename: fileName,
                content: fileBuffer
            }
        ]
    };

    mailTransporter.sendMail(mailOptions, (error, info) => {
        if (error) {
            console.error('Error sending email:', error);
        } else {
            console.log('Email sent: ' + info.response);
        }
    });
}
module.exports = {
    sendEmailToQualityUser: sendEmailToQualityUser,
    sendautomailwithcc: sendautomailwithcc,
    sendAutomailwithAttachment,
    sendautomailforExport,
    sendEmailWithAttachmentForSupportTeam,
    sendAutomailwithAttachmentExport
}