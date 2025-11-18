/*  */

var commonFunctions = require("../commonPdfFunctions");
var async = require("async");
const axios = require("axios");
const { MongoClient } = require("mongodb");
const { ObjectId } = require('bson');
// const uri = "mongodb://Amiya:Amiya1999@74.225.222.62:27017/";
const uri = "mongodb+srv://azure:omJdbFpGU5RJBqQm@cluster1.qbami.mongodb.net/?retryWrites=true&w=majority&appName=Cluster1";
const client = new MongoClient(uri, { useNewUrlParser: true, useUnifiedTopology: true });
// var rowClearingAndGradingConstants = require("../rowClearingAndGrading/rowClearingAndGradingConstants");
// var rowClearingAndGradingLabels = rowClearingAndGradingConstants.labels;
// var rowClearingAndGradingIds = rowClearingAndGradingConstants.ids;
// var assets = require('../../ThinkGasCustomizations/thinkgas-module/thinkgas-assets/models/assets');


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
    backFillingReport: {
        fontSize: 16
    },
    indexPage: {
        fontSize: 30
    }
}
var dateRange;


function generateBackFillingPdf(body, callback) {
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
                    prepareBackfillingPdf(records, body, displayField, function (response) {
                        callback(response);
                    })
                }
            })
        }
    })
}



function prepareBackfillingPdf(records, body, displayField, callback) {
    var pdfcontent = [];
    var recordBody = [];
    dateRange = excelConstants.dateRangeCalculation(body);

    prepareHeading(function (heading) {
        recordBody.push(heading);
        body['projectId'] = body.taskid;
        body['reportName'] = commonFunc.reportNames.backfilling;
        let details = {};
        if (records.length > 0) {
            let record = JSON.parse(JSON.stringify(records[0]));
            if (record["Id_2427442970"])
                details["weldNo"] = record["Id_2427442970"];
            else
                details["weldNo"] = record["Id_1561851616"];
            details['projectId'] = body.taskid;
        }
        excelConstants.fetchReportNumber(body, function (reportNo) {
            excelConstants.fetchPipeSize(details, function (pipeSpec) {
                if (dateRange.reportNo)
                    reportNo = "";
                prepareProjectDetails(body, reportNo, pipeSpec, function (projectDetails, projectData) {
                    recordBody = recordBody.concat(projectDetails);
                    prepareTablesData(records, projectData, body, function (tablesData) {
                        recordBody = recordBody.concat(tablesData);
                        prepareSignatures(projectData, function (signatures) {
                            recordBody = recordBody.concat(signatures);
                            var recordTable = {
                                style: "backFillingReport",
                                table: {
                                    widths: [225, 200, 200, 225, 200, 200, 225, 225, 225, 225],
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
                                // body['reportName'] = 'Backfilling';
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
            alignment: 'center',
            margin: [0, 10, 0, 10],
            fit: [120, 120],
            border: [true, true, true, true]
        },
        {
            text: "BACKFILLING REPORT",
            fontSize: 20,
            bold: true,
            colSpan: 8,
            alignment: 'center',
            margin: [0, 40, 0, 0],
            border: [true, true, true, true]
        },
        {},
        {},
        {},
        {},
        {},
        {},
        {},
        //{},
        {
            text: " ",
            alignment: 'center',
            margin: [0, 10, 0, 10],
            border: [true, true, true, true]
        }
    ];

    callback(heading);
}

async function prepareProjectDetails(body, reportNo, pipeSpec, callback) {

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
                    colSpan: 2
                },
                {},
                {
                    text: ": " + task.name,
                    colSpan: 8,
                    border: [false, true, true, false]
                },
                {},
                {},
                {},
                {},
                {},
                {},
                // {},
                {}
            ],
            [
                {
                    text: "Client",
                    bold: true,
                    border: [true, false, false, false],
                    colSpan: 2
                },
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
                    text: "Doc No.",
                    bold: true,
                    border: [false, false, false, false],
                },
                {
                    text: ": ",
                    border: [false, false, true, false],
                    colSpan: 3
                },
                {},
                // {},
                {}
            ],
            [
                {
                    text: "Execution Partner",
                    bold: true,
                    border: [true, false, false, false],
                    colSpan: 2
                },
                {},
                {
                    text: ": " + pmc[0].name || " ",
                    border: [false, false, false, false],
                    colSpan: 4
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
                    colSpan: 3
                },
                {},
                //  {},
                {}
            ],
            [
                {
                    text: "Contractor",
                    bold: true,
                    border: [true, false, false, false],
                    colSpan: 2
                },
                {},
                {
                    text: ": " + contractor[0].name || "",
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
                    colSpan: 3
                },
                {},
                //  {},
                {}
            ],

            [
                {
                    text: "Pipe size & Specification",
                    bold: true,
                    border: [true, false, false, false],
                    colSpan: 2
                },
                {},
                {
                    text: ": " + pipeSpec,
                    border: [false, false, true, false],
                    colSpan: 8
                },
                {},
                {},
                {},
                {},
                {},
                //  {},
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
        var totalProgress = 0;
        if (progress.length) {
            let today = progress[0].Today[0] || " ";
            let previous = progress[0].Previous[0] || " ";
            if (today.Total)
                todayProgress = parseFloat(today.Total);
            if (previous.Total)
                previousProgress = parseFloat(previous.Total);
        }

        totalProgress = todayProgress + previousProgress;



        tablesData.push(
            [
                {
                    text: "Sr. no.",
                    alignment: "center",
                    rowSpan: 2,
                    border: [true, true, true, true]
                },

                {
                    text: "Chainage",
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
                {
                    text: "Section Length     (m)",
                    rowSpan: 2,
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: "Padding Check",
                    rowSpan: 2,
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: "Crown",
                    rowSpan: 2,
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: "Warning Mat",
                    rowSpan: 2,
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: "Any special protection",
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: "Remarks",
                    rowSpan: 2,
                    alignment: "center",
                    border: [true, true, true, true]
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
                // {},
                // {
                //      text:"From",
                //     alignment:"center",
                //     border:[true,true,true,true]
                // },
                // {
                //     text:"To",
                //     alignment:"center",
                //     border:[true,true,true,true]
                // },
                {

                },
                {

                },
                {

                },
                {

                },
                {
                    text: "If req",
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {

                }

            ]
        );

        var rowCount = 1;
        var cummulative = 0;
        async.forEachSeries(records, function (record, nextRecord) {
            var record = JSON.parse(JSON.stringify(record));

            if (record['Id_1567869128'] && parseFloat(record['Id_1567869128']) != NaN) {
                cummulative = cummulative + parseFloat(record['Id_1567869128']);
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
                    text: record['Id_7197420905'],
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: record['Id_5550856264'],
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    type: 'none',
                    ol: record['Id_2542874873'],
                    alignment: "center",
                    border: [true, true, true, true]
                },
                // {
                //     text: record['Id_1561851616'],
                //     alignment: "center",
                //     border: [true, true, true, true]
                // },
                {
                    text: isNaN(parseFloat(record['Id_1567869128'])) ? record['Id_1567869128'] : parseFloat(record['Id_1567869128']).toFixed(2),
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: record['Id_6545160103'],
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: record['Id_2888624632'],
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: record['Id_2498739236'],
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: record['Id_5356106134'],
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: record['Id_3420248098'],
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
                    //{}, 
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
                        colSpan: 4
                    }, {}, {}, {},
                    //{}
                ],

                [
                    {
                        text: " ",
                        colSpan: 10,
                        alignment: "center",
                        border: [true, true, true, true]
                    }, {}, {}, {}, {}, {}, {}, {}, {}, {},
                    //{}
                ],

                [
                    {
                        text: "Progress",
                        alignment: "center",
                        border: [true, true, true, true],
                        colSpan: 2
                    },
                    {},
                    {
                        text: dateRange.today,
                        border: [true, true, true, true],
                        alignment: "center",
                        colSpan: 3
                    },
                    {},
                    {},
                    {
                        text: dateRange.previous,
                        border: [true, true, true, true],
                        alignment: "center",
                        colSpan: 3

                    },
                    {},
                    {},
                    {
                        text: "Cumulative",
                        border: [true, true, true, true],
                        alignment: "center",
                        colSpan: 2
                    },
                    {},
                    //{}
                ],
                [
                    {
                        text: " ",
                        border: [true, true, true, true],
                        alignment: "center",
                        colSpan: 2
                    },
                    {},
                    {
                        text: todayProgress.toFixed(2),
                        border: [true, true, true, true],
                        alignment: "center",
                        colSpan: 3
                    },
                    {},
                    {},
                    {
                        text: previousProgress.toFixed(2),
                        border: [true, true, true, true],
                        alignment: "center",
                        colSpan: 3
                    },
                    {},
                    {},
                    {
                        text: totalProgress.toFixed(2),
                        border: [true, true, true, true],
                        alignment: "center",
                        colSpan: 2
                    },
                    //{},
                    {}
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
                    colSpan: 5,
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {}, {}, {}, {},
                {
                    text: "Client",
                    colSpan: 4,
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {}, {}, {}, 
                //{}


            ],
                [  {
                    text:"Sign",
                    alignment:"center",
                    border:[true,true,true,true]
                },
                contractorSign,
            {}, {}, {}, {},
                clientSign,
            {}, {}, {},
                //{}


            ],
                [  {
                    text:"Name",
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                text: contractor[0].name || " ",
                colSpan: 4,
                alignment: "center",
                border: [true, true, true, true]
            },
            {}, {}, {}, {},
            {
                    text:client[0].name || " ",
                    colSpan:4,
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {}, {}, {}
                

            ],
                [  {
                    text:"Date",
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                text: dateRange.vendorDate,
                colSpan: 5,
                alignment: "center",
                border: [true, true, true, true]
            },
                {},{},{},{},
                {
                text: dateRange.vendorDate,
                colSpan: 4,
                alignment: "center",
                border: [true, true, true, true]
            },
            {}, {}, {}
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
                        colSpan: 5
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
                        colSpan: 4
                    };
                    callback(photo);
                })
                .catch((err) => {
                    photo = {
                        text: "N/A",
                        margin: [0, 10, 0, 10],
                        border: [true, true, true, true],
                        alignment: "center",
                        colSpan: 4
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
    } else {
        clientSign = {
            text: "N/A",
            margin: [0, 10, 0, 10],
            border: [true, true, true, true],
            alignment: "center",
            colSpan: 4
        }
        callback(clientSign);
    }
}

module.exports = {
    generateBackFillingPdf: generateBackFillingPdf
}
