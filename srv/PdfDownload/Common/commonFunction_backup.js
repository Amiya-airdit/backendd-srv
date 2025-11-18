var bcrypt = require('bcrypt');
var fs = require('fs');
var Store = require('../Stores/models/store');
var constant = require('./constants');
var ObjectID = require("bson-objectid");
//var mongoid = ObjectID.createFromTime(new Date().getTime() + 15 * 60 * 1000);
var constants = {
    saltRounds: 10,
    apiKeyForPushNotifications: "AAAAC4GIwSw:APA91bFKobPf6o3SfUCPMOVHjaggriLmgwBDpU45LRbz_L5y6ImbvC12AIlbtALZ3nkdvS_TJ0FhKUBwkj_DnX4fUtLTtkgaSWZiAyqaNiglE1GD4vcntjUO4F_O4QIebcZ-lVg_a9a3",
    errorCallback: { "message": "Something went wrong.Please try again.", "status": 500 },

    /* Functionality-Image Insertion
Developed by Javeria
@param- files - Holds image data passed from create or update user service
To insert image in db
*/
    imgInsertion: function (files, mongoid) {
        if (files.img) {
            var path = files.img.path;
            var buffer = fs.readFileSync(path);
            var contentType1 = files.img.contentType;
            var a = new Store({
                fileid: mongoid,
                data: buffer,
                contentType: contentType1
            });
            //Upload Image
            a.save(function (err, a) {
                if (err) throw err;
            });
        }
    },
    //Password encryption algorithm
    encryptPassword: function (passwordFromUser, callback) {
        bcrypt.genSalt(this.saltRounds, function (err, salt) {

            bcrypt.hash(passwordFromUser, salt, function (err, hash) {
                callback(hash);
            });
        });

    },

    //Password comparision method
    comparePassword: function comparePassword(password, encryptedPassword, callback) {
        bcrypt.compare(password, encryptedPassword, function (err, res) {
            console.log(err);
            // console.log(res);
            //   return res;
            callback(res);
            // res == true password matched
            //res == false password mismatch
        });
    },

    //Password generation method
    generatePassword: function generatePassword(callback) {
        var length = 8,
            charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",
            retVal = "";
        for (var i = 0, n = charset.length; i < length; ++i) {
            retVal += charset.charAt(Math.floor(Math.random() * n));
        }
        this.encryptPassword(retVal, function (hashPasswordValue) {
            callback(retVal, hashPasswordValue);
        })
    },
    mailBodyAdminCreate: function (name, username, pwd, userType, callback) {
        callback("<body>Dear " + name + "<br><br>You are registered as " + userType + " and your details are below<br><br><br>Username:" + username + "<br>Password:" + pwd + "<br><br>Please login with above credentials using this <a href='" + constant.webURL + "' target='_blank'>link</a> and change the password on first login.<br><br>Thanks,<br>AG&P Team</body>"
        )
    },
    mailBodyAdminUpdate: function (name, callback) {

        callback("<body>Dear " + name + ",<br><br>Your Account has been modified by the administrator.Please login and check the updates.<br>Thanks,<br>AG&P Team</body>")

    },
    mailBodyAdminDelete: function (name, callback) {
        callback("<body>Dear" + name + ",<br><br> Your Account has been deleted by the administrator.<br>Thanks,<br>AG&P Team</body>")

    },
    mailBodyDeviceManagement1: function (username, MacAddress, Manufacturer, callback) {
        callback("<html><body><pre>" +
            "Dear Admin, <br><br>" +
            "Auto request received from " + username +
            "The below device has been auto registered to  Forms Application and it is pending for approval. Please verify and accept/reject the device." +
            "<br><br>" +
            "Device Details:" + "<br>" +
            "Mac-Address :" + MacAddress + "<br>" +
            "Manufacturer: " + Manufacturer + "<br><br><br>" +
            "Thanks," + "<br>" +
            "AG&P Team" +
            "</pre></body></html>")
    },
    mailBodyDeviceManagement2: function (requestedUser, Manufacturer, MacAddress, status, callback) {
        callback("<body>Dear " + requestedUser + ",<br><br> Your device " + Manufacturer + " " + "with MacAddress (" + MacAddress + ")" + " has been " + status + "<br><br></body>")
    },


    mailBodyProjectCreate: function (username, pName, callback) {
        callback("<html><body>Dear " + username + ",<br>Project " + pName + " has been created.<br>Thanks,<br>AG&P Team</body></html>")
    },
    mailBodyProjectUpdate: function (username, pName, callback) {
        callback("<html><body>Dear " + username + ",<br>Project " + pName + " has been updated.</body></html>")
    },
    mailBodyProjectDelete: function (username, pName, callback) {
        callback("<html><body>Dear " + username + ",<br>Project " + pName + " has been deleted.</body></html>")
    },
    mailBodyUserCreate: function (name, username, pwd, callback) {
        callback("<body>Dear " + name + ",<br><br> You are registered as a department user and your login details are as below<br> <strong>Username : </strong>" + username + "<br> <strong>Password :</strong>" + pwd + "<br><br>Please login with above credentials in the app and change the password on first login.<br><br>Thanks,<br><br>AG&P Team</body>")
    }, //same as admin update
    //workflow
    mailBodyWorkFlow: function (assignedTo, name, projectTaskLastAssignedDate, callback) {
        callback("<html><body>Hi " + assignedTo + ",<br>Task " + name + " is waiting for Approval from " + projectTaskLastAssignedDate + ".<br>Please take an action to move the Work Order towards Closure.<br><br>Thanks,<br>FieldUserTeam</body></html>")
    },
    mailBodyForgotPwd: function (name, username, originalPassword, callback) {
        callback("<body>Dear " + name + ",<br><br>Please find your new credentials listed below<br><br> <strong>Username:</strong>" + username + "<br> <strong>Password :</strong> " + originalPassword + "<br>Please login and reset with new password<br><br>Thanks,<br>AG&P Team</body>"
        )
    },
    mailBodyWorkOrder: function (username, WONumber, callback) {
        callback("<html><body>Hi " + username + ",<br> Work Order " + WONumber + " has been rejected. Please login and submit the data.</body></html>"
        )
    },
    mailBodyRecordReassign: function (assignedTo, taskName, callback) {
        callback("<html><body>Dear " + assignedTo + ",<br>Record for task " + taskName + " has been reassigned.Please login and resubmit the data.<br>Thanks,<br>AG&P Team</body></html>");
    },
    mailBodyDepartmentCreate: function (DeptName, callback) {
        callback("<html><body>Dear User,<br> Account " + DeptName + " has been created with your email id.<br>Thanks,<br>AG&P Team</body></html>");
    }
}
module.exports = constants;
