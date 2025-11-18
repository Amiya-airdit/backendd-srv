const fs = require('fs');
const path = require('path');
const { MongoClient } = require("mongodb");
const { ObjectId } = require('bson');
const { BlobServiceClient } = require('@azure/storage-blob');
const { log } = require('@sap/cds');
const connectionString = "DefaultEndpointsProtocol=https;AccountName=agpcgpdevqa;AccountKey=QJlMO+so0Wm4Dbgt8L4UWFEfMNS4ZBA/zaAQ76S9IT+08VTppAaBYgiQfvBNNxffyy245TgA4+p7+AStyxcpeQ==;EndpointSuffix=core.windows.net";
// const uri = "mongodb://Amiya:Amiya1999@74.225.222.62:27017/";
const uri = "mongodb+srv://azure:omJdbFpGU5RJBqQm@cluster1.qbami.mongodb.net/?retryWrites=true&w=majority&appName=Cluster1";
const client = new MongoClient(uri, { useNewUrlParser: true, useUnifiedTopology: true });
var sendAutomailwithAttachment = require("../../PdfDownload/pdf/utils/utils").sendAutomailwithAttachment;

async function uploadToAzureBlob(filePath, fileName) {
  const blobServiceClient = BlobServiceClient.fromConnectionString(connectionString);
  const containerName = 'qam-files/ExcelFile';
  const containerClient = blobServiceClient.getContainerClient(containerName);

  const blockBlobClient = containerClient.getBlockBlobClient(fileName);
  const data = fs.readFileSync(filePath);

  await blockBlobClient.upload(data, data.length);
  console.log(`${fileName} uploaded to Azure Blob Storage successfully.`);
}

function generateReportExcel(selectedReport, workbook, req, projectDetails, fileName, filepath, callback) {
  selectedReport.generateReport(workbook, req, projectDetails, function (report) {
    req = JSON.parse(JSON.stringify(req))
    if (report.status == 204) {
      callback(report);
    } else {
      const filePath = path.join(filepath, fileName);
      console.log(filePath);
      workbook.save(function (err) {
        if (err) {
          console.log('Workbook save failed:', err);
          callback({ message: 'Workbook save failed', status: 500 });
        } else {
          console.log('Workbook saved successfully');
          try {
            if (req.type == 'download') {
              uploadToAzureBlob(filePath, fileName)
              .then(() => {
                console.log('File uploaded to Azure Blob Storage successfully');
                fs.unlink(filePath, (unlinkErr) => {
                  if (unlinkErr) {
                    console.error('Error deleting file:', unlinkErr);
                  } else {
                    console.log('File deleted successfully from local storage');
                  }
                  fileBookCreation(fileName, req, filepath, function (result) {
                    callback({
                      message: 'File saved and uploaded to Azure Blob Storage successfully',
                      status: 200,
                      result: result
                    })
                  })
                });
              })
              .catch((uploadErr) => {
                console.error('Error uploading to Azure Blob Storages:', uploadErr);
                callback({ message: 'File saved but failed to upload to Azure Blob Storage', status: 500 });
              });
            }
            else {
              sendAutomailwithAttachment(
                req.sendTo,
                "Dear User,<br><br> Please find requested reports in the attachment.<br><br>Thanks,<br>AG&P Team",
                "Reports",
                filePath,
                req.sendCC,
                function (callbackResponse) {
                    fs.unlink(filePath, async (unlinkErr) => {
                        if (callbackResponse === true) {
                            return callback({ message: "Mail sent successfully", status: 200 });
                        } else {
                            return callback({ message: "Failed to send mail", status: 500,error:unlinkErr });
                        }
                    });
                    
                }
            );
            }
          } catch (uploadErr) {
            console.error('Error uploading to Azure Blob Storage:', uploadErr);
            callback({ message: 'File saved but failed to upload to Azure Blob Storage', status: 500 });
          }
        }
      });
    }
  });
}





function fileBookCreation(fileName, body, filepath, callback) {
  fileCreation(fileName, body, function (result) {
    if (body.type == 'download') {
      callback(result)
    }
    else {
      sendAutomailwithAttachment(body.sendTo, commonFunc.messages.mailBodyForReports, "Reports", "" + filepath + "", body.sendCC, function (callbackResponse) {
        if (callbackResponse == true) {
          callback({
            "message": commonFunc.messages.mailSuccess,
            "status": commonFunc.statusCodes.successStatusCode
          })
        } else {
          callback({
            "message": commonFunc.messages.mailFail,
            "status": commonFunc.statusCodes.mongoErrorStatusCode
          })
        }
      });
    }

  })
}

async function fileCreation(fileName, reqbody, callback) {
  try {

    var myObj = {
      fileName: fileName,
      // size: filesize,
      userId: reqbody.username,
      type: "excel",
      formName: reqbody.formName,
      placeOfRecord: reqbody.placeOfRecord,
      fromDate: reqbody.fromdate,
      toDate: reqbody.todate,
      users: reqbody.user,
      userType: reqbody.userType,
      taskName: reqbody.taskName,
      category: reqbody.category || null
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
  generateReportExcel: generateReportExcel
}