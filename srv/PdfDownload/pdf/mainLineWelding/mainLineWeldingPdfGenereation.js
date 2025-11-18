var commonFunc = require('../../Common/commonFunction');
var commonFunctions = require('../commonPdfFunctions');
var excelConstants = require('../../Mainfiles/excelConstants');
var excelReports = require('../../excelReports/excelReports');
var async = require('async');
const axios = require("axios");
const { MongoClient } = require("mongodb");
const { ObjectId } = require('bson');
// const uri = "mongodb://Amiya:Amiya1999@74.225.222.62:27017/";
const uri = "mongodb+srv://azure:omJdbFpGU5RJBqQm@cluster1.qbami.mongodb.net/?retryWrites=true&w=majority&appName=Cluster1";
const client = new MongoClient(uri, { useNewUrlParser: true, useUnifiedTopology: true });


var pdfinfo = {
    title: 'AG&P',
    author: 'MM',
    subject: 'Activity Reports',
    keywords: 'AG&P'
};
var pageMargins = [25, 30, 25, 30];
var pageOrientation = "landscape";
var pageSize = "A2";
var styles = {
    WeldingReport: {
        fontSize: 16
    },
    indexPage: {
        fontSize: 30
    }
}
var dateRange;

function generateMainlineWeldingPdf(body, callback) {
    // console.log("body",body);
    body.projectId = body.taskid;
    excelReports.getProjectDetails(body, function (projectDetails) {
        if (projectDetails.status == 500) {
            callback(projectDetails);
        } else {
            excelConstants.fetchWeldingData(body, function (records) {
                if (records.status == 500) {
                    callback(records);
                }
                else if(records.status == 204) {
                    callback(records);
                } 
                else {
                    prepareMainlineWeldingPdf(records, body, projectDetails, function (response) {
                        callback(response);
                    })
                }
            })
        }
    })
}

function prepareMainlineWeldingPdf(records, body, projectDetails, callback) {
    var pdfcontent = [];
    var recordBody = [];
    dateRange = excelConstants.dateRangeCalculation(body);
    prepareHeading(function (heading) {
        recordBody.push(heading);
        body['projectId'] = body.taskid;
        body['reportName'] = commonFunc.reportNames.welding;
        excelConstants.fetchReportNumber(body, function(reportNo) {
        if(dateRange.reportNo)
            reportNo = "";
        prepareProjectDetails(projectDetails, reportNo, function (projectData) {
            recordBody = recordBody.concat(projectData);
            prepareTablesData(records, function (tablesData) {
                recordBody = recordBody.concat(tablesData);
                prepareProgress(body, function (progressData) {
                    recordBody = recordBody.concat(progressData);
                    prepareSignatures(projectDetails, function (signatures) {
                        recordBody = recordBody.concat(signatures);
                        var recordTable = {
                            style: "WeldingReport",
                            table: {
                                widths: [60, 103, 103, 103, 103, 103, 103, 103, 103, 103, 103, 103, 103, 103, 103],
                                body: recordBody,
                                dontBreakRows:true
                            },
                            margin: [0, 10, 0, 0],
                            layout: {
                                defaultBorder: false
                            }
                        }
                        pdfcontent.push(recordTable);
                        commonFunctions.generatePDF(body, body.taskName, pageMargins, pageOrientation, pageSize, pdfinfo, pdfcontent, styles, undefined, function (response) {
                            // body['projectId'] = body.taskid;
                            // body['reportName'] = 'Welding';
                            // excelConstants.saveReportNumber(body, function() {
                                callback(response);
                            // })                            
                        })
                    })
                })
            })
        })
        })
    })
}

function prepareHeading(callback) {
    var orgDetails = commonFunctions.getOrgDetails();
    var heading = [
        {
            image: orgDetails.staticPages[0].ThinkGasLogoWithName,
            alignment:'center',
            margin:[0,10,0,10],
            fit: [120, 120],
            border: [true, true, true, true],
            colSpan: 3,
        },
        {},
        {},
        {
            text: commonFunc.weldWidgetLabels.heading,
            fontSize: 20,
            bold: true,
            colSpan: 10,
            alignment: 'center',
            margin: [0, 40, 0, 0],
            border: [true, true, true, true],
        },
        {},
        {},
        {},
        {},
        {},
        {},
        {},
        {},
        {},
        {
            text: "",
            colSpan: 2,
            border: [true, true, true, true]
        },
        {}
    ];
    callback(heading);
}

function prepareProjectDetails(projectDetails,reportNo, callback) {
    var today = new Date();
    
    var date = today.getDate()+'-'+(today.getMonth()+1)+'-'+today.getFullYear();
    var projectDetails = [
        [
            {
                text: commonFunc.weldWidgetLabels.projectName,
                bold: true,
                border: [true, true, false, false],
                colSpan: 2
            },
            {},
            {
                text: ": " + projectDetails.name,
                colSpan: 13,
                border: [false, true, true, false]
            },
            {},
            {},
            {},
            {},
            {},
            {},
            {},
            {},
            {},
            {},
            {},
            {}
        ],
        [
            {
                text: commonFunc.weldWidgetLabels.client,
                bold: true,
                border: [true, false, false, false],
                colSpan: 2
            },
            {},
            {
                text: ": " + projectDetails.clientno[0].name,
                border: [false, false, false, false],
                colSpan: 7
            },
            {},
            {},
            {},
            {},
            {},
            {},
            {
                text: commonFunc.weldWidgetLabels.docNo,
                bold: true,
                border: [false, false, false, false],
                colSpan:2
            },
            {},
            {
                text: ": ",
                border: [false, false, true, false],
                colSpan: 4
            },
            {},
            {},
            {}
        ],
        [
            {
                text: commonFunc.weldWidgetLabels.pmc,
                bold: true,
                border: [true, false, false, false],
                colSpan: 2
            },
            {},
            {
                text: ": " + projectDetails.pmcno[0].name,
                border: [false, false, false, false],
                colSpan: 7
            },
            {},
            {},
            {},
            {},
            {},
            {},
            {
                text: commonFunc.weldWidgetLabels.date,
                bold: true,
                border: [false, false, false, false],
                colSpan:2
            },
            {},
            {
                text: ": "+date,
                border: [false, false, true, false],
                colSpan: 4
            },
            {},
            {},
            {}
        ],
        [
            {
                text: commonFunc.weldWidgetLabels.contractor,
                bold: true,
                border: [true, false, false, false],
                colSpan: 2
            },
            {},
            {
                text: ": " + projectDetails.contractorno[0].name,
                border: [false, false, false, false],
                colSpan: 7
            },
            {},
            {},
            {},
            {},
            {},
            {},
            {
                text: dateRange.reportNo?'':commonFunc.weldWidgetLabels.reportNo,
                bold: true,
                border: [false, false, false, false],
                colSpan:2
            },
            {},
            {
                text: (dateRange.reportNo?'':": ")+reportNo,
                border: [false, false, true, false],
                colSpan: 4
            },
            {},
            {},
            {}
        ]
    ];
    callback(projectDetails);
}

function prepareTablesData(records, callback) {
    var tablesData = [];
    tablesData.push(
        [
            {
                text: commonFunc.weldWidgetLabels.sno,
                alignment: "center",
                rowSpan: 2,
                border: [true, true, true, true]
            },
            {
                text: commonFunc.weldWidgetLabels.pipeNo,
                alignment: "center",
                rowSpan: 2,
                border: [true, true, true, true]
            },
            {
                text: commonFunc.weldWidgetLabels.heatNo,
                alignment: "center",
                rowSpan: 2,
                border: [true, true, true, true]
            },
            {
                text: commonFunc.weldWidgetLabels.coatingNo,
                alignment: "center",
                rowSpan: 2,
                border: [true, true, true, true]
            },
            {
                text: commonFunc.weldWidgetLabels.length,
                alignment: "center",
                rowSpan: 2,
                border: [true, true, true, true]
            },
            {
                text: commonFunc.weldWidgetLabels.bendDetail,
                alignment: "center",
                rowSpan: 2,
                border: [true, true, true, true]
            },
            {
                text: commonFunc.weldWidgetLabels.weldJointNumber,
                alignment: "center",
                rowSpan: 2,
                border: [true, true, true, true]
            },
            {
                text: commonFunc.weldWidgetLabels.fitupInspection,
                alignment: "center",
                rowSpan: 2,
                border: [true, true, true, true]
            },
            {
                text: commonFunc.weldWidgetLabels.welderId,
                alignment: "center",
                rowSpan: 2,
                border: [true, true, true, true]
            },
            {
                text: commonFunc.weldWidgetLabels.welderNo,
                colSpan: 4,
                alignment: "center",
                border: [true, true, true, true]
            },
            {},
            {},
            {},
            {
                text: commonFunc.weldWidgetLabels.wpsNo,
                rowSpan: 2,
                alignment: "center",
                border: [true, true, true, true]
            },
            {
                text: commonFunc.weldWidgetLabels.remarks,
                rowSpan: 2,
                alignment: "center",
                border: [true, true, true, true]
            }
        ],
        [
            {},
            {},
            {},
            {},
            {},
            {},
            {},
            {},
            {},
            {
                text: commonFunc.weldWidgetLabels.rootPass,
                alignment: "center",
                border: [true, true, true, true]
            },
            {
                text: commonFunc.weldWidgetLabels.hotPass,
                alignment: "center",
                border: [true, true, true, true]
            },
            {
                text: commonFunc.weldWidgetLabels.fillerPass,
                alignment: "center",
                border: [true, true, true, true]
            },
            {
                text: commonFunc.weldWidgetLabels.capPass,
                alignment: "center",
                border: [true, true, true, true]
            },
            {},
            {}
        ]
    );
    var count = 0;
    async.forEachSeries(records, function (record, nextRecord) {
        count++;
        tablesData.push(
            [
                {
                    text: count,
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: ( record[commonFunc.pipeWidgetIds.pipeNo] || record[commonFunc.uniqueIdKey]),
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: record[commonFunc.pipeWidgetIds.heatNo],
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: (record[commonFunc.pipeWidgetIds.coatingNo] || record["Coating Number"]),
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: (record[commonFunc.pipeWidgetIds.length] || record["Length (m)"]),
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: record[commonFunc.bendWidgetIds.angle],
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: record[commonFunc.weldWidgetIds.weldJointNumber],
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: record[commonFunc.weldWidgetIds.inspectionPerformed],
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: (record[commonFunc.weldWidgetIds.welderId] && record[commonFunc.weldWidgetIds.welderId].length) ? record[commonFunc.weldWidgetIds.welderId].toString().replace(/,/g, '/') : '',
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: (record[commonFunc.weldWidgetIds.rootPass] && record[commonFunc.weldWidgetIds.rootPass].length) ? record[commonFunc.weldWidgetIds.rootPass].toString().replace(/,/g, '/') : '',
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: (record[commonFunc.weldWidgetIds.hotPass] && record[commonFunc.weldWidgetIds.hotPass].length) ? record[commonFunc.weldWidgetIds.hotPass].toString().replace(/,/g, '/') : '',
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: (record[commonFunc.weldWidgetIds.fillerPass] && record[commonFunc.weldWidgetIds.fillerPass].length) ? record[commonFunc.weldWidgetIds.fillerPass].toString().replace(/,/g, '/') : '',
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: (record[commonFunc.weldWidgetIds.capPass] && record[commonFunc.weldWidgetIds.capPass].length) ? record[commonFunc.weldWidgetIds.capPass].toString().replace(/,/g, '/') : '',
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: record[commonFunc.weldWidgetIds.wpsNo],
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: record[commonFunc.weldWidgetIds.remarks],
                    alignment: "center",
                    border: [true, true, true, true]
                }
            ]
        );
        nextRecord();
    }, function (err) {
        callback(tablesData);
    })
}

function prepareProgress(data, callback) {
    excelConstants.fetchActivityProgress(data, function(progress) {
        var todayProgress = 0;
        var previousProgress = 0;
        var totalProgress = 0;
        if(progress.length) {
            let today = progress[0].Today[0] || " ";
            let previous = progress[0].Previous[0] || " ";

            if(today.totalJoints)
            todayProgress = parseFloat(today.totalJoints);
            if(previous.totalJoints)
            previousProgress = parseFloat(previous.totalJoints);
        }
        totalProgress = todayProgress + previousProgress;
        var progress = [
            [
                {
                    text: commonFunc.weldWidgetLabels.progress,
                    border: [true, true, true, true],
                    colSpan: 15
                },
                {},
                {},
                {},
                {},
                {},
                {},
                {},
                {},
                {},
                {},
                {},
                {},
                {},
                {}
            ],
            [
                {
                    text: commonFunc.weldWidgetLabels.totalJointCompleted,
                    border: [true, true, true, true],
                    alignment: "center",
                    colSpan: 15
                },
                {},
                {},
                {},
                {},
                {},
                {},
                {},
                {},
                {},
                {},
                {},
                {},
                {},
                {}
            ],
            [
                {
                    text: dateRange.today,
                    border: [true, true, true, true],
                    alignment: "center",
                    colSpan: 5
                },
                {},
                {},
                {},
                {},
                {
                    text: dateRange.previous,
                    border: [true, true, true, true],
                    alignment: "center",
                    colSpan: 5
                },
                {},
                {},
                {},
                {},
                {
                    text: commonFunc.weldWidgetLabels.cummulative,
                    border: [true, true, true, true],
                    alignment: "center",
                    colSpan: 5
                },
                {},
                {},
                {},
                {}
            ],
            [
                {
                    text: todayProgress,
                    border: [true, true, true, true],
                    alignment: "center",
                    // margin: [0, 15, 0, 0],
                    colSpan: 5
                },
                {},
                {},
                {},
                {},
                {
                    text: previousProgress,
                    border: [true, true, true, true],
                    alignment: "center",
                    colSpan: 5
                },
                {},
                {},
                {},
                {},
                {
                    text: totalProgress,
                    border: [true, true, true, true],
                    alignment: "center",
                    colSpan: 5
                },
                {},
                {},
                {},
                {}
            ],
        ];
        callback(progress)
    })
}

function prepareSignatures(projectDetails, callback) {
    // if(dateRange.reportNo) {
    //     callback([]);
    // } else {
        var today = new Date();
        var date = today.getDate() + '-' + (today.getMonth() + 1) + '-' + today.getFullYear();
        let client = projectDetails.clientno || " ";
        let contractor = projectDetails.contractorno || " ";
        getSignatures(projectDetails, function (contractorSign, clientSign) {
            var signatures = [
                [
                    {
                        text: "",
                        border: [true, true, true, true],
                        colSpan: 15,
                        margin: [0, 15, 0, 0]
                    },
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {}
                ],
                [
                    {
                        text: commonFunc.weldWidgetLabels.contractor,
                        bold: true,
                        border: [true, true, true, true],
                        alignment: "center",
                        colSpan: 8
                    },
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {
                        text: commonFunc.weldWidgetLabels.client,
                        bold: true,
                        border: [true, true, true, true],
                        alignment: "center",
                        colSpan: 7
                    },
                    {},
                    {},
                    {},
                    {},
                    {},
                    {}
                ],
                [
                    {
                        text: commonFunc.weldWidgetLabels.sign,
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    contractorSign,
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                    clientSign,
                    {},
                    {},
                    {},
                    {},
                    {},
                    {}
                ],
                [
                    {
                        text: commonFunc.weldWidgetLabels.name,
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: contractor[0].name || " ",
                        border: [true, true, true, true],
                        colSpan: 7
                    },
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {
                        text: client[0].name || " ",
                        border: [true, true, true, true],
                        colSpan: 7
                    },
                    {},
                    {},
                    {},
                    {},
                    {},
                    {}
                ],
                [
                    {
                        text: commonFunc.weldWidgetLabels.date,
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: dateRange.vendorDate,
                        border: [true, true, true, true],
                        colSpan: 7
                    },
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {
                        text: dateRange.vendorDate,
                        border: [true, true, true, true],
                        colSpan: 7
                    },
                    {},
                    {},
                    {},
                    {},
                    {},
                    {}
                ]
            ];
            callback(signatures);
        })
    // }
}


async function getBase64FromUrl(url) {
    const response = await axios.get(url, { responseType: "arraybuffer" });
    const base64 = Buffer.from(response.data, "binary").toString("base64");
    return `data:image/jpeg;base64,${base64}`; // adjust MIME if needed
  }
  
  
  async function getSignatures(projectDetails, callback) {
      try {
          const vendorIds = [
              ObjectId.createFromHexString(projectDetails.contractorno[0]._id),
              ObjectId.createFromHexString(projectDetails.clientno[0]._id)
          ];
          await client.connect();
          const vendors = await client.db("AGPTRIAL").collection('Vendors').find({ _id: { $in: vendorIds } }).toArray();
          let contractorSign, clientSign;
          if (vendors.length) {
              let contractorIndex = vendors.findIndex(x => x._id == projectDetails.contractorno[0]._id);
              let clientIndex = vendors.findIndex(x => x._id == projectDetails.clientno[0]._id);
              getContractorSign(contractorIndex, vendors, function (contractorSignature) {
                  contractorSign = contractorSignature;
                  getClientSign(clientIndex, vendors, function (clientSignature) {
                      clientSign = clientSignature;
                      callback(contractorSign, clientSign);
                  })
              })
          } else {
              contractorSign = {
                  text: "N/A",
                  margin: [0, 10, 0, 10],
                  border: [true, true, true, true],
                  alignment: "center",
                  colSpan: 7
              }
              clientSign = {
                  text: "N/A",
                  margin: [0, 10, 0, 10],
                  border: [true, true, true, true],
                  alignment: "center",
                  colSpan: 7
              }
              callback(contractorSign, clientSign);
          }
      } catch (err) {
          console.error("Error fetching vendors:", err);
          const contractorSign = {
              text: "N/A",
              margin: [0, 10, 0, 10],
              border: [true, true, true, true],
              alignment: "center",
              colSpan: 7
          }
          const clientSign = {
              text: "N/A",
              margin: [0, 10, 0, 10],
              border: [true, true, true, true],
              alignment: "center",
              colSpan: 7
          }
          callback(contractorSign, clientSign);
  
      }
  }
  
  function getContractorSign(contractorIndex, vendors, callback) {
      let contractorSign;
      if (contractorIndex != -1) {
          var imageField = vendors[contractorIndex].img;
          if (imageField) {
              getBase64FromUrl(imageField)
                  .then((base64Image) => {
                      photo = {
                          image: base64Image,
                          fit: [140, 140],
                          border: [true, true, true, true],
                          alignment: "center",
                          colSpan:7
                      };
                      callback(photo);
                  })
                  .catch((err) => {
                      console.error("Error fetching vendors:", err);                    
                      photo = {
                          text: "N/A",
                          margin: [0, 10, 0, 10],
                          border: [true, true, true, true],
                          alignment: "center",
                          colSpan:7
                      };
                      callback(photo);
                  });
          } else {
              photo = {
                  text: "",
                  alignment: "center",
                  border: [true, true, true, true],
                  alignment: "center",
                          colSpan:7
              };
              callback(photo);
          }
      } else {
          contractorSign = {
              text: "N/A",
              margin: [0, 10, 0, 10],
              border: [true, true, true, true],
              alignment: "center",
              colSpan:7
          }
          callback(contractorSign);
      }
  }
  
  function getClientSign(clientIndex, vendors, callback) {
      let clientSign;
      if (clientIndex != -1) {
          var imageField = vendors[clientIndex].img;
          if (imageField) {
              getBase64FromUrl(imageField)
                  .then((base64Image) => {
                      photo = {
                          image: base64Image,
                          fit: [140, 140],
                          border: [true, true, true, true],
                          alignment: "center",
                          colSpan: 7
                      };
                      callback(photo);
                  })
                  .catch((err) => {
                      photo = {
                          text: "N/A",
                          margin: [0, 10, 0, 10],
                          border: [true, true, true, true],
                          alignment: "center",
                          colSpan:7
                      };
                      callback(photo);
                  });
          } else {
              photo = {
                  text: "",
                  alignment: "center",
                  border: [true, true, true, true],
                  alignment: "center",
                  colSpan:7
              };
              log("Done: getPhoto with no image.");
              callback(photo);
          }
      } else {
          clientSign = {
              text: "N/A",
              margin: [0, 10, 0, 10],
              border: [true, true, true, true],
              alignment: "center",
              colSpan: 7
          }
          callback(clientSign);
      }
  }


module.exports = {
    generateMainlineWeldingPdf: generateMainlineWeldingPdf
}