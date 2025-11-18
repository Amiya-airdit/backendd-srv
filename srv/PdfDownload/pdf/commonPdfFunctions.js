var PdfPrinter = require('../../../node_modules/pdfmake/src/printer');
var path = require('path');
var fs = require('fs');
const axios = require("axios");
var ObjectID = require("bson-objectid");
const { ObjectId } = require('bson');
// var moment = require('moment-timezone');
const assert = require('assert');
const os = require('os');
const mongodb = require('mongodb');
var constants = require('../Common/constants');
const { MongoClient, GridFSBucket } = require("mongodb");
const Grid = require('gridfs-stream');
// const uri = "mongodb://Amiya:Amiya1999@74.225.222.62:27017/";
const uri = "mongodb+srv://azure:omJdbFpGU5RJBqQm@cluster1.qbami.mongodb.net/?retryWrites=true&w=majority&appName=Cluster1";
const client = new MongoClient(uri, { useNewUrlParser: true, useUnifiedTopology: true });
var sendAutomailwithAttachment = require("../pdf/utils/utils").sendAutomailwithAttachment;

const { BlobServiceClient, StorageSharedKeyCredential, generateBlobSASQueryParameters, BlobSASPermissions } = require('@azure/storage-blob');
const connectionString = "DefaultEndpointsProtocol=https;AccountName=agpcgpdevqa;AccountKey=QJlMO+so0Wm4Dbgt8L4UWFEfMNS4ZBA/zaAQ76S9IT+08VTppAaBYgiQfvBNNxffyy245TgA4+p7+AStyxcpeQ==;EndpointSuffix=core.windows.net";


// // var Grid = require('gridfs-stream');
// var Forms = require("../Forms/models/formsz");
// var commonFunc = require('../Common/commonFunction');
// var tasks = require('../tasks/models/tasks');
// var notificationmodel = require('../notifications/models/notificationmodel');
// var getdeviceKeysByUserName = require('../utils/utils').getdeviceKeysByUserName;
// var pushNotifications = require('../utils/utils').pushNotifications;
// var sendautomail = require('../utils/utils').sendautomail;
// var Users = require('../User/models/user');
var async = require('async');

var fonts = {
    Roboto: {
        normal: path.join(__dirname, '../', 'public', '/fonts/Roboto-Regular.ttf'),
        bold: path.join(__dirname, '../', 'public', '/fonts/Roboto-Medium.ttf'),
        italics: path.join(__dirname, '../', 'public', '/fonts/Roboto-Italic.ttf'),
        bolditalics: path.join(__dirname, '../', 'public', '/fonts/Roboto-MediumItalic.ttf')
    }
}

let gfsBucket;
async function initGridfs() {
    try {
        const client = await mongodb.MongoClient.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true });
        const db = client.db("AGPTRIAL");
        gfsBucket = new mongodb.GridFSBucket(db, {
            bucketName: 'fs'
        });
        console.log("GridFSBucket initialized");
    } catch (error) {
        console.error('Error initializing GridFSBucket:', error);
        throw error;
    }
}
// initGridfs();

async function getImageFromGridfsbyTimestamp(recordId, fieldId, timestamp, callback) {
    try {
        if (!gfsBucket) {
            throw new Error('GridFSBucket is not initialized');
        }

        const fileCursor = gfsBucket.find({
            "metadata.recordId": ObjectId.createFromHexString(recordId),
            "metadata.fieldId": fieldId,
            "metadata.timestamp": Number(timestamp)
        });
        const file = await fileCursor.next();
        if (!file) {
            return callback("N/A");
        }

        let bufs = [];
        let contentType = file.contentType;
        const fileRecord = await client.db("AGPTRIAL").collection("fs.chunks")
            .findOne({ files_id: file._id }, { projection: { data: 1 } });
        if (fileRecord) {
            let base64Data = `data:${contentType};base64,` + fileRecord.data.toString('base64');
            if (base64Data)
                callback(base64Data)
            else
                callback("N/A")
        }else{
            callback("N/A")
        }

        // return
        // const downloadStream = gfsBucket.openDownloadStream(file._id);
        // let base64String;
        // downloadStream.on('data', function (chunk) {
        //     bufs.push(chunk);
        //     base64String = chunk.toString('base64');
        // });

        // downloadStream.on('end', function () {
        //     console.log('Download complete');
        //     try {
        //         const fbuf = Buffer.concat(bufs);  // Concatenate the buffers
        //         const base64 = `data:image/jpeg;base64,` + bufs.toString('base64');
        //         console.log("jjjjj");
        //         callback(base64);
        //     } catch (err) {
        //         console.error('Error converting buffer to base64:', err);
        //         callback("N/A");
        //     }
        // });

        // downloadStream.on('error', function (err) {
        //     console.error('There was an error with the download:', err);
        //     callback("N/A");
        // });

    } catch (error) {
        console.error('Error fetching file:', error);
        callback("N/A");
    }
}

var orgDetails;
fetchOrg_Details();
async function fetchOrg_Details() {
    const record = await client.db("AGPTRIAL").collection('OrganizationInfo').find().toArray();
    orgDetails = record[0];
}

function getOrgDetails() {
    return orgDetails;
}

var printer = new PdfPrinter(fonts);

async function getRecordsForGeneration(body, callback) {
    var query = {};

    try {
        await client.connect();
        const record = await client.db("AGPTRIAL").collection('AssetsForm').find({ _id: ObjectId.createFromHexString(body.formid) }).toArray();
        var collection;
        if (record.length === 0 || !record.length) {
            let ActRecord = await client.db("AGPTRIAL").collection('Activityforms').find({ _id: ObjectId.createFromHexString(body.formid) }).toArray();
            collection = "Activity" + ActRecord[0].name.replace(/[^a-zA-Z0-9]/g, '')
        } else {
            var equip = record[0].objectType || record.objectType || "Steel";
            collection = equip + record[0].name.replace(/[^a-zA-Z0-9]/g, '')
        }
        if (body.records == "All") {
            if (body.placeOfRecord == "Tasks" || body.placeOfRecord == "Projects") {
                if (body.assignmentId == "") {
                    var projectId = body?.taskid || body?.projectId;
                    query = {
                        projectId: ObjectId.createFromHexString(projectId.toString())
                    }   
                }
                else {
                    query = {
                        workAssignmentId: ObjectId.createFromHexString(body.assignmentId)
                    }
                }

                // if (body.status == "all") {

                //     query["$or"] = [{ status: 1 }, { status: 3 }]
                // } else {
                //     query.status = body.status
                // }
            } else if (body.placeOfRecord == "Forms") {
                try{
                    query = {
                        submittedTime: {
                            $gte: new Date(new Date(body.fromdate).setHours(0, 0, 0, 0)).toISOString(),
                            $lte: new Date(new Date(body.todate).setHours(23, 59, 59, 999)).toISOString()
                        },
                        status: 1
                    }
                }catch(e){
                    query = {
                        submittedTime: {
                            $gte: new Date(body.fromdate).toISOString(),
                            $lte: new Date(new Date(body.todate).setDate(new Date(body.todate).getDate() + 1)).toISOString()
                        },
                        status: 1
                    }
                }
                
                if (body.user[0] != null) {
                    query["submittedBy"] = { $in: body.user };
                }
            }
            if (body.fromdate && body.todate) {
                var fromdate = parseInt(body.fromdate);
                var todate = parseInt(body.todate);
                fromdate = new Date(fromdate);
                fromdate = fromdate.toISOString();
                todate = new Date(todate);
                todate = todate.toISOString();

                query.submittedTime = { $gte: fromdate, $lte: todate };
            }
        }
        else {
            var recordIds = body.records.map(function (a) { return ObjectId.createFromHexString(a) });
            query = { _id: { $in: recordIds } }
        }
        const records = await client.db("AGPTRIAL").collection(collection).find(query).toArray();
        if (records.length > 0) {
            callback(records);
        } else {
            callback({ message: "No records found", status: 204 });
        }
    } catch (e) {
        callback({ message: "Something went wrong", status: 500 });
    }
}

// function generatePDF(body, taskName, pageMargins, pageOrientation, pageSize, pdfinfo, content, styles, footerFunction, callback) {
//     try {
//         const fileName = `${taskName}-${body.formName}-${Date.now()}.pdf`;
//         const tempDir = os.tmpdir();
//         const output_Filepath = path.join(tempDir, fileName);
//         // const output_Filepath = path.join(__dirname + "/ReportFiles", fileName);
//         const finalLayout = {
//             pageMargins: pageMargins,
//             pageOrientation: pageOrientation,
//             pageSize: pageSize,
//             info: pdfinfo,
//             content: content,
//             styles: styles,
//             footer: footerFunction
//         };
//         const pdfDoc = printer.createPdfKitDocument(finalLayout);
//         console.log(output_Filepath+"filepath");
//         const writeStream = fs.createWriteStream(output_Filepath);
//         writeStream.on("error", (err) => {
//             return callback({ message: "Error in creating PDF", status: 500 });
//         });
//         console.log("sucessfulled")
//         pdfDoc.pipe(writeStream);
//         pdfDoc.on('end', async () => {
//             try {
//                 if (body.type === "download") {
//                     const stat = fs.statSync(output_Filepath);
//                     const filesize = stat.size / (1024 * 1024);
//                     var base64;
//                     convertFileToBase64AndDelete(output_Filepath, (result) => {
//                         if (result.success) {
//                             base64=result.base64
//                         } else {
//                             console.error(result.message, result.error);
//                         }
//                     });
//                     console.log("bbbb");
//                     const myObj = {
//                         fileName: fileName,
//                         size: filesize,
//                         userId: body.username,
//                         type: "pdf",
//                         formName: body.formName,
//                         placeOfRecord: body.placeOfRecord,
//                         fromDate: body.fromdate,
//                         toDate: body.todate,
//                         users: body.user,
//                         userType: body.userType,
//                         taskName: body.taskName,
//                         category: body.category || null,
//                         typeOfRecord: body.placeOfRecord === "Forms" ? "Submitted" : body.status == 0 ? "Pending" : "Submitted"
//                     };
//                     await client.connect();
//                     const result = await client.db("AGPTRIAL").collection("exportfiledetails").insertOne(myObj);
//                     if (result.insertedId) {
//                         const savedData = await client.db("AGPTRIAL").collection("exportfiledetails").findOne({ _id: result.insertedId });
//                         return callback({ result: {...savedData,base64}, status: 200, message: "File Saved and Uploaded Successfully" });
//                         // return callback({ result: { ...savedData }, status: 200, message: "File Saved and Uploaded Successfully" });
//                     } else {
//                         // return callback({ result: { ...result }, status: 204, message: "File Saved but Failed to Upload in DB" });
//                         return callback({ result: {...result,base64}, status: 204, message: "File Saved but Failed to Upload in DB" });
//                     }

//                 } else {
//                     sendAutomailwithAttachment(
//                         body.sendTo,
//                         "Dear User,<br><br> Please find requested reports in the attachment.<br><br>Thanks,<br>AG&P Team",
//                         "Reports",
//                         output_Filepath,
//                         body.sendCC,
//                         function (callbackResponse) {
//                             if (callbackResponse === true) {
//                                 return callback({ message: "Mail sent successfully", status: 200 });
//                             } else {
//                                 return callback({ message: "Failed to send mail", status: 500 });
//                             }
//                         }
//                     );
//                 }
//             } catch (err) {
//                 return callback({ message: "Error processing PDF", status: 500 });
//             }
//         });

//         pdfDoc.end();
//     } catch (error) {
//         console.error("Error generating PDF:", error);
//         callback({ message: "Internal server error", status: 500 });
//     }
// }

// async function uploadToAzureBlob(filePath, fileName) {
//     const blobServiceClient = BlobServiceClient.fromConnectionString(connectionString);
//     const containerName = 'qam-files';
//     const directoryPath = 'ExcelFile';
//     const blobName = `${directoryPath}/${fileName}`;

//     const containerClient = blobServiceClient.getContainerClient(containerName);
//     await containerClient.createIfNotExists();
//     const blockBlobClient = containerClient.getBlockBlobClient(blobName);
//     const data = fs.readFileSync(filePath);

//     await blockBlobClient.uploadData(data, {
//         blobHTTPHeaders: {
//             blobContentType: 'application/pdf',
//         },
//     });

//     console.log(`${fileName} uploaded to Azure Blob Storage successfully.`);
// }

async function uploadToAzureBlob(filePath, fileName) {

    const record = await client.db("AGPTRIAL").collection('AzureKey').find().toArray();
    const accountName = record[0].accountName;
    const accountKey = record[0].accountKey;

    const blobServiceClient = BlobServiceClient.fromConnectionString(connectionString);
    const containerName = 'qam-files';
    const directoryPath = 'ExcelFile';
    const blobName = `${directoryPath}/${fileName}`;

    const containerClient = blobServiceClient.getContainerClient(containerName);
    await containerClient.createIfNotExists();
    const blockBlobClient = containerClient.getBlockBlobClient(blobName);
    const data = fs.readFileSync(filePath);

    await blockBlobClient.uploadData(data, {
        blobHTTPHeaders: {
            blobContentType: 'application/pdf',
            blobContentDisposition: `attachment; filename="${fileName}"`, 
        },
    });

    // Generate SAS token with download permission
    const sharedKeyCredential = new StorageSharedKeyCredential(accountName, accountKey);
    const sasToken = generateBlobSASQueryParameters({
        containerName,
        blobName,
        permissions: BlobSASPermissions.parse("r"), // Read permission
        expiresOn: new Date(new Date().valueOf() + 5 * 60 * 1000) // 5 minutes expiration
    }, sharedKeyCredential).toString();

    // Construct the URL with SAS token
    const downloadUrl = `${blockBlobClient.url}?${sasToken}`;

    console.log(`${fileName} uploaded to Azure Blob Storage successfully.`);
    console.log(`File can be downloaded directly from: ${downloadUrl}`);

    return downloadUrl; // Return the download URL
}

function generatePDF(body, taskName, pageMargins, pageOrientation, pageSize, pdfinfo, content, styles, footerFunction, callback) {
    try {
        const fileName = `${taskName}-${body.formName}-${Date.now()}.pdf`;
        const filepath = os.tmpdir();
        const output_Filepath = path.join(filepath, fileName);
        const finalLayout = {
            pageMargins: pageMargins,
            pageOrientation: pageOrientation,
            pageSize: pageSize,
            info: pdfinfo,
            content: content,
            styles: styles,
            footer: footerFunction
        };

        const pdfDoc = printer.createPdfKitDocument(finalLayout);
        const writeStream = fs.createWriteStream(output_Filepath);

        writeStream.on("error", (err) => {
            return callback({ message: "Error in creating PDF", status: 500 });
        });

        pdfDoc.pipe(writeStream);

        writeStream.on('finish', async () => {
            try {
                if (body.type === "download") {
                    const stat = fs.statSync(output_Filepath);
                    const filesize = stat.size / (1024 * 1024);

                    const downloadurl=await uploadToAzureBlob(output_Filepath, fileName);
                    if(!downloadurl){
                        return callback({ message: "Failed to Upload in Azure", status: 500 });
                    }

                    fs.unlink(output_Filepath, async (unlinkErr) => {
                        if (unlinkErr) {
                            console.error('Error deleting file:', unlinkErr);
                        } else {
                            console.log('File deleted successfully from local storage');
                        }
                        let fromdate = new Date();
                        fromdate = new Date(fromdate.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));

                        const myObj = {
                            fileName: fileName,
                            size: filesize,
                            userId: body.username,
                            type: "pdf",
                            formName: body.formName,
                            placeOfRecord: body.placeOfRecord,
                            fromDate: body.fromdate,
                            toDate: body.todate,
                            users: body.user,
                            userType: body.userType,
                            downloadTime:fromdate,
                            taskName: body.taskName,
                            category: body.category || null,
                            typeOfRecord: body.placeOfRecord === "Forms" ? "Submitted" : body.status == 0 ? "Pending" : "Submitted"
                        };

                        await client.connect();
                        const result = await client.db("AGPTRIAL").collection("exportfiledetails").insertOne(myObj);

                        if (result.insertedId) {
                            const savedData = await client.db("AGPTRIAL").collection("exportfiledetails").findOne({ _id: result.insertedId });
                            return callback({ result: {...savedData,downloadurl}, status: 200, message: "File Saved and Uploaded Successfully" });
                        } else {
                            return callback({ result: {...result,downloadurl}, status: 204, message: "File Saved but Failed to Upload in DB" });
                        }
                    });

                } else {
                    console.log(new Date().toISOString(),"beforemail");
                    
                    sendAutomailwithAttachment(
                        body.sendTo,
                        "Dear User,<br><br> Please find requested reports in the attachment.<br><br>Thanks,<br>AG&P Team",
                        "Reports",
                        output_Filepath,
                        body.sendCC,
                        function (callbackResponse) {
                            console.log(new Date().toISOString(),"after mail");
                            fs.unlink(output_Filepath, async (unlinkErr) => {
                                if (callbackResponse === true) {
                                    return callback({ message: "Mail sent successfully", status: 200 });
                                } else {
                                    return callback({ message: "Failed to send mail", status: 500,error:unlinkErr });
                                }
                            });
                            
                        }
                    );
                }
            } catch (err) {
                return callback({ message: "Error processing PDF", status: 500,error:err });
            }
        });

        pdfDoc.end();
    } catch (error) {
        console.error("Error generating PDF:", error);
        callback({ message: "Internal server error", status: 500 });
    }
}



function convertTimeStampToReadableDate(timestamp) {
    return moment(new Date(timestamp)).tz("America/New_York").format("MM-DD-YYYY");
}

function getImageFromGridfs(recordId, fieldId, callback) {
    gfs.findOne({
        "metadata.recordId": ObjectID(recordId),
        "metadata.fieldId": fieldId,
    }, function (err, file) {
        if (err) {
            callback(orgDetails.staticPages[0].nopreview);
        } else if (!file) {
            callback(orgDetails.staticPages[0].nopreview);
        } else {
            var bufs = [];
            var readStream = gfs.createReadStream({ _id: file._id });
            readStream.on('open', function () {
                console.log('Starting download...');
            });
            readStream.on('data', function (chunk) {
                bufs.push(chunk);
                console.log('Loading...');
            });
            readStream.on('end', function () {
                console.log('ready to play');
                const fbuf = Buffer.concat(bufs);
                const base64 = "data:image/jpeg;base64," + fbuf.toString('base64');
                callback(base64)
            });
            readStream.on('error', function (err) {
                console.log('There was an error with the download' + err);
                callback(orgDetails.staticPages[0].nopreview);
            });
        }
    })
}




async function formDisplayField(formId, callback) {
    try {
        await client.connect();
        const record = await client.db("AGPTRIAL").collection('Activityforms').findOne({ _id: ObjectId.createFromHexString(formId) });

        if (record && record.displayField && record.displayField.length > 0) {
            const displayField = record.displayField[0].id;
            callback(displayField);
        } else {
            callback({ message: "No display field found", status: 404 });
        }
    } catch (err) {
        console.error('Error fetching display field:', err);
        callback({ message: "Something went wrong", status: 500 });
    }
}

function insertFileToGridfs(data, file, mediaDetails, callback) {
    var path = file.path;
    var buffer = fs.readFileSync(path);
    var contentType1 = file.type;
    var writestream = gfs.createWriteStream({
        filename: file.name,
        mode: "w",
        content_type: contentType1,
        metadata: {
            fieldId: mediaDetails.fieldId,
            recordId: ObjectId.createFromHexString(data.recordId),
            assignmentId: (data.assignmentId == undefined || data.assignmentId == "null") ? null : ObjectId.createFromHexString(data.assignmentId),
            offlineId: data.offlineId,
            timestamp: mediaDetails.timeStamp ? mediaDetails.timeStamp : ""
        }
    });
    fs.createReadStream(path).pipe(writestream);
    writestream.on('close', function (file) {
        fs.unlinkSync(path);
        callback();
    });
    // writestream.on('error',function(err){
    //     console.log("err",err);
    //     nextId();
    // })
}

function removeFileFromGridfs(data, file, mediaDetails, callback) {
    gfs.findOne({
        "metadata.recordId": ObjectId.createFromHexString(data.recordId),
        "metadata.fieldId": mediaDetails.fieldId,
        "metadata.timestamp": mediaDetails.timeStamp
    }, function (err, file) {
        if (err) {
            callback();
        } else if (file) {
            gfs.remove({
                "_id": file._id
            }, function (err) {
                // console.log("file",file);
                callback()
            })
        } else {
            callback();
        }
    })
}

async function getBase64FromUrl(url) {
  const response = await axios.get(url, { responseType: "arraybuffer" });
  const base64 = Buffer.from(response.data, "binary").toString("base64");
  return `data:image/jpeg;base64,${base64}`; // adjust MIME if needed
}


async function getSignatureFromStore(imagepath, callback) {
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
        callback("N/A");
    }
}

function download(rslt, res) {
    exportFile.findById({ _id: ObjectId.createFromHexString(rslt) }, { fileName: 1, type: 1 }, function (err, file) {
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

function fetchAssetCollection(formId, callback) {
    switch (formId) {
        case commonFunc.forms.Welding.formId: {
            callback(welds);
            break;
        }
        case commonFunc.forms.Elbow.formId: {
            callback(steelElbow);
            break;
        }
        case commonFunc.forms.Cap.formId: {
            callback(steelcap);
            break;
        }
        case commonFunc.forms.Coupler.formId: {
            callback(steelcoupler);
            break;
        }
        case commonFunc.forms.Tee.formId: {
            callback(steeltee);
            break;
        }
        case commonFunc.forms.CNGStation.formId: {
            callback(steelCNGStation);
            break;
        }
        case commonFunc.forms.CityGasStation.formId: {
            callback(steelcityGasStation);
            break;
        }
        case commonFunc.mdpeForms.MarkerMDPE.formId: {
            callback("MDPEMarker");
            break;
        }
        case commonFunc.forms.Reducer.formId: {
            callback(steelReducer);
            break;
        }
        case commonFunc.forms.RegulatorStation.formId: {
            callback(steelRegulatorStation);
            break;
        }
        case commonFunc.forms.Pipe.formId: {
            callback(steelPipes);
            break;
        }
        case commonFunc.forms.upstream.formId: {
            callback(upstream);
            break;
        }
        case commonFunc.forms.downstream.formId: {
            callback(downstream);
            break;
        }
        case commonFunc.forms.Bend.formId: {
            callback(bend);
            break;
        }
        case commonFunc.forms.CpTestStation.formId: {
            callback(cpTestStation);
            break;
        }
        case commonFunc.forms.CpAnodeStation.formId: {
            callback(cpAnodeStation);
            break;
        }
        case commonFunc.forms.valve.formId: {
            callback(valve);
            break;
        }
        case commonFunc.mdpeForms.CommercialMetersMDPE.formId: {
            callback(CommercialMetersMDPE);
            break;
        }
        case commonFunc.mdpeForms.CouplerMDPE.formId: {
            callback(CouplerMDPE);
            break;
        }
        case commonFunc.mdpeForms.DRSMDPE.formId: {
            callback(DRSMDPE);
            break;
        }
        case commonFunc.mdpeForms.ElbowMDPE.formId: {
            callback(ElbowMDPE);
            break;
        }
        case commonFunc.mdpeForms.EndCap.formId: {
            callback(EndCap);
            break;
        }
        case commonFunc.mdpeForms.MarkerMDPE.formId: {
            callback(MarkerMDPE);
            break;
        }
        case commonFunc.mdpeForms.MRSMDPE.formId: {
            callback(MRSMDPE);
            break;
        }
        case commonFunc.mdpeForms.PEValveMDPE.formId: {
            callback(PEValveMDPE);
            break;
        }
        case commonFunc.mdpeForms.PipeMDPE.formId: {
            callback(PipeMDPE);
            break;
        }
        case commonFunc.mdpeForms.ReducerMDPE.formId: {
            callback(ReducerMDPE);
            break;
        }
        case commonFunc.mdpeForms.SaddleMDPE.formId: {
            callback(SaddleMDPE);
            break;
        }
        case commonFunc.mdpeForms.ServiceRegulatorMDPE.formId: {
            callback(ServiceRegulatorMDPE);
            break;
        }
        case commonFunc.mdpeForms.TeeMDPE.formId: {
            callback(TeeMDPE);
            break;
        }
        case commonFunc.mdpeForms.TransitionFittingMDPE.formId: {
            callback(TransitionFittingMDPE);
            break;
        }
        case commonFunc.mdpeForms.DailyCommentsMDPE.formId: {
            callback(DailyCommentsMDPE);
            break;
        }
        case commonFunc.forms.drafting.formId: {
            callback(Drafting);
            break;
        }
        case commonFunc.forms.WelderPerformanceQualification.formId: {
            callback(WeldersModel);
            break;
        }
        default: {
            try {
                var collection = require(dynamicforms + '/' + formId);
                callback(collection);
                break;
            }
            catch (e) {
                console.log("error here")
                callback(commonFunc.errorCallback);
                break;
            }
        }
    }
}

function fetchAssetStore(formId, callback) {

    switch (formId) {

        case commonFunc.mdpeForms.CommercialMetersMDPE.formId: {
            callback(CommercialMetersMdpeStore);
            break;
        }
        case commonFunc.mdpeForms.CouplerMDPE.formId: {
            callback(CouplerMdpeStore);
            break;
        }
        case commonFunc.mdpeForms.DRSMDPE.formId: {
            callback(DrsMdpeStore);
            break;
        }
        case commonFunc.mdpeForms.ElbowMDPE.formId: {
            callback(ElbowMdpeStore);
            break;
        }
        case commonFunc.mdpeForms.EndCap.formId: {
            callback(EndcapStore);
            break;
        }
        case commonFunc.mdpeForms.MarkerMDPE.formId: {
            callback(MarkerMdpeStore);
            break;
        }
        case commonFunc.mdpeForms.MRSMDPE.formId: {
            callback(MrsMdpeStore);
            break;
        }
        case commonFunc.mdpeForms.PEValveMDPE.formId: {
            callback(PEValveMdpeStore);
            break;
        }
        case commonFunc.mdpeForms.PipeMDPE.formId: {
            callback(PipeMdpeStore);
            break;
        }
        case commonFunc.mdpeForms.ReducerMDPE.formId: {
            callback(ReducerMdpeStore);
            break;
        }
        case commonFunc.mdpeForms.SaddleMDPE.formId: {
            callback(SaddlepMdpeStore);
            break;
        }
        case commonFunc.mdpeForms.ServiceRegulatorMDPE.formId: {
            callback(ServiceRegulatorMdpeStore);
            break;
        }
        case commonFunc.mdpeForms.TeeMDPE.formId: {
            callback(TeeMdpeStore);
            break;
        }
        case commonFunc.mdpeForms.TransitionFittingMDPE.formId: {
            callback(TransitionFittingMdpeStore);
            break;
        }
        case commonFunc.forms.Bend.formId: {
            callback(BendSteelStore);
            break;
        }
        case commonFunc.forms.Elbow.formId: {
            callback(ElbowSteelStore);
            break;
        }
        case commonFunc.forms.Cap.formId: {
            callback(EndCapSteelStore);
            break;
        }
        case commonFunc.forms.Reducer.formId: {
            callback(ReducerSteelStore);
            break;
        }
        case commonFunc.forms.Tee.formId: {
            callback(TeeSteelStore);
            break;
        }
        case commonFunc.forms.valve.formId: {
            callback(ValveSteelStore);
            break;
        }
        case commonFunc.forms.Pipe.formId: {
            callback(steelPipes);
            break;
        }
        default: {
            callback({ message: commonFunc.messages.noStoreFound, status: commonFunc.statusCodes.noDataStatusCode });
            break;
        }

    }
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
        "metadata.recordId": ObjectId.createFromHexString(recordId)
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
            recordId: ObjectId.createFromHexString(recordId),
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
            console.log("err", err);
            callback({ message: "Something went wrong", status: 500 });
        }
        else {
            callback({ message: recordType + " edited successfully", status: 200 });
        }
    })
}

function exportImageForGIS(recordId, fieldId, timestamp, form, callback) {
    gfs.findOne({
        "metadata.recordId": ObjectId.createFromHexString(recordId),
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

    gfs.files.find({ 'metadata.recordId': ObjectId.createFromHexString(recordId), 'metadata.fieldId': null }).toArray(function (err, files) {

        if (err) {
            callback({ message: err, status: 500 });
        }
        else {
            callback(files)
        }
    })
}

module.exports = {
    generatePDF: generatePDF,
    getOrgDetails: getOrgDetails,
    getRecordsForGeneration: getRecordsForGeneration,
    convertTimeStampToReadableDate: convertTimeStampToReadableDate,
    getImageFromGridfs: getImageFromGridfs,
    getImageFromGridfsbyTimestamp: getImageFromGridfsbyTimestamp,
    formDisplayField: formDisplayField,
    insertFileToGridfs: insertFileToGridfs,
    removeFileFromGridfs: removeFileFromGridfs,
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
