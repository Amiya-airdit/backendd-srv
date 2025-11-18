var commonFunctions = require("../commonPdfFunctions");
var async = require("async");
const axios = require("axios");
const { MongoClient } = require("mongodb");
const { ObjectId } = require('bson');
// const uri = "mongodb://Amiya:Amiya1999@74.225.222.62:27017/";
const uri = "mongodb+srv://azure:omJdbFpGU5RJBqQm@cluster1.qbami.mongodb.net/?retryWrites=true&w=majority&appName=Cluster1";
const client = new MongoClient(uri, { useNewUrlParser: true, useUnifiedTopology: true });


var excelConstants = require('../../Mainfiles/excelConstants');
var commonFunc = require('../../Common/commonFunction');

var pdfinfo = {
    title: 'AG&P',
    author: 'MM',
    subject: 'Activity Reports',
    keywords: 'AG&P'
};
var pageMargins = [25, 30, 25, 30];
var pageOrientation = "landscape";
var pageSize = "A1";
var styles = {
    LoweringReport: {
        fontSize: 16
    },
    indexPage: {
        fontSize: 30
    }
}
var dateRange;


function generateLoweringPdf(body, callback) {
    commonFunctions.getRecordsForGeneration(body, function (records) {
        if (records.status == 500) {
            callback(records);
        }
        else if (records.status == 204) {
            callback(records);
        } else {
            commonFunctions.formDisplayField(body.formid, function (displayField) {
                if (displayField.status == 500) {
                    callback(displayField);
                } else {
                    prepareLoweringPdf(records, body, displayField, function (response) {
                        callback(response);
                    })
                }
            })
        }
    })
}



function prepareLoweringPdf(records, body, displayField, callback) {
    var pdfcontent = [];
    var recordBody = [];
    dateRange = excelConstants.dateRangeCalculation(body);

    prepareHeading(function (heading) {
        recordBody.push(heading);
        body['projectId'] = body.taskid;
        body['reportName'] = commonFunc.reportNames.lowering;
        excelConstants.fetchReportNumber(body, function (reportNo) {
            if (dateRange.reportNo)
                reportNo = "";
            prepareProjectDetails(body, reportNo, function (projectDetails, projectData) {
                recordBody = recordBody.concat(projectDetails);
                prepareTablesData(records, projectData, body, function (tablesData) {
                    recordBody = recordBody.concat(tablesData);
                    prepareSignatures(projectData, function (signatures) {
                        recordBody = recordBody.concat(signatures);
                        var recordTable = {
                            style: "LoweringReport",
                            table: {
                                widths: [220, 180, 180, 180, 180, 180, 180, 180, 180, 180, 180, 220],
                                body: recordBody,
                                dontBreakRows: true
                            },
                            margin: [0, 10, 0, 0],
                            layout: {
                                defaultBorder: false
                            }
                        }
                        pdfcontent.push(recordTable);
                        // var projectName = body.taskName;
                        // projectName = projectName.replace(/\//g,'');
                        commonFunctions.generatePDF(body, body.taskName, pageMargins, pageOrientation, pageSize, pdfinfo, pdfcontent, styles, undefined, function (response) {
                            // body['projectId'] = body.taskid;
                            // body['reportName'] = 'Lowering';
                            // excelConstants.saveReportNumber(body, function() {
                            callback(response);
                            // })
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
            alignment: 'center',
            margin: [0, 10, 0, 10],
            fit: [120, 120],
            border: [true, true, true, true]
        },
        {
            text: "LOWERING REPORT",
            fontSize: 20,
            bold: true,
            colSpan: 10,
            alignment: 'center',
            margin: [0, 40, 0, 0],

            border: [true, true, true, true],
            id: "Record1"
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
        // {},
        {
            text: " ",
            alignment: 'center',
            margin: [0, 10, 0, 10],
            border: [true, true, true, true]
        }
    ];



    callback(heading);
}

async function prepareProjectDetails(body, reportNo, callback) {

    var today = new Date();

    var dateStr = today.getDate() + '-' + (today.getMonth() + 1) + '-' + today.getFullYear();
    var projectDetails = [];

    var timeStamp = today.getTime();
    timeStamp = timeStamp.toString().substring(1, 6);
    await client.connect();
    let task = await client.db("AGPTRIAL").collection("Projects").findOne({ _id: ObjectId.createFromHexString(body.taskid) })
    if (task) {
        let client = task.clientno || " ";
        let pmc = task.pmcno || " ";
        let contractor = task.contractorno || " ";
        projectDetails.push(
            [
                {
                    text: "Project Name",
                    bold: true,
                    border: [true, true, false, false],
                    colSpan: 3
                },
                {},
                {},
                {
                    text: ": " + task.name,
                    border: [false, false, true, false],
                    colSpan: 9
                },
                //{},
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
                    text: "Client",
                    bold: true,
                    border: [true, false, false, false],
                    colSpan: 3
                },
                {},
                {},
                {
                    text: ": " + client[0].name || " ",
                    border: [false, false, false, false],
                    colSpan: 4
                },
                {},
                {},
                {},
                {
                    text: dateRange.reportNo ? '' : "Report No.",
                    bold: true,
                    border: [false, false, false, false],
                },
                {
                    text: dateRange.reportNo ? '' : ": " + reportNo,
                    border: [false, false, true, false],
                    colSpan: 4
                },
                //{},                   
                {},
                {},
                {}
            ],

            [
                {
                    text: "Execution Partner",
                    bold: true,
                    border: [true, false, false, false],
                    colSpan: 3
                },
                {},
                {},
                {
                    text: ": " + pmc[0].name || " ",
                    colSpan: 4,
                    border: [false, false, false, false]
                },
                {},
                {},
                {},
                {
                    text: "Doc. No.",
                    bold: true,
                    border: [false, false, false, false],
                },
                {
                    text: ": " + " ",
                    border: [false, false, true, false],
                    colSpan: 4
                },
                //{},
                {},
                {},
                {}
            ],
            [
                {
                    text: "Contractor",
                    bold: true,
                    border: [true, false, false, false],
                    colSpan: 3
                },
                {},
                {},
                {
                    text: ": " + contractor[0].name || "",
                    colSpan: 4,
                    border: [false, false, false, false]
                },
                {},
                {},
                {},
                {
                    text: "Report Generated Date",
                    bold: true,
                    border: [false, false, false, false],
                },
                {
                    text: ": " + dateStr,
                    border: [false, false, true, false],
                    colSpan: 4
                },
                //{},
                {},
                {},
                {}
            ]
        );

        callback(projectDetails, task);
    }
    else {
        console.log("No Task Found");
    }

}

function prepareTablesData(records, projectData, data, callback) {
    var today = new Date();
    var tablesData = [];
    var timeStamp = today.getTime();
    timeStamp = timeStamp.toString().substring(1, 6);
    excelConstants.fetchActivityProgress(data, function (progress) {
        var todayProgress = 0;
        var previousProgress = 0;
        var todayNoProgress = 0;
        var previousNoProgress = 0;
        var totalProgress = 0;
        var totalNoProgress = 0;
        if (progress.length) {
            let today = progress[0].Today[0] || " ";
            let previous = progress[0].Previous[0] || " ";
            let todayNos = progress[0].TodaySections[0] || " ";
            let previousNos = progress[0].PreviousSections[0] || " ";

            if (today.Total)
                todayProgress = parseFloat(today.Total);
            if (previous.Total)
                previousProgress = parseFloat(previous.Total);
            if (todayNos.totalSections)
                todayNoProgress = parseFloat(todayNos.totalSections);
            if (previousNos.totalSections)
                previousNoProgress = parseFloat(previousNos.totalSections);
        }
        totalProgress = todayProgress + previousProgress;
        totalNoProgress = todayNoProgress + previousNoProgress;



        tablesData.push(
            [
                {
                    text: "Sr. No.",
                    alignment: "center",
                    border: [true, true, true, true],
                    rowSpan: 2
                },
                {
                    text: "Chainage (m)",
                    colSpan: 2,
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {},
                {
                    text: "Joint No.(s)",
                    rowSpan: 2,
                    alignment: "center",
                    border: [true, true, true, true]
                },
                //  {},
                {
                    text: "Section Length(m)",
                    alignment: "center",
                    border: [true, true, true, true],
                    rowSpan: 2
                },

                {
                    text: "Bottom Trench surface",
                    alignment: "center",
                    border: [true, true, true, true],
                    rowSpan: 2
                },


                {
                    text: "Padding",
                    alignment: "center",
                    border: [true, true, true, true],
                    rowSpan: 2
                },
                {
                    text: "Cover",
                    alignment: "center",
                    border: [true, true, true, true],
                    rowSpan: 2
                },
                {
                    text: "Utility",
                    alignment: "center",
                    border: [true, true, true, true],
                    rowSpan: 2
                },
                {
                    text: "Distance From Other Utilities(m)",
                    alignment: "center",
                    border: [true, true, true, true],
                    rowSpan: 2
                },
                {
                    text: "Holiday Test Check",
                    alignment: "center",
                    border: [true, true, true, true],
                    rowSpan: 2
                },
                {
                    text: "Remarks",
                    alignment: "center",
                    border: [true, true, true, true],
                    rowSpan: 2
                }


            ],
            [
                {},
                {
                    text: "From",
                    alignment: "center",
                    border: [true, true, true, true]
                },

                {
                    text: "To",
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {},
                // {
                //     text: "From",
                //     alignment: "center",
                //     border: [true, true, true, true]
                // },

                // {
                //     text: "To",
                //     alignment: "center",
                //     border: [true, true, true, true]
                // },
                {},
                {},
                {},
                {},
                {},
                {},
                {},
                {},


            ]
        );

        var rowCount = 1;
        var cummulative = 0;
        var fieldProblems = [];
        async.forEachSeries(records, function (record, nextRecord) {
            var record = JSON.parse(JSON.stringify(record));
            if (record[commonFunc.loweringWidgetIds.fieldProblem])
                fieldProblems.push(record[commonFunc.loweringWidgetIds.fieldProblem]);
            if (record['Id_2968391615'] && parseFloat(record['Id_2968391615']) != NaN) {
                cummulative = cummulative + parseFloat(record['Id_2968391615']);
            } else {
                cummulative = cummulative + 0;
            }
            tablesData.push([
                {
                    text: rowCount,
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: record['Id_5706082250'],
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: record['Id_9497321496'],
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    type: 'none',
                    ol: record['Id_2736750530'],
                    alignment: "center",
                    border: [true, true, true, true]
                },
                // {
                //     text: record['Id_8768782740'],
                //     alignment: "center",
                //     border: [true, true, true, true]
                // },
                {
                    text: isNaN(parseFloat(record['Id_2968391615'])) ? record['Id_2968391615'] : parseFloat(record['Id_2968391615']),
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: record['Id_6969473118'],
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: record['Id_4254761413'],
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: record['Id_9370696042'],
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: record['Id_4343725966'],
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: record['Id_7288750439'],
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: record['Id_3691335410'],
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: record['Id_8660476654'],
                    alignment: "center",
                    border: [true, true, true, true]
                }
            ]);
            rowCount++;
            nextRecord();
        }, function (err1) {
            tablesData.push(
                [
                    {
                        text: " ",
                        colSpan: 3,
                        border: [true, true, true, true]
                    }, {}, {},
                    {
                        text: "TOTAL",
                        bold: true,
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: parseFloat(cummulative).toFixed(2),
                        border: [true, true, true, true],
                        alignment: "center",
                    },
                    {},
                    {
                        text: " ",
                        border: [true, true, true, true],
                        alignment: "center",
                        colSpan: 6
                    }, {}, {}, {}, {}, {},
                    // {}
                ],
                [
                    {
                        text: " ",
                        colSpan: 12,
                        alignment: "center",
                        border: [true, true, true, true]
                    }, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},
                    // {}
                ],
                [
                    {
                        text: "Progress ",
                        colSpan: 3,
                        alignment: "center",
                        border: [true, true, true, true]
                    }, {}, {},
                    {
                        text: dateRange.today,
                        colSpan: 3,
                        alignment: "center",
                        border: [true, true, true, true]
                    }, {}, {},
                    {
                        text: dateRange.previous,
                        colSpan: 3,
                        alignment: "center",
                        border: [true, true, true, true]
                    }, {},

                    {
                        text: "",
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: "",
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: "Cumulative",
                        alignment: "center",
                        colSpan: 2,
                        border: [true, true, true, true]
                    },
                    {}
                ],
                [
                    {
                        text: "No of Section  ",
                        colSpan: 3,
                        alignment: "center",
                        border: [true, true, true, true]
                    }, {}, {},
                    {
                        text: todayNoProgress,
                        colSpan: 3,
                        alignment: "center",
                        border: [true, true, true, true]
                    }, {}, {},
                    {
                        text: previousNoProgress,
                        colSpan: 3,
                        alignment: "center",
                        border: [true, true, true, true]
                    }, {},

                    {
                        text: "",
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: "",
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: totalNoProgress,
                        alignment: "center",
                        colSpan: 2,
                        border: [true, true, true, true]
                    },
                    {
                    }
                ],
                [
                    {
                        text: "Length (m)  ",
                        colSpan: 3,
                        alignment: "center",
                        border: [true, true, true, true]
                    }, {}, {},
                    {
                        text: todayProgress.toFixed(2),
                        colSpan: 3,
                        alignment: "center",
                        border: [true, true, true, true]
                    }, {}, {},
                    {
                        text: previousProgress.toFixed(2),
                        colSpan: 3,
                        alignment: "center",
                        border: [true, true, true, true]
                    }, {},

                    {
                        text: "",
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: "",
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: parseFloat(totalProgress).toFixed(2),
                        alignment: "center",
                        colSpan: 2,
                        border: [true, true, true, true]
                    },
                    {}
                ],
                [
                    {
                        text: "Field Problem (if any) ",
                        alignment: "left",
                        border: [true, true, true, true]
                    },
                    {
                        text: fieldProblems.toString(),
                        colSpan: 11,
                        border: [true, true, true, true]
                    },
                    {}, {}, {}, {}, {}, {}, {}, {}, {}, {},
                    //{}


                ],
                // [
                //     {
                //         text: "Remarks :",
                //         colSpan: 13,
                //         alignment: "left",
                //         border: [true, true, true, true]
                //     }, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}
                // ],
                [
                    {
                        text: "Note :",
                        colSpan: 12,
                        alignment: "left",
                        border: [true, true, true, false]
                    }, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},
                    //{}


                ],

                [
                    {
                        text: " 1.Mention Reference data for As built drawing on back side of the report",
                        colSpan: 12,
                        alignment: "left",
                        border: [true, false, true, false]
                    }, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},
                    //{}


                ],
                [
                    {
                        text: " 2. When laid parallel to any existing underground cable, drain or other utilities, the pipeline or main shall be laid with a clear distance of at least 300 mm from existing utility.",
                        colSpan: 12,
                        alignment: "left",
                        border: [true, false, true, false]
                    }, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},
                    //{}


                ],
                [
                    {
                        text: " 3. When a buried steel pipeline or main has to cross any existing underground pipeline, cable, drain or other services, the pipeline shall be laid at least 300 mm below from such services.",
                        colSpan: 12,
                        alignment: "left",
                        border: [true, false, true, false]
                    }, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},
                    //{}


                ],
                [
                    {
                        text: " 4. While laying more than one new hydrocarbon pipelines or mains in the same trench, clear separation of minimum 500 mm shall be maintained between adjacent pipelines.",
                        colSpan: 12,
                        alignment: "left",
                        border: [true, false, true, false]
                    }, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},
                    //{}


                ],
                [{
                    text: " 5. Minimum 03 meter separation to be maintained between the steel pipe line and footing of transmission tower ( Note the actual distance in the remarks column)",
                    colSpan: 12,
                    alignment: "left",
                    border: dateRange.reportNo ? [true, false, true, true] : [true, false, true, false]
                }, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {},
                    //{}


                ]

            );

            callback(tablesData);
        })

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
            [{
                text: " ",
                border: [true, true, true, true]
            },
            {
                text: "Contractor",
                colSpan: 6,
                alignment: "center",
                border: [true, true, true, true]
            },
            {}, {}, {}, {}, {},
            {
                text: "Client",
                colSpan: 5,
                alignment: "center",
                border: [true, true, true, true]
            },
            {}, {}, {}, {},
                //{}


            ],
            [{
                text: "Sign",
                alignment: "center",
                border: [true, true, true, true]
            },
                contractorSign,
            {}, {}, {}, {}, {},
                clientSign,
            {}, {}, {}, {},
                // {}


            ],
            [{
                text: "Name",
                alignment: "center",
                border: [true, true, true, true]
            },
            {
                text: contractor[0].name || " ",
                colSpan: 6,
                alignment: "center",
                border: [true, true, true, true]
            },
            {}, {}, {}, {}, {},
            {
                text: client[0].name || " ",
                colSpan: 5,
                alignment: "center",
                border: [true, true, true, true]
            },
            {}, {}, {}, {},
                // {}


            ],
            [{
                text: "Date",
                alignment: "center",
                border: [true, true, true, true]
            },
            {
                text: dateRange.vendorDate,
                colSpan: 6,
                alignment: "center",
                border: [true, true, true, true]
            },
            {}, {}, {}, {}, {},
            {
                text: dateRange.vendorDate,
                colSpan: 5,
                alignment: "center",
                border: [true, true, true, true]
            },
            {}, {}, {}, {},
                // {}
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
                  colSpan: 5
              }
              clientSign = {
                  text: "N/A",
                  margin: [0, 10, 0, 10],
                  border: [true, true, true, true],
                  alignment: "center",
                  colSpan: 4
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
              colSpan: 5
          }
          const clientSign = {
              text: "N/A",
              margin: [0, 10, 0, 10],
              border: [true, true, true, true],
              alignment: "center",
              colSpan: 4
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
                          colSpan: 6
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
                          colSpan: 5
                      };
                      callback(photo);
                  });
          } else {
              photo = {
                  text: "",
                  alignment: "center",
                  border: [true, true, true, true],
              };
              callback(photo);
          }
      } else {
          contractorSign = {
              text: "N/A",
              margin: [0, 10, 0, 10],
              border: [true, true, true, true],
              alignment: "center",
              colSpan: 5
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
                          colSpan: 5
                      };
                      callback(photo);
                  })
                  .catch((err) => {
                      photo = {
                          text: "N/A",
                          margin: [0, 10, 0, 10],
                          border: [true, true, true, true],
                          alignment: "center",
                          colSpan: 6
                      };
                      callback(photo);
                  });
          } else {
              photo = {
                  text: "",
                  alignment: "center",
                  border: [true, true, true, true],
                          alignment: "center",
                          colSpan: 5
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
              colSpan: 6
          }
          callback(clientSign);
      }
  }


module.exports = {
    generateLoweringPdf: generateLoweringPdf
}
