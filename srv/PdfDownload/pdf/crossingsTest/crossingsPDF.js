var excelConstants = require('../../Mainfiles/excelConstants');
var commonFunctions = require('../commonPdfFunctions');
var commonFunc = require('../../Common/commonFunction');
var excelReports = require('../../excelReports/excelReports');
var async = require('async');

var pdfinfo = {
    title: 'AG&P',
    author: 'MM',
    subject: 'Activity Reports',
    keywords: 'AG&P'
};
var pageMargins = [15, 0, 25, 0];
var pageOrientation = "landscape";
var pageSize = "A3";
var styles = {
    crossingsReport: {
        fontSize: 18
    }
}
var dateRange;

function generateCrossingsPdf(body, callback) {
    body.projectId = body.taskid;
    excelReports.getProjectDetails(body, function (projectDetails) {
        if (projectDetails.status == 500) {
            callback(projectDetails);
        } else {
            excelConstants.fetchReportsData(body,"Crossings",function(records) {
                if (records.status) {
                    callback(records);
                } else {
                    prepareCrossingsPdf(projectDetails, body, records, function (response) {
                        callback(response);
                    })
                }
            })
        }
    })
}

function prepareCrossingsPdf(projectDetails, body, records, callback) {
    var pdfcontent = [];
    var recordBody = [];
    dateRange = excelConstants.dateRangeCalculation(body);
    prepareHeading(function (heading) {
        recordBody.push(heading);
        body['projectId'] = body.taskid;
        body['reportName'] = commonFunc.reportNames.crossings;
        excelConstants.fetchReportNumber(body, function(reportNo) {
            if(dateRange.reportNo)
                reportNo = "";
            prepareProjectDetails(projectDetails, reportNo, function (projectData) {
                recordBody = recordBody.concat(projectData);
                prepareTablesData(records, function (tablesData) {
                    recordBody = recordBody.concat(tablesData);
                    var recordTable = {
                        style: "crossingsReport",
                        table: {
                            widths: [150,150,200,185,185,185],
                            body: recordBody,
                            dontBreakRows:true
                        },
                        margin:[20,40,0,0],
                        layout:{
                            defaultBorder:false
                        }
                    }
                    pdfcontent.push(recordTable);
                    commonFunctions.generatePDF(body, body.taskName, pageMargins, pageOrientation, pageSize, pdfinfo, pdfcontent, styles, undefined, function (response) {
                        // excelConstants.saveReportNumber(body, function() {
                            callback(response);
                        // })                            
                    })
                })
            })
        })
    })
}

function prepareHeading(callback) {
    var orgDetails = commonFunctions.getOrgDetails();
    var heading =[
        {
            image:orgDetails.staticPages[0].ThinkGasLogoWithName,
            alignment:'center',
            margin:[0,10,0,10],
            fit: [100, 100],
            border:[true,true,true,true]
        },
        {
            text:"CROSSINGS REPORT",
            fontSize:30,
            bold:true,
            colSpan:4,
            alignment:'center',
            margin:[0,40,0,0],
            border:[true,true,true,true]
        },
        {},
        {},
        {},
        {
            text:"",
            border:[true,true,true,true]
        }
    ];
    callback(heading);
}

function prepareProjectDetails(projectDetails, reportNo, callback) {
    var today = new Date();
    today = today.getDate()+'-'+(today.getMonth()+1)+'-'+today.getFullYear();
    var projectData = [
        [
            {
                text:commonFunc.hydrotestLabels.projectName,
                bold:true,
                border:[true,true,false,false]
            },
            {
                text:": " + projectDetails.name,
                colSpan:5,
                border:[false,true,true,false]
            },
            {},
            {},
            {},
            {}
        ],
        [
            {
                text:commonFunc.hydrotestLabels.client,
                bold:true,
                border:[true,false,false,false]
            },
            {
                text:": " + projectDetails.clientno[0].name,
                colSpan:5,
                border:[false,false,true,false]
            },
            {},
            {},
            {},
            {}
        ],
        [
            {
                text:commonFunc.hydrotestLabels.executionPartner,
                bold:true,
                border:[true,false,false,false]
            },
            {
                text:": " + projectDetails.pmcno[0].name,
                colSpan:5,
                border:[false,false,true,false]
            },
            {},
            {},
            {},
            {}
        ],
        [
            {
                text:commonFunc.hydrotestLabels.contractor,
                bold:true,
                border:[true,false,false,false]
            },
            {
                text:": " + projectDetails.contractorno[0].name,
                colSpan:5,
                border:[false,false,true,false]
            },
            {},
            {},
            {},
            {}
        ],
        [
            {
                text:commonFunc.hydrotestLabels.date,
                bold:true,
                border:[true,false,false,true]
            },
            {
                text:": " + today,
                colSpan:3,
                border:[false,false,false,true]
            },
            {},
            {},
            {
                text:dateRange.reportNo?'':commonFunc.hydrotestLabels.reportNo,
                bold:true,
                border:[false,false,false,true]
            },
            {
                text:(dateRange.reportNo?'':": ")+reportNo,
                border:[false,false,true,true]
            }
        ]
    ];
    callback(projectData);
}

function prepareTablesData(records, callback) {
    var tablesData = [];
    tablesData.push(
        [
            {
                text:commonFunc.hydrotestLabels.sno,
                alignment:'center',
                bold:true,
                border:[true,true,true,true]
            },
            {
                text:commonFunc.hydrotestLabels.name,
                alignment:'center',
                bold:true,
                border:[true,true,true,true]
            },
            {
                text:commonFunc.hydrotestLabels.weldJointNumber,
                alignment:'center',
                bold:true,
                border:[true,true,true,true]
            },
            {
                text:commonFunc.hydrotestLabels.signature,
                alignment:'center',
                bold:true,
                border:[true,true,true,true]
            },
            {
                text:commonFunc.hydrotestLabels.photos,
                alignment:'center',
                bold:true,
                border:[true,true,true,true]
            },
            {
                text:commonFunc.hydrotestLabels.remarks,
                alignment:'center',
                bold:true,
                border:[true,true,true,true]
            }
        ]
    );
    let count = 0;
    async.forEachSeries(records,function(record,nextRecord) {
        count++;
        getImages(record,function(signature,photo) {
            tablesData.push(
                [
                    {
                        text:count,
                        alignment:'center',
                        border:[true,true,true,true],
                        margin:[0,15,0,15]
                    },
                    {
                        text:record[commonFunc.crossingTestWidgetIds.name],
                        alignment:'center',
                        border:[true,true,true,true],
                        margin:[0,15,0,15]
                    },
                    {
                       // text:.toString(),
                        alignment:'center',
                        type: 'none',
                        ol: record[commonFunc.crossingTestWidgetIds.weldJointNumber],
                        border:[true,true,true,true],
                        margin:[0,15,0,15]
                    },
                    
                    signature,
                    photo,
                    {
                        text:record[commonFunc.crossingTestWidgetIds.remarks],
                        alignment:'center',
                        border:[true,true,true,true],
                        margin:[0,15,0,15]
                    }
                ]
            );
            nextRecord();
        })
    },function(err) {
        callback(tablesData);
    })
}

function getImages(record, callback) {
    getSignature(record,function(sign) {
        getPhoto(record,function(photo){
            callback(sign,photo);
        })
    })
}

// function getPhoto(record, callback) {
//     let photo;
//     if(record[commonFunc.crossingTestWidgetIds.photos]) {
//         commonFunctions.getImageFromGridfsbyTimestamp(record._id.toString(),commonFunc.crossingTestWidgetIds.photos,record[commonFunc.crossingTestWidgetIds.photos],function(image) {
//             if (image == "N/A") {
//                 photo = {
//                     text:"",
//                     alignment:'center',
//                     border:[true,true,true,true]
//                 }
//                 callback(photo);
//             } else {
//                 photo = {
//                     image:image,
//                     fit:[200,200],
//                     alignment:'center',
//                     border:[true,true,true,true]
//                 }
//                 callback(photo);
//             }
//         })
//     } else {
//         photo = {
//             text:"",
//             alignment:'center',
//             border:[true,true,true,true]
//         }
//         callback(photo);
//     }
// }

// function getSignature(record, callback) {
//     let sign;
//     if(record[commonFunc.crossingTestWidgetIds.signature]) {
//         commonFunctions.getImageFromGridfsbyTimestamp(record._id.toString(),commonFunc.crossingTestWidgetIds.signature,record[commonFunc.crossingTestWidgetIds.signature],function(image) {
//             if (image == "N/A") {
//                 sign = {
//                     text:"",
//                     alignment:'center',
//                     border:[true,true,true,true]
//                 }
//                 callback(sign);
//             } else {
//                 sign = {
//                     image:image,
//                     fit:[200,200],
//                     alignment:'center',
//                     border:[true,true,true,true]
//                 }
//                 callback(sign);
//             }
//         })
//     } else {
//         sign = {
//             text:"",
//             alignment:'center',
//             border:[true,true,true,true]
//         }
//         callback(sign);
//     }
// }


const axios = require("axios");

function log(msg) {
  console.log(`[${new Date().toISOString()}] ${msg}`);
}

async function getBase64FromUrl(url) {
  log(`Fetching image from URL: ${url}`);
  const start = Date.now();
  const response = await axios.get(url, { responseType: "arraybuffer" });
  const base64 = Buffer.from(response.data, "binary").toString("base64");
  log(`Fetched and converted image in ${Date.now() - start} ms`);
  return `data:image/jpeg;base64,${base64}`; // adjust MIME if needed
}

function getPhoto(record, callback) {
  let photo;
  const imageField = record[commonFunc.crossingTestWidgetIds.photos];

  if (imageField) {
    getBase64FromUrl(imageField)
      .then((base64Image) => {
        photo = {
          image: base64Image,
          fit: [200, 200],
          alignment: "center",
          border: [true, true, true, true],
        };
        callback(photo);
      })
      .catch((err) => {
        log(`Image URL failed: ${err.message}`);
        photo = {
          text: "",
          alignment: "center",
          border: [true, true, true, true],
        };
        callback(photo);
      });
  } else {
    photo = {
      text: "",
      alignment: "center",
      border: [true, true, true, true],
    };
    log("Done: getPhoto with no image.");
    callback(photo);
  }
}

function getSignature(record, callback) {
      let photo;
  const imageField = record[commonFunc.crossingTestWidgetIds.signature];

  if (imageField) {
    getBase64FromUrl(imageField)
      .then((base64Image) => {
        photo = {
          image: base64Image,
          fit: [200, 200],
          alignment: "center",
          border: [true, true, true, true],
        };
        callback(photo);
      })
      .catch((err) => {        
        log(`Image URL failed: ${err.message}`);
        photo = {
          text: "",
          alignment: "center",
          border: [true, true, true, true],
        };
        callback(photo);
      });
  } else {
    
    log("Done: getSignature with no image.");
    photo = {
      text: "",
      alignment: "center",
      border: [true, true, true, true],
    };
    callback(photo);
  }
}

module.exports = {
    generateCrossingsPdf : generateCrossingsPdf
}