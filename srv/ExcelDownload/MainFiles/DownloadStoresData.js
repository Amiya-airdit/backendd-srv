const path = require('path');
const os = require('os');
const fs = require('fs');
const { MongoClient } = require("mongodb");
const excelbuilder = require("msexcel-builder-colorfix-custom");
const { ObjectId } = require('bson');
const commonFunction = require("../commonFunction/commonPdfFunction")
var async =require("async")
const excelConstant = require("./excelConstants")



const { BlobServiceClient } = require('@azure/storage-blob');
const { messages } = require('./form');
const connectionString = "DefaultEndpointsProtocol=https;AccountName=agpcgpdevqa;AccountKey=QJlMO+so0Wm4Dbgt8L4UWFEfMNS4ZBA/zaAQ76S9IT+08VTppAaBYgiQfvBNNxffyy245TgA4+p7+AStyxcpeQ==;EndpointSuffix=core.windows.net";
// const uri = "mongodb://Amiya:Amiya1999@74.225.222.62:27017/";
const uri = "mongodb+srv://azure:omJdbFpGU5RJBqQm@cluster1.qbami.mongodb.net/?retryWrites=true&w=majority&appName=Cluster1";
const client = new MongoClient(uri, { useNewUrlParser: true, useUnifiedTopology: true });

async function uploadToAzureBlob(filePath, fileName) {
    const blobServiceClient = BlobServiceClient.fromConnectionString(connectionString);
    const containerName = 'qam-files/ExcelFile';
    const containerClient = blobServiceClient.getContainerClient(containerName);
  
    const blockBlobClient = containerClient.getBlockBlobClient(fileName);
    const data = fs.readFileSync(filePath);
  
    await blockBlobClient.upload(data, data.length);
    console.log(`${fileName} uploaded to Azure Blob Storage successfully.`);
  }

  async function downloadProjectStore(req, callback) {
    await client.connect()
    const projectId = ObjectId.createFromHexString(req.projectId);

    let projection = req.projectType === 'Steel' ?
        { _id: 0, __v: 0, Remarks: 0, vendorId: 0, formId: 0, projectId: 0, isDeleted: 0, uniqueId: 0, departmentId: 0, formName: 0, assignedDate: 0, createdDateTime: 0, storeUser: 0, lastConsumedDate: 0, Grade: 0, 'DGPS Level': 0, 'Bend Details': 0, isSplit: 0, Stringing: 0, displayName: 0, equipmentType: 0, lastUpdatedDate: 0, submittedTime: 0, submittedBy: 0, pipeReference: 0, downstreamWeld: 0, upstreamWeld: 0, geoData: 0, serverUniqueId: 0, status: 0, lastUpdatedBy: 0, 'Stringing Date': 0, 'QA/QC Status': 0 ,departmentName:0,projectName:0} :
        { _id: 0, __v: 0, vendorId: 0, formId: 0, projectId: 0, isDeleted: 0, uniqueId: 0, departmentId: 0, formName: 0, assignedDate: 0, createdDateTime: 0, storeUser: 0, lastConsumedDate: 0 ,departmentName:0,projectName:0};

    const collectionName = await commonFunction.fetchAssetStore(req.formId);

    var storeData= await client.db("AGPTRIAL").collection(collectionName).find({ projectId: projectId, isDeleted: false }, {projection }).toArray();
        // console.log(JSON.stringify(req.projectId+collectionName)+"data");

        if (storeData.length > 0) {
            const tempDir = os.tmpdir();
            const filepath = tempDir;
            var fileName = req.projectName + '-' + req.formName + "-" + Date.now() + '.xlsx';
            var workbook = excelbuilder.createWorkbook(filepath, fileName);
            const headingColumns = Object.keys(storeData[0]);
            const sheet = workbook.createSheet(req.formName, headingColumns.length + 5, storeData.length + 35);
            let count = 1;
            console.log("BBB");

            for (let j = 0; j < headingColumns.length; j++) {
                if (count === 1) {
                    sheet.set(j + 1, count, headingColumns[j]);
                    sheet.width(j + 1, 17);
                    sheet.font(j + 1, count, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });
                }
            }

            let rowcount = 2;
            async.forEachSeries(storeData, function (record, nextRecord) {
                let j = 0;
                async.forEach(headingColumns, function (heading, nextheading) {
                    sheet.set(j + 1, rowcount, record[heading]);
                    j++;
                    nextheading();
                }, function (err1) {
                    rowcount++;
                    nextRecord();
                });

            }, function (err2) {
                const filePath = path.join(filepath, fileName);
                workbook.save(function (err) {
                    if (err) {
                        console.log('Workbook save failed:', err);
                        callback({ message: 'Workbook save failed', status: 500 });
                    } else {
                        console.log('Workbook saved successfully');
                        try {
                            var stats = fs.statSync(filePath);
                            var fileSizeInBytes = stats.size;
                            uploadToAzureBlob(filePath, fileName)
                                .then(() => { 
                                    console.log('File uploaded to Azure Blob Storage successfully');
                                    fs.unlink(filePath, (unlinkErr) => {
                                        if (unlinkErr) {
                                            console.error('Error deleting file:', unlinkErr);
                                        } else {
                                            console.log('File deleted successfully from local storage');
                                        }

                                        fileCreation(fileName, req, fileSizeInBytes, (result) => {
                                            callback({
                                                message: 'File saved and uploaded to Azure Blob Storage successfully',
                                                status: 200,
                                                result: result
                                            })
                                        });
                                    });
                                })
                                .catch((uploadErr) => {
                                    console.error('Error uploading to Azure Blob Storage:', uploadErr);
                                    callback({ message: 'File saved but failed to upload to Azure Blob Storage', status: 500 });
                                });
                        } catch (uploadErr) {
                            console.error('Error uploading to Azure Blob Storage:', uploadErr);
                            callback({ message: 'File saved but failed to upload to Azure Blob Storage', status: 500 });
                        }
                    }
                });
            });

        } else {
            callback({status:200,message:"Data not found"})
        }
    ;
}

async function downloadStoreData(req, callback) {
    const query1 = req.departmentId === 'All'
        ? { "isDeleted": false, equipmentType: req.projectType }
        : { departmentId: ObjectId.createFromHexString(req.departmentId), "isDeleted": false, equipmentType: req.projectType };
    req['count'] = 0;
    const fileName = req.departmentName
        ? `${req.departmentName}-${req.formName}-${Date.now()}.xlsx`
        : `${req.formName}-${Date.now()}.xlsx`;

    const tempDir = os.tmpdir();
    const filepath = tempDir;
    var workbook = excelbuilder.createWorkbook(filepath, fileName);

    const projectIds = await client.db("AGPTRIAL").collection("Projects").find(query1, { name: 1, shortname: 1 }).toArray();

    
    let dataFound = false; 
    for (const projectID of projectIds) {
        req['count'] += 1;
        req['projectId'] = projectID._id;
        req['projectName'] = projectID.name;
        req['shortName'] = projectID.shortname;

        workbook = await new Promise((resolve, reject) => {
            excelConstant.downloadIndividualProject(req, workbook, (res) => {
                if (!res.message) {
                    dataFound = true;
                    resolve(res);
                } else {
                    reject(res.message);
                }
            });
        }).catch((err) => {
            console.error("Error in downloadIndividualProject:", err);
            return workbook; 
        });
    }

    req['count'] += 1;
    req['projectId'] = null;

    workbook = await new Promise((resolve, reject) => {
        excelConstant.downloadIndividualProject(req, workbook, (res) => {
            if (!res.message) {
                dataFound = true; 
                resolve(res);
            } else {
                reject(res.message);
            }
        });
    }).catch((err) => {
        console.error("Error in final downloadIndividualProject:", err);
        return workbook;
    });

    if (!dataFound) {
        return callback({ message: "No data found", status: 204 });
    }
    await new Promise((resolve, reject) => {
        workbook.save(err => {
            if (err) reject(err);
            else resolve();
        });
    });
    const filePath = path.join(filepath, fileName);
    workbook.save(function (err) {
        if (err) {
            console.log('Workbook save failed:', err);
            callback({ message: 'Workbook save failed', status: 500 });
        } else {
            console.log('Workbook saved successfully');
            try {
                var stats = fs.statSync(filePath);
                var fileSizeInBytes = stats.size;
                uploadToAzureBlob(filePath, fileName)
                    .then(() => {
                        console.log('File uploaded to Azure Blob Storage successfully');
                        fs.unlink(filePath, (unlinkErr) => {
                            if (unlinkErr) {
                                console.error('Error deleting file:', unlinkErr);
                            } else {
                                console.log('File deleted successfully from local storage');
                            }

                            fileCreation(fileName, req,fileSizeInBytes, (result) => {
                                callback({
                                    message: 'File saved and uploaded to Azure Blob Storage successfully',
                                    status: 200,
                                    result: result
                                })
                            });
                        });
                    })
                    .catch((uploadErr) => {
                        console.error('Error uploading to Azure Blob Storage:', uploadErr);
                        callback({ message: 'File saved but failed to upload to Azure Blob Storage', status: 500 });
                    });
            } catch (uploadErr) {
                console.error('Error uploading to Azure Blob Storage:', uploadErr);
                callback({ message: 'File saved but failed to upload to Azure Blob Storage', status: 500 });
            }
        }
    });

}

async function fileCreation(fileName, reqbody,size, callback) {
    try {
        let fromdate = new Date();
        fromdate = new Date(fromdate.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
        var myObj = {
            fileName: fileName,
            type: "xlsx",
            formName: reqbody.formName,
            userType: reqbody.userType,
            size: size / 1024 / 1024,
            userId: reqbody.username,
            downloadTime:fromdate,
            placeOfRecord:null,
            fromDate:null,
            toDate:null,         
            taskName:null
        };
        await client.connect();
        const result = await client.db("AGPTRIAL").collection("exportfiledetails").insertOne(myObj);
        if (result.insertedId) {
            const savedData = await client.db("AGPTRIAL").collection("exportfiledetails").findOne({ _id: result.insertedId });
            callback(savedData);
        } else {
            callback(result);
        }
    } catch (err) {
        console.error("Error inserting document into MongoDB", err);
        return { message: "Excel generation failed", status: 500 };
    }

}
module.exports = {
    downloadStoreData: downloadStoreData,
    downloadProjectStore:downloadProjectStore
}