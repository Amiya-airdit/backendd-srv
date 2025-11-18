var mailer = require("nodemailer");
var smtpTransport = require("nodemailer-smtp-transport");
// var express = require('express');
// var fs = require('fs');
// var deviceinfo = require('../deviceManagement/models/deviceManagement');
// var Users = require('../User/models/user');
// var apiKeyForPushNotifications = require('../Common/commonFunction').apiKeyForPushNotifications;
// var log = require('../logs/log')(module);
// var xlsxtojson = require('xlsx-to-json')
// var constants = require('../Common/constants');

var emailConfigurations = function (callback) {
	// var path = constants.smtpConfigFilePath;
	let defaultConfig = {
		"Host": "smtp.office365.com",
		"Port": "587",
		"Email": "noreply.qcm@think-gas.com",
		"Password": "Quk98571"
	}
	callback(defaultConfig);
	// xlsxtojson(
	// 	{
	// 		input: path, //the same path where we uploaded our file
	// 		output: null, //since we don't need output.json
	// 	},
	// 	function (err, result) {
	// 		if (err) {
	// 			log.error("Application error - Default smtp config used", err);
	// 			callback(defaultConfig);
	// 		} else if (result[0] && result[0].Host && result[0].Port && result[0].Email && result[0].Password) {
	// 			console.log(result);
	// 			callback(result[0]);
	// 		} else {
	// 			console.log(defaultConfig);
	// 			callback(defaultConfig);
	// 		}
	// 	})
}

var utils = {
	sendautomail: function (toemail, textBody, subject) {
		emailConfigurations(function (emailConfig) {
			var transport = mailer.createTransport(smtpTransport({
				host: emailConfig.Host,
				secureConnection: false, // use SSL                    
				//ssl : true,
				port: emailConfig.Port,
				auth: {
					user: emailConfig.Email,
					pass: emailConfig.Password
					/*user : "cardinghelpdesk@gmail.com",
				  pass : "MM@12345"*/
				}
			}));
			/*var transport = mailer.createTransport({
					host: "172.16.200.203",
					port: 25, // port for secure         
					"strictSSL": false,
					"requireTLS": true,
					"tls": {
						"rejectUnauthorized": false
					},
			
				});*/

			var mail = {
				//from :"sw_gis_admin@tatapower.com",
				from: emailConfig.Email,
				to: toemail,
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
	},

	//sendAutomailwithAttachment: function(toemail,textBody,subject,file,cc,cc1,cc2,cc3,cc4,callback)
	sendAutomailwithAttachment: function (toemail, textBody, subject, file, cc, callback) {

		console.log(new Date().toISOString(), "in email");
		emailConfigurations(function (emailConfig) {
			// var transport = mailer.createTransport(smtpTransport({
			// 	host: emailConfig.Host,
			// 	secureConnection: false, // use SSL                    
			// 	//ssl : true,
			// 	port: emailConfig.Port,
			// 	auth: {
			// 		user: emailConfig.Email,
			// 		pass: emailConfig.Password
			// 	}
			// }));

			/*var transport = mailer.createTransport({
					host: "172.16.200.203",
					port: 25, // port for secure         
					"strictSSL": false,
					"requireTLS": true,
					"tls": {
						"rejectUnauthorized": false
					},
			
				});*/
			// var mail = {
			// 	from: /* "AG&P<pdteam.mm@gmail.com>" */  emailConfig.Email,
			// 	//from :"pdteam.mm@gmail.com",
			// 	to: toemail,
			// 	cc: cc,
			// 	subject: subject,
			// 	html: textBody,
			// 	attachments: [
			// 		{   // filename and content type is derived from path
			// 			path: file
			// 			//  filename: "records.pdf",
			// 			//contents: new Buffer(file, 'base64')
			// 		}
			// 	]
			// }

			/*var mail = {
					//from : "Formsz App<pdteam.mm@gmail.com>",
					//from :"pdteam.mm@gmail.com",
					from :"sw_gis_admin@tatapower.com",
					to : toemail,
					//-->Uma:Modified
					// cc:[cc,cc1,cc2,cc3,cc4],
					cc:cc,
					//<-- End
					subject : subject,
					html : textBody,
					attachments: [  
					 {   // filename and content type is derived from path
						path: file
					 //  filename: "records.pdf",
					   //contents: new Buffer(file, 'base64')
					} 
					]   
			}*/

			console.log(new Date().toISOString(), "after email config");
			// const transport = mailer.createTransport({
			// 	service: "gmail",
			// 	auth: {
					// user: "kalaikovanb143@gmail.com",
					// pass: "jkph uixx uemx sxbc",
			// 	},
			// });

			const transport = mailer.createTransport(smtpTransport({
				service: "gmail",
				auth: {
					user: "kalaikovanb143@gmail.com",
					pass: "jkph uixx uemx sxbc",
				}
			}));
			
			console.log(new Date().toISOString(), "before mail variable");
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
			
			console.log(new Date().toISOString(), "Before transport process");

			transport.sendMail(mail, function (error, response) {
				if (error) {
					console.log(error);

					//return false;
					callback(false);

				} else {
					console.log("mail sent success");

					console.log(new Date().toISOString(), "sent success");
					transport.close(); 
					console.log(new Date().toISOString(), "sent closed");
					//return true;
					callback(true)
				}



			});
		})
	},

	sendautomailwithcc: function (toemail, textBody, subject, cc) {
		emailConfigurations(function (emailConfig) {
			var transport = mailer.createTransport(smtpTransport({
				host: emailConfig.Host,
				secureConnection: false, // use SSL                    
				//ssl : true,
				port: emailConfig.Port,
				auth: {
					user: emailConfig.Email,
					pass: emailConfig.Password
					/*user : "cardinghelpdesk@gmail.com",
				  pass : "MM@12345"*/
				}
			}));
			/*var transport = mailer.createTransport({
				  host: "172.16.200.203",
				  port: 25, // port for secure         
				  "strictSSL": false,
				  "requireTLS": true,
				  "tls": {
					  "rejectUnauthorized": false
				  },
			
			  });*/

			var mail = {
				//from :"sw_gis_admin@tatapower.com",
				from: emailConfig.Email,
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
	},

	resformatpagination: function (res, statuscode, message, data, success, totcount, pageno) {
		var resformat = {
			StatusCode: statuscode,
			message: message,
			success: success,
			data: data,
			PageNo: pageno,
			Totcount: totcount

		}
		return res.json(resformat);
	},
	pushNotifications: function (ids, body, title, data) {
		var FCM = require('fcm-node');
		//var apiKey = 'AIzaSyA2n_wWHrJkCfriFJqojhCTqfBzH4nlA-8';
		var apiKey = apiKeyForPushNotifications;
		var fcm = new FCM(apiKey);

		var message = { //this may vary according to the message type (single recipient, multicast, topic, et cetera)var 
			registration_ids: ids,

			collapse_key: 'TPCLDFormsz Notification',
			notification: {
				"body": body,
				"title": title,
				"click_action": "FCM_PLUGIN_ACTIVITY",
				"icon": "myicon"

			},

			data: data
		};

		fcm.send(message, function (err, messageId) {
			if (err) {
				console.log("Something has gone wrong!", err);
			} else {
				console.log("Sent with message ID: ", messageId);
			}
		});

	},
	getdeviceKeys: function (userGroupname, callback) {
		var keys = [];
		Users.distinct('_id', { groupname: userGroupname }, function (err, post) {

			deviceinfo.find({ userId: { $in: post } }, function (err, post1) {

				if (post1) {
					for (var i = 0; i < post1.length; i++) {
						keys.push(post1[i].deviceKey);
					}
				}

				callback(keys);
			});

		});
		return keys;
	},

	getdeviceKeysByUser: function (id, callback) {
		var keys = [];
		deviceinfo.find({ userId: { $in: id } }, function (err, post1) {
			if (post1.length > 0) {

				post1.forEach(function (grouplist) {
					keys.push(grouplist.fcmKey);

				});
			}
			callback(keys);
		});
		return keys;
	},

	getdeviceKeysByUserName: function (names, callback) {
		var keys = [];
		Users.distinct("_id", { username: { $in: names }, type: "2" }, function (err, userids) {
			if (userids.length > 0) {
				deviceinfo.find({ userId: { $in: userids } }, function (err, post1) {
					if (post1.length > 0) {

						post1.forEach(function (grouplist) {
							keys.push(grouplist.fcmKey);

						});
					}
					callback(keys);
				});

			}
			else {
				console.log("im in else");


			}
		})

		return keys;
	},
	generatePassword: function () {
		var length = 8,
			charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",
			retVal = "";
		for (var i = 0, n = charset.length; i < length; ++i) {
			retVal += charset.charAt(Math.floor(Math.random() * n));
		}

		return retVal;
	},

	//defoultimageurl:"store/0672077b0000000000000000"
	defoultimageurl: "store/2fdf84640000000000000000"

};
module.exports = utils;
