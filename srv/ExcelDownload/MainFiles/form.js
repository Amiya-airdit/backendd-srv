const { Collection } = require("mongodb");

var constants = {
    secretKey: 'F!3LD0N:M@G!KM!ND$',
    saltRounds: 10,
    autoApproveUser: 'PlaystoreUser',
    // apiKeyForPushNotifications: "AAAAC4GIwSw:APA91bFKobPf6o3SfUCPMOVHjaggriLmgwBDpU45LRbz_L5y6ImbvC12AIlbtALZ3nkdvS_TJ0FhKUBwkj_DnX4fUtLTtkgaSWZiAyqaNiglE1GD4vcntjUO4F_O4QIebcZ-lVg_a9a3",
    apiKeyForPushNotifications: "AAAAElUyp44:APA91bES1NiaiWwEFdFgeloVk64Nur-4JFGMoslcRo6d8x_X63QDWOhT0O5BdjSoYDorz8OkBXtqt_G9_RtjC7SPldCnxuMyHEXnA7zqplvJIYivFO-N-aKYBqOMVnMjlyyQdvCvlYoW",
    errorCallback: { "message": "Something went wrong.Please try again.", "status": 500 },
    duplicateRecordCallback: { "message": "Stringing has already been submitted for this pipe.", "status": 209 },
    rootPrivilege: {
        "privilegeList": [
            "admins",
            "users",
            "dashboard",
            "departments",
            "devices",
            // "templates", 
            "forms",
            "category",
            // "downloads", 
            // "settings",
            "tasks",
            "documents"
        ],
        "admins": 1,
        "users": 1,
        "dashboard": 1,
        "departments": 1,
        "devices": 1,
        // "templates" : 1,
        "forms": 0,
        "category": 1,
        "downloads": 1,
        // "settings" : 1,
        "workflow": 0,
        "tasks": 0,
        "documents": 1
    },
    DAPrivilege: {
        "privilegeList": [
            // "admins", 
            "users",
            // "workflow", 
            "tasks",
            // "projects", 
            // "templates", 
            // "forms",
            "downloads",
            // "settings",
            "catalog",
            "documents"
        ],
        // "admins" : 0,
        "users": 1,
        "devices": 1,
        // "forms": 1,
        // "category" : 1,
        "downloads": 1,
        // "projects" : 1,
        "tasks": 1,
        // "workflow" : 1
        "catalog": 1,
        "documents": 1
    },
    GAPrivilege: {
        "privilegeList": [
            "users",
            "forms",
            "downloads",
            "settings"
        ],
        "users": 1,
        "forms": 0,
        "downloads": 1
    },
    mod4: { //without department
        "privilegeList": [
            "approvals",
            "downloads"
        ],
        "approvals": 1,
        "downloads": 1
    },
    mod5: {  //with department
        "privilegeList": [
            "users",
            "forms",
            "downloads",
            "settings"
        ],
        "users": 1,
        "forms": 0,
        "downloads": 1
    },
    //Added by Divya on 10-01-2020
    StoreUser: {  //with department
        "privilegeList": [

            "catalog",
            "downloads"
        ],
        "catalog": 1,
        "downloads": 1
    },
    //Added by DIvya on 28-01-2020
    mod7: {  //with department
        "privilegeList": [
            "tasks",
            "catalog"

        ],
        "tasks": 1,
        "catalog": 1

    },
    //Added by Gourishankar on 12-01-2021
    businessUserPrivilege: {  //with department
        "privilegeList": [
            "insights"
        ],
        "insights": 1
    },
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
    signInsertion: function (files, mongoid) {
        if (files.sign) {
            var path = files.sign.path;
            var buffer = fs.readFileSync(path);
            var contentType1 = files.sign.contentType;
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
    mailBodyAdminCreate: function (name, username, lastname, pwd, userType, callback) {
        callback("<body>Dear " + username + "-" + lastname + "<br><br>You are registered as " + userType + " and your details are below<br><br><br><strong>Username : </strong>" + username + "<br><strong>Password: </strong>" + pwd + "<br><br>Please login with above credentials using this <a href='" + constant.webURL + "' target='_blank'>link</a> and change the password on first login.<br><br>Thanks,<br>AG&P Team</body>"
        )
    },
    mailBodyAdminUpdate: function (name, callback) {

        callback("<body>Dear " + name + ",<br><br>Your Account has been modified by the administrator.Please login and check the updates.<br><br>Thanks,<br>AG&P Team</body>")

    },
    mailBodyAdminDelete: function (name, callback) {
        callback("<body>Dear" + name + ",<br><br> Your Account has been deleted by the administrator.<br><br>Thanks,<br>AG&P Team</body>")

    },
    mailBodyDeviceManagement1: function (username, MacAddress, Manufacturer, callback) {
        callback("<html><body><pre>" +
            "Dear Admin, <br><br>" +
            "Auto request received from " + username +
            "The below device has been auto registered to AG&P Application and it is pending for approval. Please verify and accept/reject the device." +
            "<br><br>" +
            "Device Details:" + "<br>" +
            "Mac-Address :" + MacAddress + "<br>" +
            "Manufacturer: " + Manufacturer + "<br><br>" +
            "Thanks," + "<br>" +
            "AG&P Team" +
            "</pre></body></html>")
    },
    mailBodyDeviceManagement2: function (requestedUser, Manufacturer, MacAddress, status, callback) {
        callback("<body>Dear " + requestedUser + ",<br><br> Your device " + Manufacturer + " " + "with MacAddress (" + MacAddress + ")" + " has been " + status + ".<br><br>Thanks,<br>AG&P Team</body>")
    },


    mailBodyProjectCreate: function (username, pName, callback) {
        callback("<html><body>Dear " + username + ",<br>Project " + pName + " has been created.<br>Thanks,<br>AG&P Team</body></html>")
    },
    mailBodyPassedCustomCreate: function (username, pName, fromDate, toDate, type, exportDate, exportStatus, projectType, callback) {
        //assigning css property based on project name length
        //fayaz
        let trWidth = pName.length >= 70 ? 'td{width:500px;}' : 'td{width:250px;}'
        callback('<html><head><style>table, th, td {border: 1px solid black;border-collapse: collapse; padding-left: 10px;padding-right:10px}' + trWidth +
            'th {padding: 2px;text-align: left;padding-left: 10px;padding-right:10px}</style></head><body>Dear ' + username + ',<br><br><font color="green"><b>' + pName +
            '</b>&nbsp;project export is Successful.</font><br> Please find the details below:<br><br><table><tr><th>Project Name</th> <td>' +
            pName + '</td></tr><tr><th>Project Type</th><td>' + projectType + '</td></tr><tr><th>Date From</th> <td>' + fromDate + '</td></tr><tr><th>Date To</th> <td>' + toDate +
            '</td></tr><tr><th>Export Type</th> <td>' + type + '</td></tr><tr><th>Export Date</th> <td>' + exportDate +
            '</td></tr><tr><th>Export Status</th> <td>' + exportStatus +
            '</td></tr></table><br><br>Thanks,<br>AG&P Team</body></html>')
    },
    mailBodyCustomCreate: function (username, projectsData, callback) {

        let tableData = "";

        for (var i = 0; i < projectsData.length; i++) {
            tableData = tableData +
                '<tr>' +
                '<td>' + projectsData[i].name + '</td><td>' + projectsData[i].projectType + '</td><td>' + projectsData[i].fromDate + '</td><td>' + projectsData[i].toDate + '</td><td>'
                + projectsData[i].isScheduler + '</td><td>' + projectsData[i].exportDate + '</td><td>' + projectsData[i].status + '</td><td>' + projectsData[i].remarks + '</td>' +
                '</tr>'
        }
        callback('<html><head><style>table, th, td {border: 1px solid black;border-collapse: collapse; padding-left: 10px;padding-right:10px}th {padding: 2px;text-align: left;padding-left: 10px;padding-right:10px}</style></head><body>' +
            'Dear ' + username +
            ', Please find the GIS Export details below :<br><br>' +
            '<table>' +
            '<tr>' +
            '<th>Project Name</th><th>Project Type</th><th>Date From</th><th>Date To</th><th>Export Type</th><th>Export Date</th><th>Export Status</th><th>Remarks</th>' +
            '</tr>' + tableData +
            '</table><br>Thanks,<br>AG&P Team</body></html>')
    },
    mailBodyCustomCreateForms: function (username, projectsData, callback) {

        let tableData = "";

        for (var i = 0; i < projectsData.length; i++) {
            tableData = tableData +
                '<tr>' +'<td>' + projectsData[i].formType + '</td><td>' + projectsData[i].fromDate + '</td><td>' + projectsData[i].toDate + '</td><td>'
                + projectsData[i].isScheduler + '</td><td>' + projectsData[i].exportDate + '</td><td>' + projectsData[i].status + '</td><td>' + projectsData[i].remarks + '</td>' +
                '</tr>'
        }
        callback('<html><head><style>table, th, td {border: 1px solid black;border-collapse: collapse; padding-left: 10px;padding-right:10px}th {padding: 2px;text-align: left;padding-left: 10px;padding-right:10px}</style></head><body>' +
            'Dear ' + username +
            ', Please find the GIS Export details below :<br><br>' +
            '<table>' +
            '<tr>' +
            '<th>Form Name</th><th>Date From</th><th>Date To</th><th>Export Type</th><th>Export Date</th><th>Export Status</th><th>Remarks</th>' +
            '</tr>' + tableData +
            '</table><br>Thanks,<br>AG&P Team</body></html>')
    },

    mailBodyFailedCustomCreate: function (username, pName, fromDate, toDate, reason, type, exportDate, exportStatus, projectType, callback) {
        //assigning css property based on projectnamelength
        //fayaz 
        let trWidth = pName.length >= 70 ? 'td{width:500px;}' : 'td{width:250px;}'
        callback('<html><head><style>table, th, td {border: 1px solid black;border-collapse: collapse; padding-left: 10px;padding-right:10px}' + trWidth +
            'th { padding: 2px;text-align: left;padding-left: 10px;padding-right:10px}</style></head><body>Dear ' + username +
            ',<br><br><font color="orange"><b>' + pName + '</b>&nbsp;project is not exported.</font><br> Please find the details below:<br><br><table><tr><th>Project Name</th> <td>' + pName +
            '</td></tr><tr><th>Project Type</th><td>' + projectType + '</td></tr><tr><th>Date From</th> <td>' + fromDate + '</td></tr><tr><th>Date To</th> <td>' + toDate +
            '</td></tr><tr><th>Remarks</th> <td>' + reason + '</td></tr><tr><th>Export Type</th> <td>' + type +
            '</td></tr><tr><th>Export Date</th> <td>' + exportDate + '</td></tr><tr><th>Export Status</th> <td>' + exportStatus +
            '</td></tr></table><br><br>Thanks,<br>AG&P Team</body></html>')

    },
    mailBodyFailedExportCreate: function (username, pName, fromDate, toDate, type, exportDate, exportStatus, projectType, callback) {
        //assigning css property based on projectnamelength
        //fayaz
        let trWidth = pName.length >= 70 ? 'td{width:500px;}' : 'td{width:250px;}'
        callback('<html><head><style>table, th, td {border: 1px solid black;border-collapse: collapse; padding-left: 10px;padding-right:10px}' + trWidth +
            ' th { padding: 2px;text-align: left;padding-left: 10px;padding-right:10px}</style></head><body>Dear ' + username +
            ',<br><br><font color="red"><b>' + pName + '</b>&nbsp;project export is Failed.</font><br> Please find the details below:<br><br><table><tr><th>Project Name</th> <td>' + pName +
            '</td></tr><tr><th>Project Type</th><td>' + projectType + '</td></tr><tr><th>Date From</th> <td>' + fromDate + '</td></tr><tr><th>Date To</th> <td>' + toDate +
            '</td></tr><tr><th>Remarks</th> <td>Please Contact Support Team</td></tr><tr><th>Export Type</th><td>' + type +
            '</td></tr><tr><th>Export Date</th> <td>' + exportDate +
            '</td></tr><tr><th>Export Status</th> <td>' + exportStatus +
            '</td></tr></table><br><br>Thanks,<br>AG&P Team</body></html>')
    },

    mailTeamsFailedExportCreate: function (pName, fromDate, toDate, type, exportDate, exportStatus, projectType, callback) {
        //assigning css property based on projectnamelength
        //fayaz
        let trWidth = pName.length >= 70 ? 'td{width:500px;}' : 'td{width:250px;}'
        callback('<html><head><style>table, th, td {border: 1px solid black;border-collapse: collapse; padding-left: 10px;padding-right:10px}' + trWidth +
            ' th { padding: 2px;text-align: left;padding-left: 10px;padding-right:10px}</style></head><body>' +
            '<br><font color="red"><b>' + pName + '</b>&nbsp;project export is Failed.</font><br> Please find the details below:<br><br><table><tr><th>Project Name</th> <td>' + pName +
            '</td></tr><tr><th>Project Type</th><td>' + projectType + '</td></tr><tr><th>Date From</th> <td>' + fromDate + '</td></tr><tr><th>Date To</th> <td>' + toDate +
            '</td><tr><th>Export Type</th><td>' + type +
            '</td></tr><tr><th>Export Date</th> <td>' + exportDate +
            '</td></tr><tr><th>Export Status</th> <td>' + exportStatus +
            '</td></tr></table><br>Error log file is captured.For the same, Please find the attachment<br><br>Thanks,<br>AG&P Team</body></html>')
    },
    mailBodyProjectUpdate: function (username, pName, callback) {
        callback("<html><body>Dear " + username + ",<br>Project " + pName + " has been updated.</body></html>")
    },
    mailBodyProjectDelete: function (username, pName, callback) {
        callback("<html><body>Dear " + username + ",<br>Project " + pName + " has been deleted.</body></html>")
    },
    mailBodyUserCreate: function (name, username, pwd, callback) {
        callback("<body>Dear " + username + ",<br><br> You are registered as a field user and your login details are as below<br> <strong>Username : </strong>" + username + "<br> <strong>Password :</strong>" + pwd + "<br><br>Please login with above credentials in the app and change the password on first login.<br><br>Thanks,<br>AG&P Team</body>")
    }, //same as admin update
    //workflow
    mailBodyWorkFlow: function (assignedTo, name, projectTaskLastAssignedDate, callback) {
        callback("<html><body>Hi " + assignedTo + ",<br>Task " + name + " is waiting for Approval from " + projectTaskLastAssignedDate + ".<br>Please take an action to move the Work Order towards Closure.<br><br>Thanks,<br>AG&P Team</body></html>")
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
        callback("<html><body>Dear " + assignedTo + ",<br>Record for task " + taskName + " has been reassigned.Please login and resubmit the data.<br><br>Thanks,<br>AG&P Team</body></html>");
    },
    mailBodyDepartmentCreate: function (DeptName, callback) {
        callback("<html><body>Dear User,<br> Account " + DeptName + " has been created with your email id.<br><br>Thanks,<br>AG&P Team</body></html>");
    },
    mailBodyProjectAssigned: function (username, pName, callback) {
        callback("<html><body>Dear " + username + ",<br>Project " + pName + " has been Assigned to you.<br><br>Thanks,<br>AG&P Team</body></html>", "Automatic Reply: Project Assign")
    },
    mailBodyProjectRemoved: function (username, pName, callback) {
        callback("<html><body>Dear " + username + ",<br>You have been removed from Project " + pName + ".<br><br>Thanks,<br>AG&P Team</body></html>", "Automatic Reply: Project Assign")
    },
    mailBodyWelderAssigned: function (username, pName, callback) {
        callback("<html><body>Dear " + username + ",<br>New Welder(s) have been Assigned to Project " + pName + ".<br><br>Thanks,<br>AG&P Team</body></html>", "Automatic Reply: Welder Assign")
    },
    mailBodyPipesAssigned: function (username, pName, callback) {
        callback("<html><body>Dear " + username + ",<br>New Pipe(s) have been Assigned to Project " + pName + ".<br><br>Thanks,<br>AG&P Team</body></html>", "Automatic Reply: Pipes Assign")
    },
    mailBodyPipesSplit: function (username, pipe, pName, callback) {
        callback("<html><body>Dear " + username + ",<br>Pipe " + pipe + " have been Split into 2 parts in Project " + pName + ".<br><br>Thanks,<br>AG&P Team</body></html>", "Automatic Reply: Pipe Split")
    },
    mailBodyPipesMerge: function (username, pipe, pName, callback) {
        callback("<html><body>Dear " + username + ",<br>Pipe " + pipe + " have been merged in Project " + pName + ".<br><br>Thanks,<br>AG&P Team</body></html>", "Automatic Reply: Pipe Merge")
    },
    mailBodyStoreUserCreation: function (username, name, callback) {
        callback("<html><body>Dear " + username + name + "<br><br>You are created as a Store User and your details are below<br><br><br>Username:" + username + "<br>Password:" + constant.pwd + "<br><br>Please login with above credentials using this <a href=" + constant.webURL + " target='_blank'>link</a> and change the password on first login.<br><br>Thanks,<br>AG&P Team</body>");

    },
    mailBodyVendorStoreUserCreation: function (username, name, callback) {
        callback("<html><body>Dear " + username + name + "<br><br>You are created as a Vendor Store User and your details are below<br><br><br>Username:" + username + "<br>Password:" + constant.pwd + "<br><br>Please login with above credentials using this <a href=" + constant.webURL + " target='_blank'>link</a> and change the password on first login.<br><br>Thanks,<br>AG&P Team</body>");

    },
    mailBodyAssetsAssigned: function (username, pName, assetType, callback) {
        callback("<html><body>Dear " + username + ",<br>New " + assetType + "(s) have been Assigned to Project " + pName + ".<br><br>Thanks,<br>AG&P Team</body></html>", "Automatic Reply:" + assetType + " Assign")
    },
    mailBodyRecordRejected: function (userNames, record, body, project, date, attribute,/*  formAttributeKey, formAttributeValue, */ rejectRedirectUrl, callback) {
        callback("<html><body>Dear " + userNames + ",<br><br>" + record._doc.formName + " Record " + attribute + ' has been <span style="color: red;font-weight: bold;">Rejected</span>. Please find the details below<br><br>Project Name : ' + project.name + "<br>Date : " + date + "<br>Comments : " + body.comments /* + "<br>" + formAttributeKey + " : " + formAttributeValue */ + "<br>Please click <a href='" + rejectRedirectUrl + "'>here</a> to navigate to the project.<br><br>Thanks,<br>AG&P Team</body></html>", "Automatic Reply: Record has been Rejected by " + body.reviewer)
    },
    formTypes: ["Steel", "MDPE"],
    forms: {
        RowCleaningandGrading: {
            formId: "848822760000000000000000",
            formName: "Row Cleaning and Grading"
        },
        Stringing: {
            formId: "85250dab0000000000000000",
            formName: "Stringing"
        },
        Coating: {
            formId: "852e7ec10000000000000000",
            formName: "Coating"
        },
        Trenching: {
            formId: "853338ae0000000000000000",
            formName: "Trenching"
        },
        Lowering: {
            formId: "853f4ad80000000000000000",
            formName: "Lowering"
        },
        Backfilling: {
            formId: "88c7918c0000000000000000",
            formName: "Backfilling"
        },
        Radiography: {
            formId: "893c789a0000000000000000",
            formName: "NDT-Radiography"
        },
        Ultrasonic: {
            formId: "899a62220000000000000000",
            formName: "NDT-Ultrasonic"
        },
        DPT: {
            formId: "89a755200000000000000000",
            formName: "NDT-PT"
        },
        Hydrotest: {
            formId: "89d00ef50000000000000000",
            formName: "Hydrotest"
        },
        Crossings: {
            formId: "89d201050000000000000000",
            formName: "Crossings"
        },
        RestorationandMarker: {
            formId: "89d651570000000000000000",
            formName: "Restoration & Marker"
        },
        MPT: {
            formId: "b04f302e0000000000000000",
            formName: "NDT-MPT"
        },

        // uncomment for welder management
        WelderPerformanceQualification: {
            formId: "20c83bb20000000000000000",
            formName: "Welder Performance Qualification"
        },
        PELayingReport: {
            formId: "PELayingReport",
            formName: "PE Laying Report"
        },
        Pipe: {
            formId: "88db95af0000000000000000",
            formName: "Pipe",
            formCollectionName: 'steelpipes'

        },
        Welding: {
            formId: "88ec26d70000000000000000",
            formName: "Welding",
            formCollectionName: 'weldings'
        },
        Elbow: {
            formId: "88f4bc3b0000000000000000",
            formName: "Elbow",
            formCollectionName: 'steelelbows'
        },
        Cap: {
            formId: "88f9c6970000000000000000",
            formName: "Cap",
            formCollectionName: 'steelcaps'
        },
        Coupler: {
            formId: "88fd9aeb0000000000000000",
            formName: "Coupler",
            formCollectionName: 'steelcouplers'

        },
        Tee: {
            formId: "8900165e0000000000000000",
            formName: "Tee",
            formCollectionName: 'steeltees'

        },
        CNGStation: {
            formId: "891cc4af0000000000000000",
            formName: "CNG Station",
            formCollectionName: 'steelcngstations'

        },
        CityGasStation: {
            formId: "891e17610000000000000000",
            formName: "City Gas Station",
            formCollectionName: 'steelcitygasstations'

        },
        Reducer: {
            formId: "891f507c0000000000000000",
            formName: "Reducer",
            formCollectionName: 'steelreducers'

        },
        RegulatorStation: {
            formId: "8922728a0000000000000000",
            formName: "Regulator Station (DS)",
            formCollectionName: 'steelregulatorstations'

        },
        upstream: {
            formId: "4e59db520000000000000000",
            formName: "Upstream",
            formCollectionName: 'upstreams',
            // code:0

        },
        downstream: {
            formId: "4e5a82530000000000000000",
            formName: "Downstream",
            formCollectionName: 'downstreams'

        },
        Bend: {
            "formId": "8c0470e50000000000000000",
            "formName": "Bend",
            formCollectionName: 'bends'

        },
        CpTestStation: {
            "formId": "af954ba90000000000000000",
            "formName": "CP Test Station",
            formCollectionName: 'cpteststations'

        },
        CpAnodeStation: {
            "formId": "af975bb80000000000000000",
            "formName": "CP Anode Station",
            formCollectionName: 'cpanodestations'

        },
        DailyComments: {
            "formId": "8a75e61b0000000000000000",
            "formName": "Daily Comments"
        },
        miscellaneous: {
            "formId": "d6f9717e0000000000000000",
            "formName": "Miscellaneous",
        },
        RouteDesign: {
            "formId": "d6f6435d0000000000000000",
            "formName": "Route design and approval",
        },
        Restoration: {
            "formId": "89d651570000000000000000",
            "formName": "Restoration & Marker",
        },
        Weldrepair: {
            "formId": "3804db720000000000000000",
            "formName": "Welding repair activity",
        },
        survey: {
            "formId": "d6f7af3b0000000000000000",
            "formName": "Surveying and stacking the const",
        },
        dailyProgress: {
            "formId": "dailyprogress",
            "formName": "Dailyprogress"
        },
        drafting: {
            "formId": "0ad286d60000000000000000",
            "formName": "Drafting Form",
            formCollectionName: 'draftings'

        },
        valve: {
            "formId": "391607890000000000000000",
            "formName": "Valve",
            formCollectionName: 'valves'
        },
        WelderPerformanceReport: {
            "formName": "WelderPerformanceReport",
            "formId": "welderPerformanceReport"
        },
        steelDashboardReport: {
            "formName": "QC Dashboard",
            "formId": "steelDashboardReport"
        },
        insulationJoint: {
            "formName": "Insulating Joint",
            "formId": "358c86c30000000000000000"
        },
        flange: {
            "formName": "Flange",
            "formId": "cf34a7940000000000000000"
        },
        electroFusionReport: {
            "formName": "Electro-Fusion",
            "formId": "electroFusionReport"
        },
        LCNG: {
            "formName": "LCNG",
            "formId": "aff431790000000000000000"
        },
        NDT_MPT: {
            "formName": "NDT-MPT",
            "formId": "b04f302e0000000000000000"
        },
        AboveGroundPiping: {
            "formName": "Above Ground Piping",
            "formId": "afd1bccd0000000000000000"
        }

    },
    mdpeForms: {
        PipeMDPE: {
            "formId": "bda4ef710000000000000000",
            "formName": "Pipe",
            formCollectionName: 'mdpepipes'
        },
        // bda4ef710000000000000000

        /* 2 */
        ElbowMDPE: {
            "formId": "bdc452e10000000000000000",
            "formName": "Elbow",
            formCollectionName: 'mdpeelbows'

        },

        ReducerMDPE: {
            "formId": "bdc9a1070000000000000000",
            "formName": "Reducer",
            formCollectionName: 'mdpereducers'

        },
        /* 4 */
        CouplerMDPE: {
            "formId": "bdcdb4d20000000000000000",
            "formName": "Coupler",
            formCollectionName: 'mdpecouplers'


        },
        TeeMDPE: {
            "formId": "bdd04d260000000000000000",
            "formName": "Tee",
            formCollectionName: 'mdpetees'


        },

        SaddleMDPE: {
            "formId": "bdd927e20000000000000000",
            "formName": "Saddle",
            formCollectionName: 'mdpesaddles'

        },

        /* 7 */
        EndCap: {
            "formId": "bde02c820000000000000000",
            "formName": "End Cap",
            formCollectionName: 'endcapemdpes'

        },

        /* 8 */
        TransitionFittingMDPE: {
            "formId": "bde3273c0000000000000000",
            "formName": "Transition Fitting",
            formCollectionName: 'transitionfittingmdpes'

        },
        PEValveMDPE: {
            "formId": "bde74d390000000000000000",
            "formName": "PE Valve",
            formCollectionName: 'pevalvemdpes'


        },

        ServiceRegulatorMDPE: {
            "formId": "bde9bf7a0000000000000000",
            "formName": "Service Regulator",
            formCollectionName: 'serviceregulatormdpes'


        },

        /* 11 */
        MRSMDPE: {
            "formId": "bdf5c2360000000000000000",
            "formName": "MRS",
            formCollectionName: 'mrsmdpes'


        },

        /* 12 */
        DRSMDPE: {
            "formId": "be0049270000000000000000",
            "formName": "DRS",
            formCollectionName: 'drsmdpes'

        },

        /* 13 */
        MarkerMDPE: {
            "formId": "be0225da0000000000000000",
            "formName": "Marker",
            formCollectionName: 'markermdpes'

        },

        /* 14 */
        CommercialMetersMDPE: {
            "formId": "be0690b80000000000000000",
            "formName": "Commercial Meters",
            formCollectionName: 'commercialmetersmdpes'


        },
        DailyCommentsMDPE: {
            "formId": "5e38ef7b0000000000000000",
            "formName": " Daily Comments",
            formCollectionName: 'dailycommentsmdpes'
        },
        dailyProgress: {
            "formId": "mdpedailyprogress",
            "formName": "mdpeDailyprogress"
        },
        mdpeDashboardReport: {
            "formName": "QC Dashboard",
            "formId": "mdpeDashboardReport"
        },
        customer:{
            "formId":"aef180420000000000000000",
            "formName":"Customer"
        },
        dcu:{
            "formId":"2afe5d950000000000000000",
            "formName":"DCU"
        }
    },
    SteelPipeStatus: ["New", "Issued", "Consumed"],
    weldWidgetIds: {
        upstreamPipeNo: "Pipe No 1(Upstream)",
        downstreamPipeNo: "Pipe No 2(Downstream)",
        weldJointNumber: "Weld Joint Number",
        repairType: "Repair Type",
        rootPass: "Root Pass",
        hotPass: "Hot Pass",
        fillerPass: "Filler Pass",
        capPass: "Cap Pass",
        inspectionPerformed: "Weld Fitup Inspection",
        remarks: "Remarks",
        wpsNo: "WPS No",
        weldType: "Weld Type",
        status: "Status",
        upstreamFormId: "upstreamFormId",
        downstreamFormId: "downstreamFormId",
        welderId: "Welder Id",
        km: "KM",
        weldDate: "Weld Date",
        nextStep: "Next_Step"
    },
    WeldStatuses: {
        acceptable: 'Accepted',
        needRepair: 'Need Repair',
        underRTReview: 'Under RT Review',
        waitingforUT: 'Waiting for UT'
    },
    weldWidgetLabels: {
        sheetName: "Mainline Welding Report",
        heading: "MAINLINE WELDING REPORT",
        projectName: "Project Name",
        client: "Client",
        docNo: "Doc. No.",
        pmc: "Execution Partner",
        date: "Report Generated Date",
        contractor: "Contractor",
        reportNo: "Report No.",
        kmFrom: "KM from",
        electrodeBatchNo: "Electrode Batch No.",
        weather: "Weather",
        kmTo: "KM to",
        pipeSize: "Pipe Size & Specification",
        sno: "Sr. No.",
        pipeNo: "Pipe No. / Unique Id",
        heatNo: "Heat No.",
        coatingNo: "Coating No.",
        length: "Length (m)",
        bendDetail: "Bend Detail (in \u00B0)",
        weldJointNumber: "Weld Joint No.",
        fitupInspection: "Fitup Inspection",
        welderId: "Welder Id",
        welderNo: "Welder No.",
        rootPass: "Root Pass",
        hotPass: "Hot Pass",
        fillerPass: "Filler Pass",
        capPass: "Cap Pass",
        wpsNo: "WPS No.",
        remarks: "Remarks",
        progress: "PROGRESS",
        totalJointCompleted: "Total Joint(s) Completed",
        lengthInMeters: "Length in meter",
        today: "Today",
        previous: "Previous",
        cummulative: "Cumulative",
        remark: "Remark",
        jointNo: "Joint no.",
        filler1: "Filler 1",
        filler2: "Filler 2",
        capping1: "Capping 1",
        capping2: "Capping 2",
        voltage: "Voltage (In Volt)",
        current: "Current (In Ampere)",
        sign: "Sign",
        name: "Name"
    },
    pipeWidgetIds: {
        pipeNo: "Pipe No",
        coatingNo: "Coating No",
        heatNo: "Heat No",
        wallThickness: "Wall Thickness",
        length: "Length",
        bendDetail: "Bend Details",
        upstreamWeld: "upstreamWeld",
        downstreamWeld: "downstreamWeld",
        stringing: "Stringing",
        coating: "Coating Date",
        formId: "formId",
        stringingDate: "Stringing Date",
        lengthM: "Length (m)"
    },
    stringingWidgetIds: {
        pipeNo: "Id_7664913491",
        coatingNo: "Id_2301686949",
        heatNo: "Id_2735501675",
        wallThickness: "Id_5691767824",
        sectionLength: "Id_9825157255",
        date: "Id_1489384726"
    },
    coatingWidgetIds: {
        weldJointNumber: "Id_5892295256",
        batchNo_sleeveLot: "Id_1760056839",
        date: "Id_8383409832"
    },
    WelderPerformanceQualificationWidgetIds: {
        welderId: "welderId"
    },
    radiographyWidgets: {
        weldJointNumber: "Id_9516348963",
        wpsNo: "Id_7408642223",
        ndtAgencySign: "Id_4333139345",
        ndtAgencyName: "Id_1877757210",
        ndtAgencyDate: "Id_1995121405",
        segment: "Id_2498501649",
        welderNo: "Id_3143838734",
        observationInABSegment: "Id_8028530378",
        observationInBCSegment: "Id_3613959758",
        observationInCDSegment: "Id_9442246925",
        observationInDASegment: "Id_2181644018",
        typeOfRepair: "Type of Repair",
        referenceStandard: "Id_9764804932",
        radiationSource: "Id_3185010001",
        filmType: "Id_1429920994",
        sensitivity: "Id_5331473290",
        typeOfPanetrameter: "Id_8307829728",
        status: "Id_2686277068",
        utRequired: "Id_9844632096",
        testDate: "Id_7614285897"
    },
    radiographyStatuses: {
        accepted: "Accepted",
        notAccepted: "Not accepted",
        utYes: "Yes",
        utNo: "No"
    },
    ultrasonicWidgetLabels: {
        sheetName: "Ultrasonic Testing Report",
        heading: "ULTRASONIC TESTING REPORT",
        projectName: "Project Name",
        client: "Client",
        docNo: "Doc. No.",
        pmc: "Execution Partner",
        date: "Report Generated Date",
        contractor: "Contractor",
        reportNo: "Report No.",
        weather: "Weather",
        extentOfExamination: "Extent of examination",
        surfaceExamination: "Surface from which examination done",
        technique: "Technique",
        examinationDate: "Examination Date",
        weldType: "Type of Weld",
        startTime: "Start Time",
        endTime: "End Time",
        location: "Location",
        wallThickness: "Wall Thickness",
        weldingProcess: "Welding Process",
        pipeDiameter: "Dia Of Pipe",
        materialGrade: "Material Grade",
        flawDetector: "Flaw Detector",
        surfaceCondition: "Surface Condition",
        srNo: "Sr. no.",
        searchUnitCable: "Search Unit cable",
        length: "Length",
        calibrationValidity: "Calibration Validity",
        calibrationBlockIdentification: "Calibration block identification",
        blockCalibrationDate: "Block Calibration Date",
        couplant: "COUPLANT",
        applicationCode: "Applicable Code",
        specification: "Specification",
        transducer: "Transducer",
        degree0: "0\u00B0",
        degree45: "45\u00B0",
        degree60: "60\u00B0",
        degree70: "70\u00B0",
        degree80: "80\u00B0",
        freqency: "Frequency",
        crystalSize: "Crystal Size",
        twinOrSingle: "Twin/Single",
        calibrationSensitivity: "Calibration Sensitivity:",
        acceptanceStandard: "Acceptance Standard:",
        compressionWave: "Compression Wave:",
        calibrationStandard: "Calibration Standard:",
        backWallCalibration: "Calibrate To _________________ mm Screen width sensitivity set at _______________________ Back wall echo to full screen height plus DB value as indicated in table",
        shearWave: "Shear WaveE:",
        fullScreenCalibration: "Calibrate To _________________ mm Screen width sensitivity set at _______________________ full screen height from the mm hole in the _____________________ calibration block.",
        scanningTransfer: "Scanning and transfer loss DB values are as indicated in Table",
        refDB: "Ref DB",
        scanDB: "Scan DB",
        actualDB: "Actual DB",
        remarks: "Remarks",
        dampingReject: "Damping/Reject Setting",
        identification: "Identification",
        jointNo: "Joint No.",
        welderNo: "Welder No.",
        thickness: "Thickness",
        segmentLength: "Length/ Segment",
        observations: "Observations",
        results: "Results",
        name: "Name",
        sign: "Sign",
        ndtAgency: "NDT Agency"
    },
    ultrasonicWidgets: {
        jointNumber: "Id_7107366196",
        welderNo: "Id_5137136688",
        extentOfExamination: "Id_9327566507",
        surfaceExamination: "Id_6703803284",
        technique: "Id_7931517999",
        examinationDate: "Id_7219806204",
        segmentLength1: "Id_4785411612",
        segmentLength2: "Id_3535779847",
        observationInABSegment: "Id_2204818951",
        observationInBCSegment: "Id_3461912668",
        observationInCDSegment: "Id_4096269812",
        observationInDASegment: "Id_6357211203",
        status: "Id_6729392332"
    },
    ultrasonicWeldStatuses: {
        accepted: "Accepted",
        notAccepted: "Not Accepted"
    },
    mptWidgetLabels: {
        date: "Date",
        materialType: "Material Type",
        acceptanceCriteria: "Acceptance Criteria",
        contrastPaint: "Contrast Paint (Make)",
        contrastPaintBatchNo: "Contrast Paint Batch No",
        magneticInk: "Magnetic Ink (Make)",
        magneticInkBatchNo: "Magnetic Ink Batch No",
        weldNo: "Weld No",
        welderNo: "Welder No",
        size: "Size",
        results: "Results",
        thickness: "Thickness (Mm)"
    },
    mptWidgets: {
        date: "Id_3669790113",
        materialType: "Id_8168876512",
        acceptanceCriteria: "Id_3270002853",
        contrastPaint: "Id_9270386974",
        contrastPaintBatchNo: "Id_6662280604",
        magneticInk: "Id_7711106849",
        magneticInkBatchNo: "Id_8704917659",
        weldNo: "Id_1455754702",
        welderNo: "Id_4770782575",
        size: "Id_8551190874",
        results: "Id_1605722200",
        thickness: "Id_2664532609"
    },
    mptWeldStatuses: {
        accepted: "Accepted",
        rejected: "Rejected"
    },
    trenchingWidgets: {
        soilType: "Id_9400667323",
        sectionLength: "Id_9877005214",
        weldJointNumber: "Id_1109833595",
        trenchDepth: "Id_9708437483",
        date: "Id_1673229136"
    },
    upstreamWidgetIds: {
        downstreamPipe: "Downstream Pipe"
    },
    downstreamWidgetIds: {
        upstreamPipe: "Upstream Pipe"
    },
    loweringWidgetIds: {
        fieldProblem: "Id_6736513594",
        sectionLength: "Id_2968391615",
        jointNumberFrom: "Id_7748709308",
        jointNumberTo: "Id_8768782740",
        weldJointNumber: "Id_2736750530",
        topCover: "Id_9370696042"
    },
    dailyProgressLabels: {
        sheetName: "DPR",
        heading: "Daily Progress Report",
        client: "CLIENT",
        contractor: "CONTRACTOR",
        pmc: "Execution Partner",
        DPRDate: "DPR Date",
        reportGeneratedDate: "Report Generated Date",
        dprReportno: "DPR REPORT NO.",
        sno: "SL NO",
        activityDescription: "ACTIVITY DESCRIPTION",
        uom: "UOM",
        total: "TOTAL",
        remarks: "REMARKS",
        scope: "Scope",
        previous: "Pre",
        today: "Today",
        cummulative: "CUM",
        rowClearingAndGrading: "ROW Cleaning And Grading",
        trenching: "Trenching",
        stringing: "Stringing",
        lowering: "Lowering",
        backfilling: "Backfilling",
        dailyComments: "Daily Comments",
        ndtUltrasonic: "NDT-Ultrasonic",
        ndtRadiography: "NDT-Radiography",
        weldRepair: "Weld Repair Activity",
        weldRepairAttend: "Weld Repair Attend",
        weldRepairAccept: "Weld Repair Accept",
        coating: "Coating",
        pipe: "Pipe",
        welding: "Welding",
        mainlineWelding: "Mainline Welding",
        tieInWelding: "Tie-in",
        goldenJointWelding: "Golden Joint",
        elbow: "Elbow",
        cap: "Cap",
        coupler: "Coupler",
        tee: "Tee",
        cngStation: "CNG Station",
        cityGasStation: "City Gas Station",
        reducer: "Reducer",
        regularStation: "Regular Station",
        bend: "Bend",
        cpTestStation: "CP Test Station",
        cpAnodeStatin: "CP Anode Station",
        dragtingForm: "Drafting Form",
        valve: "Valve",
        constraintsList: "LIST OF CONSTRAINTS:",
        constraintDescription: "CONSTRAINT DESCRIPTION",
        responsibility: "RESPONSIBILITY",
        constraintOpenDate: "CONSTRAINT OPEN DATE",
        constraintClosingDate: "CONSTRAINT CLOSING DATE",
        notesLog: "NOTES/EVENTS LOG:",
        notesDescription: "NOTES DESCRIPTION",
        noteRecordDate: "NOTE/ EVENT RECORD DATE",
        meters: "m",
        numbers: "Nos.",
        saddle: "Saddle",
        transitionFitting: "Transition Fitting",
        serviceRegulator: "Service Regulator",
        mrs: "MRS",
        drs: "DRS",
        marker: "Marker",
        commercialMeters: "Commercial Meters"
    },
    weldRepairWidgetIds: {
        repairType: "Id_6712946157",
        weldJointNumber: "Id_8953245505",
        status: "Id_7555712943",
        repairWelderId: "Id_5684627329",
        reportNo: "Id_1563872751",
        dptDate: "Id_9210070257"
    },
    weldRepairStatuses: {
        accepted: "Accepted",
        notAccepted: "Not Accepted"
    },
    rowCleaningWidgetids: {
        length: "Id_8027990380",
        km: "Id_1156327817"
    },
    backFillingWidgetIds: {
        sectionLength: "Id_1567869128",
        jointNumberFrom: "Id_2427442970",
        jointNumberTo: "Id_1561851616",
        weldJointNumber: "Id_2542874873",
        warningMatLevel: "Id_5564557531"
    },
    dailyCommentsSteelWidgets: {
        comments: "Id_5563630673",
        date: "Id_9796638416"
    },
    mdpePipeWidgetIds: {
        startCoordinate: "Location_1919882321",
        endCoordinate: "Location_2756574979",
        intermediateCoordinatesTable: "Intermediate Coordinates",
        intermediateCoordinate: "Intermediate Coordinate",
        consumedLength: "Consumed Length (m)",
        coilNumber: "Coil Number/Batch Number"
    },
    dailyCommentsMDPEWidgets: {
        comments: "Comments",
        date: "Date"
    },
    hydrotestLabels: {
        heading: "Hydrotest",
        projectName: "Project Name",
        client: "Client",
        executionPartner: "Execution Partner",
        contractor: "Contractor",
        reportNo: "Report No",
        sno: "S.no.",
        name: "Name",
        signature: "Signature",
        photos: "Photos",
        remarks: "Remarks",
        date: "Report Generated Date",
        weldJointNumber: "Joint No.(s)"
    },
    hydrotestWidgetIds: {
        name: "Id_1589809346",
        signature: "Id_4718470100",
        photos: "Id_1644036307",
        remarks: "Id_3452111089",
        weldJointNumber: "Id_5774800404"
    },
    levelAndDGPS: {
        formId: "levelAndDGPS"
    },
    restorationLabels: {
        heading: "Restoration & Marker",
        projectName: "Project Name",
        client: "Client",
        executionPartner: "Execution Partner",
        contractor: "Contractor",
        reportNo: "Report No",
        sno: "S.no.",
        chainageFrom: "Chainage Number From",
        chainageTo: "Chainage Number To",
        preRestorationPhoto: "Pre Restoration Photo",
        postRestorationPhoto1: "Post restoration Photo 1",
        postRestorationPhoto2: "Post restoration Photo 2",
        name: "Name",
        weather: "Weather",
        signature: "Signature",
        markerTypes: "Type of markers",
        date: "Report Generated Date"
    },
    restorationWidgetIds: {
        chainageFrom: "Id_2077083219",
        chainageTo: "Id_9275688374",
        weather: "Id_7792171064",
        preRestorationPhoto: "Id_1573225191",
        postRestorationPhoto1: "Id_1876323982",
        postRestorationPhoto2: "Id_3509947417",
        markerTypes: "Id_7917267500",
        signature: "Id_3620599117",
        name: "Id_9856883341"
    },
    ndtPtWidgetIds: {
        jointNo: "Id_4255312805"
    },
    bendWidgetIds: {
        angle: "Angle",
        bendNo: "Bend Number"
    },
    crossingTestWidgetIds: {
        name: "Id_4963359839",
        signature: "Id_4329913394",
        photos: "Id_2394745855",
        remarks: "Id_8420023217",
        weldJointNumber: "Id_3788374188",
        TypeofCrossing: "Id_8569909082",
        preHydroDate: "Id_2422550481",
        preHydroReportNo: "Id_5021736814",
        startPoint: "Location_1245154013",
        endPoint: "Location_1310584689",
        crossingLength: "Id_8615397004"
    },
    crossingsGeoData: {
        "properties": {
            "icon": "Crossings"
        },
        "geometry": {
            "type": "LineString",
            "coordinates": []
        },
        "type": "Feature"
    },
    surveyingWidgetIds: {
        remarks: "Id_3478571554",
        location: "Location_4360452820"
    },
    routeDesignWidgetIds: {
        remarks: "Id_1364364465"
    },
    steelElbowWidgetIds: {
        elbowNo: "Elbow No"
    },
    steelCapWidgetIds: {
        capNo: "Cap No"
    },
    steelTeeWidgetIds: {
        batchNo: "Batch No"
    },
    cngStationWidgetIds: {
        name: "Name"
    },
    cityGasStationWidgetIds: {
        name: "Name"
    },
    steelReducerWidgetIds: {
        batchNo: "Batch No"
    },
    steelRegularStationWidgetIds: {
        batchNo: "Batch Number/ Lot No"
    },
    cpTestStationWidgetIds: {
        number: "Number"
    },
    cpAnodeStationWidgetIds: {
        position: "Position"
    },
    steelValveWidgetIds: {
        batchNo: "Batch No"
    },
    mdpeElbowWidgetIds: {
        batchNo: "Batch Number/ Lot No"
    },
    mdpeReducerWidgetIds: {
        batchNo: "Batch Number/ Lot No"
    },
    mdpeCouplerWidgetIds: {
        batchNo: "Batch Number/ Lot No"
    },
    mdpeTeeWidgetIds: {
        batchNo: "Batch Number/ Lot No"
    },
    mdpeSaddleWidgetIds: {
        batchNo: "Batch Number/ Lot No"
    },
    mdpeCapWidgetIds: {
        batchNo: "Batch Number/ Lot No"
    },
    mdpeTransitionFittingWidgetIds: {
        batchNo: "Batch Number/ Lot No"
    },
    peValveMdpeWidgetIds: {
        batchNo: "Batch Number/ Lot No"
    },
    mdpeServiceRegulatorWidgetIds: {
        batchNo: "Batch Number/ Lot No"
    },
    mdpeMRSWidgetIds: {
        batchNo: "Batch Number/ Lot No"
    },
    mdpeDRSWidgetIds: {
        batchNo: "Batch Number/ Lot No"
    },
    mdpeMarkerWidgetIds: {
        type: "Type"
    },
    mdpeCommercialMetersWidgetIds: {
        batchNo: "Batch Number/ Lot No"
    },
    customerWidgetIds: {
      customerType : "Id_4586392219"  
    },
    statusCodes: {
        successStatusCode: 200,
        mongoErrorStatusCode: 500,
        noDataStatusCode: 204,
        alreadyAvailable: 208

    },
    messages: {
        mailSuccess: "Mail Sent Successfully",
        mailFail: "Failed to send email",
        errResponseMessage: "Failed to fetch information",
        noDataFound: "No data found",
        pdfReportNG: "PDF report cannot be generated",
        excelReportNG: "Excel report cannot be generated",
        StoreUserCreationMessage: "Store User created successfully",
        VendorStoreUserCreationMessage: "Vendor Store User created successfully",
        StoreUserUpdationMessage: "Store User Updated successfully",
        VendorStoreUserUpdationMessage: "Vendor Store User Updated successfully",
        alreadyExists: "Username/email already exists",
        mailBodyForReports: "Dear User,<br><br> Please find requested reports in the attachement. <br><br>Thanks,<br>AG&P Team",
        dataInsertionMessage: "Data Inserted Successfully",
        recordUpdateSuccess: "Record Updated Successfully",
        dataDuplicatesFound: "Duplicates found",
        mdpeStoreReleaseMessage: { message: "Assets Released Successfully", status: 200 },
        noStoreFound: "No Store Found",
        assignedToProject: "Assigned to Project",
        deleteUploadedFile: { message: "Excel Deleted Successfully", status: 200 },
        deleteAssetMessage: "Asset (s) has been deleted",
        updatedAssetMessage: "Asset has been Updated"

    },
    userTypes: {
        StoreUserType: { type: 6, name: "Store User" }, //Store User
        QualityUserType: { type: 7, name: "Corporate Quality User" }, //Quality User and Corporate Quality User
        StoreType: { type: 8, name: "Vendor Store User" } //Store
    },
    mdpeAssetStatus: {
        newStatus: "New",
        issuedStatus: "Issued",
        partiallyConsumed: "Partially Consumed",
        consumed: "Consumed"
    },
    weldRepairStatus: {
        accepted: "Accepted"
    },
    weldTypes: {
        mainline: "Mainline",
        tieIn: "Tie-in",
        goldenJoint: "Golden joint"
    },
    steelAssetStatus: {
        newStatus: "New",
        issuedStatus: "Issued",
        partiallyConsumed: "Partially Consumed",
        consumed: "Consumed"
    },
    reportNames: {
        backfilling: "Backfilling",
        coating: "Coating",
        steelDPR: "Dailyprogress",
        DPT: "DyePenetration",
        lowering: "Lowering",
        welding: "Welding",
        mdpeDPR: "mdpeDailyprogress",
        peLaying: "PELayingReport",
        radiography: "Radiography",
        rowClearingAndGrading: "RowClearing",
        stringing: "Stringing",
        trenching: "Trenching",
        ultrasonic: "Ultrasonic",
        welderPerformance: "WelderPerformanceReport",
        crossings: "Crossings",
        hydrotest: "Hydrotest",
        restorationAndMarker: "Restoration & Marker",
        levelAndDGPS: "LevelDGPS",
        pipebook: "Pipebook",
        electroFusion: "Electro-Fusion"
    },
    uniqueIdKey: "uniqueId",
    QCStatus: {
        pending: "QC Pending",
        rejected: "QC Rejected",
        approved: "QC Approved",
        revalidated: "QC Revalidated",
        key: "QA/QC Status"
    },
    QCApprovalStatus: {
        approved: "Approved",
        rejected: "Rejected",
        reApproval: "Resubmitted",
        revalidated: "Revalidated"
    },
    QCDashboardLabels: {
        sheetName: "QC Dashboard",
        heading: "QC Dashboard Report",
        projectName: "Project Name",
        date: "Report Generated Date",
        sno: "Sr. No.",
        type: "TYPE",
        totalCount: "TOTAL COUNT",
        approved: "APPROVED",
        revalidated: "REVALIDATED",
        rejected: "REJECTED",
        pending: "PENDING"
    },
    electroFusionLabels: {
        sheetName: "Joint Inspection Report",
        heading: "Electro-Fusion Joint Inspection Report",
        project: "Project",
        client: "Client",
        contractor: "Contractor",
        tpia: "TPIA",
        ga: "GA:",
        area: "City/Town/Village:",
        location: "Location",
        efMachineDetails: "EF Machine Details",
        recordNo: "Record No.",
        date: "Report Generated Date",
        dateRange: "Date",
        dateFormat: "DD/MM/YYYY",
        srNo: "Sr No.",
        pipeOD: "Pipe O.D.",
        make: "Make",
        alignmentclamp: "Alignment Clamp Used",
        batchNo: "Batch No./Lot No.",
        modelNo: "Model No",
        machineSrNo: "Machine Sr No",
        calibrationDt: "Calibration Due Dt",
        jointNo: "Electro Fusion Joint No",
        welderNm: "Welder Name & Training Validity",
        heatingTime: "Heating Time Sec.",
        coolingTime: "Cooling Time Min.",
        visualObser: "Visual Observations",
        pipeFittingDetail: "Pipe Fitting Detail",
        sign: "Sign",
        name: "Name",
        designation: "Designation",
        preparedBy: "Prepared By",
        reviewedBy: "Reviewed By",
        approvedBy: "Approved By",
        imsTeam: "IMS Core Team(GA/Corporate)",
        cluster: "Cluster MR/HOD",
        format: "Format No / Rev. No : LIII-PEF-(PEP001-PEL001)-EFR-004/00",
        steeringCommitte: "Steering Committee"
    },
    electroFusionWidgetIds: {

        "Location": "Location",
        "PipeOD": "Pipe OD",
        "PipeFittingDetails": "Pipe Fitting Details",
        "pfMake": "Make",
        "AlignmentUsed": "Alignment Clamp Used",
        "BatchNo": "Batch No/Lot No",
        "EFMake": "EF Make", //no field
        "ModelNo": "Model No",
        "MachineSrno": "Machine Sr No",
        "Calibration": "Calibration Due Dt",
        "JointNo": "Joint No",
        "WelderName": "Welder Name & Training Validity Dt",
        // "id" : "Asset Id",
        // "id" : "Size (mm)",
        // "id" : "Installation date",
        // "id" : "Serial Number",
        // "id" : "Manufacturer",
        // "id" : "Leak detection test",
        // "id" : "Foundation",
        // "id" : "regulator Make",
        "EFJointNo": "Electro Fusion Join Number",
        "HeatingTime": "Heating time (sec)",
        "CoolingTime": "Cooling time (min)",
        "Temp": "Temperature",
        "EFMachine": "Electro Fusion Machine",
        // "id" : "Id_1487123812",
        // "id" : "Id_9330461117",
        // "id" : "Attachment",
        "EFMachineSrNo": "EF Machine Serial Number",
        "VisualObs": "Visual Observation"
    },
    latestApprovalDate: "latestApprovalDate",
    fileExportPath: "ThinkGasCustomizations/thinkgas-module/thinkgas-exports/files/project-files",
    postgresql: {
        fileUpload: {
            tableName: "file_upload",
            columns: {
                username: "userinfo",
                recordId: "featureid",
                featurename: "featurename",
                filename: "filename"
            }
        },
        status: {
            success: 1,
            error: 0
        },
        notConnected: "Postgreql connection unsuccessful"
    },
    dashBoardConstants: {
        allHeader: "<span style='font-weight: 600; color:#EB8256;'>GA Names : </span>",
        allBreakSpaces: "<span style='white-space: break-spaces'>",
        gaHeader: "<span style='font-weight: 600;color:#EB8256;'>GA Name : </span>",
        gaBreakSpaces: "<span style='white-space: break-spaces;' class='badge bg-light text-dark text-white my-1 mx-1'>",
        projectHeader: "<br><span style='font-weight: 600;color:#EB8256;'>Projects List :</span>",
        projectBreakSpaces: "<span style='white-space: break-spaces;'>",
        tagEnd: "</span>"

    },
    exportMailConfig: {
        successMail: true,
        noDataMail: true,
        errorLogMail: true,
        tgTeamsMail: "9471c94c.TRCCompanies.onmicrosoft.com@amer.teams.ms",
        schedulerMail: true
    },
    // uatObjectToBeRemoved: { "_id": ObjectID("61b826da248f8f50de6a9537"), "name": "test" },
    recordLogsTransactionStatus: {
        success: "success"
    },
    recordLogsTransactionType: {
        delete: "Delete",
        released: "Released",
        disassociatied: "Disassociated"
    },
    templateVersions: {
        '8c0470e50000000000000000': "3.1",    //bend
        '88f9c6970000000000000000': "3.0",   //cap   
        '88f4bc3b0000000000000000': "3.0",    //elbow
        '88db95af0000000000000000': "3.0", //pipe
        '891f507c0000000000000000': "3.0", // reducer
        '8900165e0000000000000000': "3.0", //tee
        '391607890000000000000000': "4.0",//valve
        'welders': '3.0',
        'users': '3.0',
        'bda4ef710000000000000000': '3.1', // coil
        'be0690b80000000000000000': '3.0',  //commercialmeters
        'be0049270000000000000000': '3.0', //drs
        'bdf5c2360000000000000000': '3.0', // mrs
        'bdcdb4d20000000000000000': '3.0',  //coupler
        'bdc452e10000000000000000': '3.0',  //elbow
        'bde02c820000000000000000': '3.0',   //end cap 
        'bde74d390000000000000000': '4.0', //pe valve
        'bdc9a1070000000000000000': '4.0', // reducer
        'bdd927e20000000000000000': '3.1',  //saddle
        'bde9bf7a0000000000000000': '3.0',  //service regulator
        'bdd04d260000000000000000': '3.0',//tee
        'bde3273c0000000000000000': '3.0',//transition fitting

    },
    mobileLogs_TTLIndex : (86400 * 60)

}


module.exports = constants;