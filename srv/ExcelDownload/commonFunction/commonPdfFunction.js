var commonFunc = require('../MainFiles/form');
const { Buffer } = require('buffer');
const axios = require("axios");
const { MongoClient } = require("mongodb");
const { ObjectId } = require('bson');
var path=require('path')
const steelcaps=require("../Mongoose/steelcap")
// const uri = "mongodb://Amiya:Amiya1999@74.225.222.62:27017/";
const uri = "mongodb+srv://azure:omJdbFpGU5RJBqQm@cluster1.qbami.mongodb.net/?retryWrites=true&w=majority&appName=Cluster1";
const client = new MongoClient(uri, { useNewUrlParser: true, useUnifiedTopology: true });




var welds = require('../Mongoose/welds');
var steelElbow = require('../Mongoose/steelelbow');
var steelcap = require('../Mongoose/steelcap');
var steelcoupler = require('../Mongoose/steelcoupler');
var steeltee = require('../Mongoose/steeltee');
var steelCNGStation = require('../Mongoose/steelcngstation');
var steelcityGasStation = require('../Mongoose/steelcitygasstation');
var steelReducer = require('../Mongoose/steelreducer');
var steelRegulatorStation = require('../Mongoose/steelregulatorstation');
var upstream = require('../Mongoose/upstream');
var downstream = require('../Mongoose/downstream');
var bend = require('../Mongoose/bend');
var cpTestStation = require('../Mongoose/cpteststation');
var cpAnodeStation = require('../Mongoose/cpanodestation');
// var steelPipes = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-steelPipes/models/steelPipes');
var valve = require('../Mongoose/valve');
var PipeMDPE = require('../Mongoose/mdpepipe');
var ElbowMDPE = require('../Mongoose/mdpeelbow');
var ReducerMDPE = require('../Mongoose/mdpereducer');
var CouplerMDPE = require('../Mongoose/mdpecoupler');
var TeeMDPE = require('../Mongoose/mdpetee');
var SaddleMDPE = require('../Mongoose/mdpesaddle');
var EndCap = require('../Mongoose/endcapmdpe');
var TransitionFittingMDPE = require('../Mongoose/transitionfittingmdpe');
var PEValveMDPE = require('../Mongoose/pevalvemdpe');
var ServiceRegulatorMDPE = require('../Mongoose/serviceregulatormdpe');
var MRSMDPE = require('../Mongoose/mrsmdpe');
var DRSMDPE = require('../Mongoose/drsmdpe');
var MarkerMDPE = require('../Mongoose/markermdpe');
var CommercialMetersMDPE = require('../Mongoose/commericalmetersmdpe')
var DailyCommentsMDPE = require('../Mongoose/dailyCommentsmdpe');
var Drafting = require('../Mongoose/drafting');
// var CommercialMetersMdpeStore = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-mdpestore/models/mdpecommercialmeter');
// var CouplerMdpeStore = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-mdpestore/models/mdpecouplerstore');
// var DrsMdpeStore = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-mdpestore/models/mdpedrsStore');
// var ElbowMdpeStore = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-mdpestore/models/mdpeelbowstore');
// var EndcapStore = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-mdpestore/models/mdpeendstore');
// var MarkerMdpeStore = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-mdpestore/models/mdpemarkerstore');
// var MrsMdpeStore = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-mdpestore/models/mdpemrsStore');
// var PEValveMdpeStore = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-mdpestore/models/mdpepevalvestore');
// var PipeMdpeStore = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-mdpestore/models/mdpepipestore');
// var ReducerMdpeStore = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-mdpestore/models/mdpereducerstore');
// var SaddlepMdpeStore = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-mdpestore/models/mdpesaddlestore');
// var ServiceRegulatorMdpeStore = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-mdpestore/models/mdpeserviceregulatorstore');
// var TeeMdpeStore = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-mdpestore/models/mdpeteestore');
// var TransitionFittingMdpeStore = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-mdpestore/models/mdpetransitionfittingstore');
// var BendSteelStore = require('../ThinkGasCustomizations/thinkgas-module/steelstore/models/steelbendstore');
// var ElbowSteelStore = require('../ThinkGasCustomizations/thinkgas-module/steelstore/models/steelelbowstore');
// var EndCapSteelStore = require('../ThinkGasCustomizations/thinkgas-module/steelstore/models/steelendcapstore');
// var ReducerSteelStore = require('../ThinkGasCustomizations/thinkgas-module/steelstore/models/steelreducerstore');
// var TeeSteelStore = require('../ThinkGasCustomizations/thinkgas-module/steelstore/models/steelteestore');
// var ValveSteelStore = require('../ThinkGasCustomizations/thinkgas-module/steelstore/models/steelvalvestore');

// var PdfPrinter = require('../../../../../node_modules/pdfmake/src/printer');
// var orgInfo = require("../models/organizationalinfo");
// var path = require('path');
// var fs = require('fs');
// var constants = require('../Common/constants');
// var exportFile = require('../shared/ExportsData/exportFiles');
// var ObjectID = require("bson-objectid");
// var moment = require('moment-timezone');
// const assert = require('assert');
// const mongodb = require('mongodb');
// var Grid = require('gridfs-stream');
// var Forms = require("../Forms/models/formsz");
// var sendAutomailwithAttachment = require("../utils/utils").sendAutomailwithAttachment;
// var Store = require('../Stores/models/store');
// var commonFunc = require('../Common/commonFunction');
// var welds = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-assets/models/welds');
// var steelElbow = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-assets/models/steelelbow');
// var steelcap = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-assets/models/steelcap');
// var steelcoupler = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-assets/models/steelcoupler');
// var steeltee = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-assets/models/steeltee');
// var steelCNGStation = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-assets/models/steelcngstation');
// var steelcityGasStation = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-assets/models/steelcitygasstation');
// var steelReducer = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-assets/models/steelreducer');
// var steelRegulatorStation = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-assets/models/steelregulatorstation');
// var upstream = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-assets/models/upstream');
// var downstream = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-assets/models/downstream');
// var bend = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-assets/models/bend');
// var cpTestStation = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-assets/models/cpteststation');
// var cpAnodeStation = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-assets/models/cpanodestation');
// var steelPipes = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-steelPipes/models/steelPipes');
// var valve = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-assets/models/valve');
// var PipeMDPE = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-assets/models/mdpepipe');
// var ElbowMDPE = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-assets/models/mdpeelbow');
// var ReducerMDPE = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-assets/models/mdpereducer');
// var CouplerMDPE = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-assets/models/mdpecoupler');
// var TeeMDPE = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-assets/models/mdpetee');
// var SaddleMDPE = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-assets/models/mdpesaddle');
// var EndCap = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-assets/models/endcapmdpe');
// var TransitionFittingMDPE = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-assets/models/transitionfittingmdpe');
// var PEValveMDPE = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-assets/models/pevalvemdpe');
// var ServiceRegulatorMDPE = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-assets/models/serviceregulatormdpe');
// var MRSMDPE = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-assets/models/mrsmdpe');
// var DRSMDPE = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-assets/models/drsmdpe');
// var MarkerMDPE = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-assets/models/markermdpe');
// var CommercialMetersMDPE = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-assets/models/commericalmetersmdpe')
// var DailyCommentsMDPE = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-assets/models/dailyCommentsmdpe');
// var Drafting = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-assets/models/drafting');
// var CommercialMetersMdpeStore = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-mdpestore/models/mdpecommercialmeter');
// var CouplerMdpeStore = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-mdpestore/models/mdpecouplerstore');
// var DrsMdpeStore = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-mdpestore/models/mdpedrsStore');
// var ElbowMdpeStore = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-mdpestore/models/mdpeelbowstore');
// var EndcapStore = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-mdpestore/models/mdpeendstore');
// var MarkerMdpeStore = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-mdpestore/models/mdpemarkerstore');
// var MrsMdpeStore = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-mdpestore/models/mdpemrsStore');
// var PEValveMdpeStore = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-mdpestore/models/mdpepevalvestore');
// var PipeMdpeStore = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-mdpestore/models/mdpepipestore');
// var ReducerMdpeStore = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-mdpestore/models/mdpereducerstore');
// var SaddlepMdpeStore = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-mdpestore/models/mdpesaddlestore');
// var ServiceRegulatorMdpeStore = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-mdpestore/models/mdpeserviceregulatorstore');
// var TeeMdpeStore = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-mdpestore/models/mdpeteestore');
// var TransitionFittingMdpeStore = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-mdpestore/models/mdpetransitionfittingstore');
// var BendSteelStore = require('../ThinkGasCustomizations/thinkgas-module/steelstore/models/steelbendstore');
// var ElbowSteelStore = require('../ThinkGasCustomizations/thinkgas-module/steelstore/models/steelelbowstore');
// var EndCapSteelStore = require('../ThinkGasCustomizations/thinkgas-module/steelstore/models/steelendcapstore');
// var ReducerSteelStore = require('../ThinkGasCustomizations/thinkgas-module/steelstore/models/steelreducerstore');
// var TeeSteelStore = require('../ThinkGasCustomizations/thinkgas-module/steelstore/models/steelteestore');
// var ValveSteelStore = require('../ThinkGasCustomizations/thinkgas-module/steelstore/models/steelvalvestore');

// var tasks = require('../tasks/models/tasks');
// var notificationmodel = require('../notifications/models/notificationmodel');
// var getdeviceKeysByUserName = require('../utils/utils').getdeviceKeysByUserName;
// var pushNotifications = require('../utils/utils').pushNotifications;
// var sendautomail = require('../utils/utils').sendautomail;
// var Users = require('../User/models/user');
// var async = require('async');
// var recordEditHistory = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-approvals/models/recordHistory');
// var WeldersModel = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-welders/models/welders');



var dynamicforms = '../Forms/dynamicforms';

var fonts = {
    Roboto: {
        normal: path.join(__dirname, '../', 'public', '/fonts/Roboto-Regular.ttf'),
        bold: path.join(__dirname, '../', 'public', '/fonts/Roboto-Medium.ttf'),
        italics: path.join(__dirname, '../', 'public', '/fonts/Roboto-Italic.ttf'),
        bolditalics: path.join(__dirname, '../', 'public', '/fonts/Roboto-MediumItalic.ttf')
    }
}
// var gfs;
// intiateGridfs();
// function intiateGridfs() {
//     mongodb.MongoClient.connect(constants.connectionURL, function (error, client) {
//         assert.ifError(error);
//         const db = client.db(constants.db);
//         gfs = Grid(db);
//     })
// }

// var orgDetails;
// fetchOrg_Details();
// function fetchOrg_Details() {
//     orgInfo.find({}, function (err, data) {
//         orgDetails = data[0];
//     })
// }

// function getOrgDetails() {
//     return orgDetails;
// }

// var printer = new PdfPrinter(fonts);

// function getRecordsForGeneration(body, callback) {
//     var query = {};

//     try {
//         var collection = require("../Forms/dynamicforms/" + body.formid + ".js");
//         if (body.records == "All") {
//             if (body.placeOfRecord == "Tasks" || body.placeOfRecord == "Projects") {
//                 //For the purpose of project(task) level generation
//                 if (body.assignmentId == "") {
//                     query = {
//                         // taskId: ObjectID(body.taskid)
//                         projectId: ObjectID(body.taskid)
//                     }
//                 }
//                 else {
//                     query = {
//                         workAssignmentId: ObjectID(body.assignmentId)
//                     }
//                 }

//                 if (body.status == "all") {

//                     query["$or"] = [{ status: 1 }, { status: 3 }]
//                 } else {
//                     query.status = body.status
//                 }
//             } else if (body.placeOfRecord == "Forms") {
//                 query = {
//                     submittedTime: {
//                         $gte: new Date(body.fromdate).toISOString(),
//                         $lte: new Date(new Date(body.todate).setDate(new Date(body.todate).getDate() + 1)).toISOString()
//                     },
//                     status: 1
//                 }
//                 if (body.user[0] != null) {
//                     query["submittedBy"] = { $in: body.user };
//                 }
//             }
//             //Condition added here for handling records based on Time
//             if (body.fromdate && body.todate) {
//                 var fromdate = parseInt(body.fromdate);
//                 var todate = parseInt(body.todate);
//                 fromdate = new Date(fromdate);
//                 fromdate = fromdate.toISOString();

//                 // todate = new Date(new Date(todate).setDate(new Date(todate).getDate() + 1));
//                 todate = new Date(todate);


//                 todate = todate.toISOString();

//                 query.submittedTime = { $gte: fromdate, $lte: todate };
//             }
//         }
//         else {
//             var recordIds = body.records.map(function (a) { return ObjectID(a) });
//             query = { _id: { $in: recordIds } }
//         }
//         collection.find(query, function (err, records) {
//             if (err) {
//                 callback({ message: "Something went wrong", status: 500 });
//             } else if (records.length) {
//                 callback(records);
//             }
//             else {
//                 callback({ "message": "No records found", status: 204 });
//             }
//         })
//     } catch (e) {
//         callback({ message: "Something went wrong", status: 500 });
//     }
// }

// function generatePDF(body, taskName, pageMargins, pageOrientation, pageSize, pdfinfo, content, styles, footerFunction, callback) {
//     var output_Filepath = "";
//     var fileName = (taskName + "-" + body.formName + "-" + Date.now()) + '.pdf'
//     // var fileName = Date.now() + '.pdf'
//     var finalLayout = {
//         pageMargins: pageMargins,
//         pageOrientation: pageOrientation,
//         pageSize: pageSize,
//         info: pdfinfo,
//         content: content,
//         styles: styles,
//         footer: footerFunction
//     };
//     var pdfDoc = printer.createPdfKitDocument(finalLayout);
//     output_Filepath = constants.FILE_DOWNLOADS_LOCATION + fileName;
//     pdfDoc.pipe(
//         fs.createWriteStream(constants.FILE_DOWNLOADS_LOCATION + fileName).on("error", (err) => {
//             callback({ message: "error in creating pdf", status: 500 });
//         })
//     );

//     pdfDoc.on('end', () => {
//         if (body.type == "download") {
//             var stat = fs.statSync(constants.FILE_DOWNLOADS_LOCATION + fileName);
//             var filesize = stat.size / 1024 / 1024;

//             var myObj = {
//                 fileName: fileName,
//                 size: filesize,
//                 userId: body.username,
//                 type: "pdf",
//                 formName: body.formName,
//                 placeOfRecord: body.placeOfRecord,
//                 fromDate: body.fromdate,
//                 toDate: body.todate,
//                 users: body.user,
//                 userType: body.userType,
//                 taskName: body.taskName,
//                 /* Added By GourishankarKaranam */
//                 category: body.category || null
//             };
//             if (body.placeOfRecord == "Forms") {
//                 myObj.typeOfRecord = "Submitted";
//             } else {
//                 myObj.typeOfRecord = body.status == 0 ? "Pending" : "Submitted";
//             }
//             exportFile.create(myObj, function (err, fileInfo) {
//                 if (err) {
//                     callback({ "message": "Pdf generation Failed", "status": 500 })
//                 } else {
//                     callback({ "filename": fileInfo, "status": 200 });
//                 }
//             })
//         }

//         else {
//             sendAutomailwithAttachment(body.sendTo, "Dear User,<br><br> Please find requested reports in the attachement.<br><br>Thanks,<br>AG&P Team ", "Reports", "" + output_Filepath + "", body.sendCC, function (callbackResponse) {
//                 if (callbackResponse == true) {
//                     callback({
//                         "message": "Mail sent successfully",
//                         "status": 200
//                     });
//                 } else {
//                     callback({
//                         "message": "Failed to send mail",
//                         "status": 500
//                     });
//                 }
//             });
//         }
//     });

//     pdfDoc.end();
// }

// function convertTimeStampToReadableDate(timestamp) {
//     return moment(new Date(timestamp)).tz("America/New_York").format("MM-DD-YYYY");
// }

// function getImageFromGridfs(recordId, fieldId, callback) {
//     gfs.findOne({
//         "metadata.recordId": ObjectID(recordId),
//         "metadata.fieldId": fieldId,
//     }, function (err, file) {
//         if (err) {
//             callback(orgDetails.staticPages[0].nopreview);
//         } else if (!file) {
//             callback(orgDetails.staticPages[0].nopreview);
//         } else {
//             var bufs = [];
//             var readStream = gfs.createReadStream({ _id: file._id });
//             readStream.on('open', function () {
//                 console.log('Starting download...');
//             });
//             readStream.on('data', function (chunk) {
//                 bufs.push(chunk);
//                 console.log('Loading...');
//             });
//             readStream.on('end', function () {
//                 console.log('ready to play');
//                 const fbuf = Buffer.concat(bufs);
//                 const base64 = "data:image/jpeg;base64," + fbuf.toString('base64');
//                 callback(base64)
//             });
//             readStream.on('error', function (err) {
//                 console.log('There was an error with the download' + err);
//                 callback(orgDetails.staticPages[0].nopreview);
//             });
//         }
//     })
// }

// function getImageFromGridfsbyTimestamp(recordId, fieldId, timestamp, callback) {
//     gfs.findOne({
//         "metadata.recordId": ObjectID(recordId),
//         "metadata.fieldId": fieldId,
//         "metadata.timestamp": Number(timestamp)
//     }, function (err, file) {
//         if (err) {
//             callback("N/A");
//         } else if (!file) {
//             callback("N/A");
//         } else {
//             var bufs = [];
//             var readStream = gfs.createReadStream({ _id: file._id });
//             readStream.on('open', function () {
//                 console.log('Starting download...');
//             });
//             readStream.on('data', function (chunk) {
//                 bufs.push(chunk);
//                 console.log('Loading...');
//             });
//             readStream.on('end', function () {
//                 console.log('ready to play');
//                 const fbuf = Buffer.concat(bufs);
//                 const base64 = "data:image/jpeg;base64," + fbuf.toString('base64');
//                 callback(base64)
//             });
//             readStream.on('error', function (err) {
//                 console.log('There was an error with the download' + err);
//                 callback("N/A");
//             });
//         }
//     })
// }

// function formDisplayField(formId, callback) {
//     Forms.findById({ _id: ObjectID(formId) }, function (err, formData) {
//         if (err) {
//             callback({ message: "Something went wrong", status: 500 });
//         }
//         else {
//             var displayField = formData.displayField[0].id;
//             callback(displayField);
//         }
//     })
// }

// function insertFileToGridfs(data, file, mediaDetails, callback) {
//     var path = file.path;
//     var buffer = fs.readFileSync(path);
//     var contentType1 = file.type;
//     var writestream = gfs.createWriteStream({
//         filename: file.name,
//         mode: "w",
//         content_type: contentType1,
//         metadata: {
//             fieldId: mediaDetails.fieldId,
//             recordId: ObjectID(data.recordId),
//             assignmentId: (data.assignmentId == undefined || data.assignmentId == "null") ? null : ObjectID(data.assignmentId),
//             offlineId: data.offlineId,
//             timestamp: mediaDetails.timeStamp ? mediaDetails.timeStamp : ""
//         }
//     });
//     fs.createReadStream(path).pipe(writestream);
//     writestream.on('close', function (file) {
//         fs.unlinkSync(path);
//         callback();
//     });
//     // writestream.on('error',function(err){
//     //     console.log("err",err);
//     //     nextId();
//     // })
// }

// function removeFileFromGridfs(data, file, mediaDetails, callback) {
//     gfs.findOne({
//         "metadata.recordId": ObjectID(data.recordId),
//         "metadata.fieldId": mediaDetails.fieldId,
//         "metadata.timestamp": mediaDetails.timeStamp
//     }, function (err, file) {
//         if (err) {
//             callback();
//         } else if (file) {
//             gfs.remove({
//                 "_id": file._id
//             }, function (err) {
//                 // console.log("file",file);
//                 callback()
//             })
//         } else {
//             callback();
//         }
//     })
// }

async function getBase64FromUrl(url) {
  const response = await axios.get(url, { responseType: "arraybuffer" });
  const base64 = Buffer.from(response.data, "binary").toString("base64");
  return `data:image/jpeg;base64,${base64}`; // adjust MIME if needed
}



async function getSignatureFromStore(imagepath,callback) {
    try {

        if (imagepath) {
            var imageField = imagepath;
            if (imageField) {
                getBase64FromUrl(imageField)
                    .then((base64Image) => {                        
                        callback(base64Image);
                    })
                    .catch((err) => {
                        callback("N/A");
                    });
            } else {
                callback("N/A");
            }
        } else {
            callback("N/A");
        }
    } catch (err) {
        return callback("N/A");
    }

    
}


function download(rslt, res) {
    exportFile.findById({ _id: ObjectID(rslt) }, { fileName: 1, type: 1 }, function (err, file) {
        if (err) {
            res.json(commonFunc.errorCallback);
        }
        else if (file.type == "excel") {
            //  var filepath = path.join(__dirname, '..', 'ReportFiles', '' + file.fileName + '');
            var filepath = constants.FILE_DOWNLOADS_LOCATION + file.fileName;

            var stat = fs.statSync(filepath);
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', 'attachment;filename=' + file.fileName + '');
            res.writeHead(200, {
                'Content-Type': 'application/excel',
                'Content-Length': stat.size
            });

            var readStream = fs.createReadStream(filepath);
            res.status(204);
            readStream.pipe(res);


        }
        else {
            // var filepath = path.join(__dirname, '..', 'filedownloads', '' + file.fileName + '');
            var filepath = constants.FILE_DOWNLOADS_LOCATION + file.fileName;

            var stat = fs.statSync(filepath);
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', 'attachment;filename=' + file.fileName + '');
            res.writeHead(200, {
                'Content-Type': 'application/pdf',
                'Content-Length': stat.size
            });

            var readStream = fs.createReadStream(filepath);
            res.status(204);
            readStream.pipe(res);
        }
    })
}

async function fetchAssetCollection(formId, callback) {
    switch (formId) {
        case commonFunc.forms.Welding.formId: {
            callback("SteelWelding");
            break;
        }
        case commonFunc.forms.Elbow.formId: {
            callback("SteelElbow");
            break;
        }
        case commonFunc.forms.Cap.formId: {
            callback("SteelCap");
            break;
        }
        case commonFunc.forms.Coupler.formId: {
            callback("SteelCoupler");
            break;
        }
        case commonFunc.forms.Tee.formId: {
            callback("SteelTee");
            break;
        }
        case commonFunc.forms.CNGStation.formId: {
            callback("SteelCngGas");
            break;  
        }
        case commonFunc.forms.CityGasStation.formId: {
            callback("SteelCityGasStation");
            break;
        }
        case commonFunc.forms.Reducer.formId: {
            callback("SteelReducer");
            break;
        }
        case commonFunc.forms.RegulatorStation.formId: {
            callback("SteelRegulatorStationDS");
            break;
        }
        case commonFunc.forms.Pipe.formId: {
            callback("SteelPipe");
            break;
        }
        case commonFunc.forms.upstream.formId: {
            callback("upstream");
            break;
        }
        case commonFunc.forms.downstream.formId: {
            callback("downstream");
            break;
        }
        case commonFunc.forms.Bend.formId: {
            callback("SteelBend");
            break;
        }
        case commonFunc.forms.CpTestStation.formId: {
            callback("SteelCPTestStation");
            break;
        }
        case commonFunc.forms.CpAnodeStation.formId: {
            callback("SteelCPAnodeStation");
            break;
        }
        case commonFunc.forms.valve.formId: {
            callback("SteelValve");
            break;
        }
        case commonFunc.mdpeForms.CommercialMetersMDPE.formId: {
            callback("MDPECommercialMeters");
            break;
        }
        case commonFunc.mdpeForms.CouplerMDPE.formId: {
            callback("MDPECoupler");
            break;
        }
        case commonFunc.mdpeForms.DRSMDPE.formId: {
            callback("MDPEDRS");
            break;
        }
        case commonFunc.mdpeForms.ElbowMDPE.formId: {
            callback("MDPEElbow");
            break;
        }
        case commonFunc.mdpeForms.EndCap.formId: {
            callback("MDPEEndCap");
            break;
        }
        case commonFunc.mdpeForms.MarkerMDPE.formId: {
            callback("MDPEMarker");
            break;
        }
        case commonFunc.mdpeForms.MRSMDPE.formId: {
            callback("MDPEIMSMRS");
            break;
        }
        case commonFunc.mdpeForms.PEValveMDPE.formId: {
            callback("MDPEPEValve");
            break;
        }
        case commonFunc.mdpeForms.PipeMDPE.formId: {
            callback("MDPEPipe");
            break;
        }
        case commonFunc.mdpeForms.ReducerMDPE.formId: {
            callback("MDPEReducer");
            break;
        }
        case commonFunc.mdpeForms.SaddleMDPE.formId: {
            callback("MDPESaddle");
            break;
        }
        case commonFunc.mdpeForms.ServiceRegulatorMDPE.formId: {
            callback("MDPEServiceRegulator");
            break;
        }
        case commonFunc.mdpeForms.TeeMDPE.formId: {
            callback("MDPETee");
            break;
        }
        case commonFunc.mdpeForms.TransitionFittingMDPE.formId: {
            callback("MDPETransitionFitting");
            break;
        }
        case commonFunc.mdpeForms.DailyCommentsMDPE.formId: {
            callback("MDPEDailyCommentsOptional");
            break;
        }
        case commonFunc.mdpeForms.customer.formId: {
            callback("MDPECustomer");
            break;
        }
        case commonFunc.forms.drafting.formId: {
            callback("SteelDraftingFormOptional");
            break;
        }
        case commonFunc.forms.WelderPerformanceQualification.formId: {
            callback("Welders");
            break;
        }
        default: {
            try {
                await client.connect();
                const record =await client.db("AGPTRIAL").collection('AssetsForm').find({ _id: ObjectId.createFromHexString(formId) }).toArray();
                
                var collectionName;
                if (record.length === 0 || !record.length) {
                    let ActRecord = await client.db("AGPTRIAL").collection('Activityforms').find({ _id: ObjectId.createFromHexString(formId) }).toArray();
                    collectionName = "Activity" + ActRecord[0].name.replace(/[^a-zA-Z0-9]/g, '')
                } else {
                    var equip=record[0].objectType || record.objectType || "Steel";
                    collectionName = equip + record[0].name.replace(/[^a-zA-Z0-9]/g, '')
                }
                const collection = collectionName;
                console.log(collection);
                callback(collection);
                break;
            }
            catch (e) {
                console.log("error here"+e)
                callback(commonFunc.errorCallback);
                break;
            }
        }
    }
}

function fetchAssetStore(formId) {
    return new Promise((resolve, reject) => {
        const storeMapping = {
            [commonFunc.mdpeForms.CommercialMetersMDPE.formId]: "MDPECommercialMetersStores",
            [commonFunc.mdpeForms.CouplerMDPE.formId]: "MDPECouplerStores",
            [commonFunc.mdpeForms.DRSMDPE.formId]: "MDPEDRSStores",
            [commonFunc.mdpeForms.ElbowMDPE.formId]: "MDPEElbowStores",
            [commonFunc.mdpeForms.EndCap.formId]: "MDPEEndCapStores",
            [commonFunc.mdpeForms.MRSMDPE.formId]: "MDPEMRSStores",
            [commonFunc.mdpeForms.PEValveMDPE.formId]: "MDPEPEValveStores",
            [commonFunc.mdpeForms.PipeMDPE.formId]: "MDPECoilStores",
            [commonFunc.mdpeForms.ReducerMDPE.formId]: "MDPEReducerStores",
            [commonFunc.mdpeForms.SaddleMDPE.formId]: "MDPESaddleStores",
            [commonFunc.mdpeForms.ServiceRegulatorMDPE.formId]: "MDPEServiceRegulatorStores",
            [commonFunc.mdpeForms.TeeMDPE.formId]: "MDPETeeStores",
            [commonFunc.mdpeForms.TransitionFittingMDPE.formId]: "MDPETransitionFittingStores",
            [commonFunc.forms.Bend.formId]: "SteelBendStores",
            [commonFunc.forms.Elbow.formId]: "SteelElbowStores",
            [commonFunc.forms.Cap.formId]: "SteelCapStores",
            [commonFunc.forms.Reducer.formId]: "SteelReducerStores",
            [commonFunc.forms.Tee.formId]: "SteelTeeStores",
            [commonFunc.forms.valve.formId]: "SteelValveStores",
            [commonFunc.forms.Pipe.formId]: "SteelPipe"
        };

        const storeName = storeMapping[formId];
        if (storeName) {
            resolve(storeName);
        } else {
            resolve({ message: "No Store Found", status: "204" });
        }
    });
}

function sendEmailAndPushNotification(taskId, assetType, action) {
    //action:"Assigned" or "Released"
    let actionMessage;
    if (action === "Released") {
        actionMessage = "released from";
    } else {
        actionMessage = "assigned to";
    }
    tasks.findById(taskId, function (err, task) {
        if (err) {
            // callback({status:1})
        }
        else {
            let usernames = task.users.map(x => x.username);
            async.parallel([
                function sendPushNotifications(cb) {
                    async.forEachSeries(usernames, function (user, nextUser) {
                        notificationmodelObject = new notificationmodel({
                            taskName: task.name,
                            taskId: task._id,
                            user: user,
                            actionType: "New " + assetType + "(s) has been " + actionMessage + " Project " + task.name
                        });
                        notificationmodelObject.save(function (err, notifyObj) {
                            getdeviceKeysByUserName([user], function (deviceIds) {
                                pushNotifications(deviceIds, "New " + assetType + "(s) has been " + actionMessage + " Project " + task.name, assetType + "(s) " + action, {
                                    notification: assetType + "(s) " + action,
                                    notificationObject: notificationmodelObject
                                });
                                nextUser();
                            })
                        })
                    }, function (err) {
                        cb();
                    })
                },
                function formInfo(cb) {
                    if (action === "Assigned") {
                        Users.find({ username: { $in: usernames } }, { email: 1, _id: 0, username: 1 }, function (err, usersData) {
                            if (err) {
                            } else {
                                // for(var i=0;i<mailIds.length;i++) {
                                async.forEachSeries(usersData, function (user, nextUser) {
                                    commonFunc.mailBodyAssetsAssigned(user.username, task.name, assetType, function (message, heading) {
                                        sendautomail(user.email, message, heading);
                                        nextUser();
                                    })
                                }, function (err) {
                                    cb();
                                })
                                // }
                            }
                        })
                    } else {
                        cb();
                    }

                }
            ], function (err) {
                if (!err) {
                    // callback({ status:0 });
                    console.log("sent email and push notifications");
                    return true;
                }
            })
        }
    })
}

function removeLocalFiles(filepath) {
    try {
        fs.statSync(filepath);

        fs.unlink(filepath, function (err) {
            if (err) {
                console.log(err);
            };
        });
    } catch (err) {
        console.log("err", err);
    }
}

function deleteGridfsDataByRecordId(recordId, callback) {
    gfs.files.find({
        "metadata.recordId": ObjectID(recordId)
    }).toArray(function (err, files) {
        if (err) {
            console.log("err", err);
            callback();
        } else if (files.length) {
            console.log("files", files);
            async.forEachSeries(files, function (file, nextFile) {
                gfs.remove({
                    "_id": file._id
                }, function (err) {
                    // console.log("file",file);
                    nextFile()
                })
            }, function (err) {
                callback();
            })
        } else {
            console.log("no multimedia data");
            callback();
        }
    })
}

function addAttachmentToGridfs(file, recordId, callback) {
    var path = file.path;
    var buffer = fs.readFileSync(path);
    var contentType1 = file.type;
    var writestream = gfs.createWriteStream({
        filename: file.name,
        mode: "w",
        content_type: contentType1,
        metadata: {
            fieldId: null,
            recordId: ObjectID(recordId),
            assignmentId: null,
            offlineId: null,
            timestamp: Date.now()
        }
    });
    fs.createReadStream(path).pipe(writestream);
    writestream.on('close', function (file) {
        callback();
    });
}

function recordEditHistoryFunc(data, recordType, callback) {
    recordEditHistory.create(data, function (err, history) {
        if (err) {
            console.log("err",err);
            callback({ message: "Something went wrong", status: 500 });
        }
        else {
            callback({ message: recordType + " edited successfully", status: 200 });
        }
    })
}

function exportImageForGIS(recordId, fieldId, timestamp, form, callback) {
    gfs.findOne({
        "metadata.recordId": ObjectID(recordId),
        "metadata.fieldId": fieldId,
        "metadata.timestamp": Number(timestamp)
    }, function (err, file) {
        if (err) {
            callback();
        } else if (!file) {
            callback();
        } else {
            createFolderIfNotExists(constants.dataExport.mediaPath + "/" + (form.externalName || form.formName), function (folderPath) {
                var bufs = [];
                var readStream = gfs.createReadStream({ _id: file._id });
                // readStream.on('end', function () {
                //     // callback(base64)
                //     let writestream = fs.createWriteStream(constants.dataExport.mediaPath+file.filename);
                //     readStream.pipe(writestream)
                // });
                let filename = recordId + timestamp + file.filename;
                filename = filename.length < 100 ? filename : filename.slice(filename.length - 60 + 1);
                let filePath = folderPath + "/" + filename;
                let writestream = fs.createWriteStream(filePath);
                readStream.pipe(writestream);
                readStream.on('end', function (data) {
                    // console.log(data);
                    // console.log("media export done");
                    callback(filePath, filename);
                })
                readStream.on('error', function (err) {
                    console.log('There was an error with the fetching Gridfs file' + err);
                    callback();
                });
            })
        }
    })
}

function createFolderIfNotExists(path, callback) {
    if (fs.existsSync(path)) {
        callback(path);
    } else {
        fs.mkdir(path, function (err) {
            console.log("err", err);
            callback(path)
        })
    }
}

function addFilesToGridfs(path, data, callback) {
    var writestream = gfs.createWriteStream(data);
    fs.createReadStream(path).pipe(writestream);
    writestream.on('close', function (file) {
        callback();
    });
}

function removeGISFilesFromGridfs(query, callback) {
    gfs.findOne(query, function (err, file) {
        if (err) {
            callback();
        } else if (file) {
            gfs.remove({
                "_id": file._id
            }, function (err) {
                // console.log("file",file);
                callback();
            })
        } else {
            callback();
        }
    })
}

function exportAttachmentsMedia(record, form, attachment, callback) {
    createFolderIfNotExists(constants.dataExport.mediaPath + "/" + (form.externalName || form.formName), function (folderPath) {
        var bufs = [];
        var readStream = gfs.createReadStream({ _id: attachment._id });

        // let filename = record._id + attachment.metadata.timestamp + attachment.filename;
        let filename = record._id + attachment.metadata.timestamp + attachment.filename.replace(/'/g, '');
        filename = filename.length < 100 ? filename : filename.slice(filename.length - 60 + 1);
        let filePath = folderPath + "/" + filename;
        let writestream = fs.createWriteStream(filePath);
        readStream.pipe(writestream);
        readStream.on('end', function (data) {
            callback(filePath, filename);

        })
        readStream.on('error', function (err) {
            console.log('There was an error with the fetching Gridfs file' + err);
            callback();
        });

    })
}
function fetchRecordAttachmentsForExport(recordId, callback) {

    gfs.files.find({ 'metadata.recordId': ObjectID(recordId), 'metadata.fieldId': null }).toArray(function (err, files) {

        if (err) {
            callback({ message: err, status: 500 });
        }
        else {
            callback(files)
        }
    })
}

module.exports = {
    // generatePDF: generatePDF,
    // getOrgDetails: getOrgDetails,
    // getRecordsForGeneration: getRecordsForGeneration,
    // convertTimeStampToReadableDate: convertTimeStampToReadableDate,
    // getImageFromGridfs: getImageFromGridfs,
    // getImageFromGridfsbyTimestamp: getImageFromGridfsbyTimestamp,
    // formDisplayField: formDisplayField,
    // insertFileToGridfs: insertFileToGridfs,
    // removeFileFromGridfs: removeFileFromGridfs,
    getSignatureFromStore: getSignatureFromStore,
    download: download,
    fetchAssetCollection: fetchAssetCollection,
    fetchAssetStore: fetchAssetStore,
    sendEmailAndPushNotification: sendEmailAndPushNotification,
    removeLocalFiles: removeLocalFiles,
    deleteGridfsDataByRecordId: deleteGridfsDataByRecordId,
    addAttachmentToGridfs: addAttachmentToGridfs,
    recordEditHistoryFunc: recordEditHistoryFunc,
    exportImageForGIS: exportImageForGIS,
    addFilesToGridfs: addFilesToGridfs,
    removeGISFilesFromGridfs: removeGISFilesFromGridfs,
    fetchRecordAttachmentsForExport: fetchRecordAttachmentsForExport,
    exportAttachmentsMedia: exportAttachmentsMedia
}
