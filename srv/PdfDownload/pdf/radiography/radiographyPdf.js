/*  */

var commonFunctions = require("../commonPdfFunctions");
var async = require("async");
var radiographyConstants = require("../radiography/radiographyPDFConstants");
var radiographyLabels = radiographyConstants.labels;
var radiographyIds = radiographyConstants.ids;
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
var pageMargins = [25, 30, 35, 30];
var pageOrientation = "landscape";
var pageSize = "A1";
var styles = {
    pipebook: {
        fontSize: 16
    },
    indexPage: {
        fontSize: 30
    }
};
var dateRange;


function generateRadiographyPdf(body, callback) {
    commonFunctions.getRecordsForGeneration(body, function (records) {
        if (records.status == 204) {
            callback(records);
        }
        else if (records.status == 500) {
            callback(records);
        } else {
            prepareRadiographyPdf(records, body, function (response) {
                callback(response);
            })

        }
    })
}



function prepareRadiographyPdf(records, body, callback) {
    var pdfcontent = [];
    recordBody = [];
    dateRange = excelConstants.dateRangeCalculation(body);
    prepareHeading(function (heading) {
        recordBody.push(heading);
        body['projectId'] = body.taskid;
        body['reportName'] = commonFunc.reportNames.radiography;
        let details = {};
        if (records.length > 0) {
            let record = JSON.parse(JSON.stringify(records[0]));
            details["Reference standard"] = record[commonFunc.radiographyWidgets.referenceStandard];
            details["Radiation source"] = record[commonFunc.radiographyWidgets.radiationSource];
            details["Film Type"] = record[commonFunc.radiographyWidgets.filmType];
            details["Sensitivity"] = record[commonFunc.radiographyWidgets.sensitivity];
            details["WPS No"] = record[commonFunc.radiographyWidgets.wpsNo];
            details["Type of Panetrameter"] = record[commonFunc.radiographyWidgets.typeOfPanetrameter];
            // details["weldNo"] = record[commonFunc.radiographyWidgets.weldJointNumber];
            details["weldNo"] = records.map(x => x[commonFunc.radiographyWidgets.weldJointNumber]);
            details['projectId'] = body.taskid;
        }
        excelConstants.fetchReportNumber(body, function (reportNo) {
            excelConstants.fetchPipeSize(details, function (pipeSpec) {
                if (dateRange.reportNo)
                    reportNo = "";
                prepareProjectDetails(body, reportNo, details, pipeSpec, function (projectDetails, projectData) {
                    recordBody = recordBody.concat(projectDetails);
                    prepareTablesData(records, body, function (tablesData) {
                        recordBody = recordBody.concat(tablesData);
                        prepareSignatures(projectData, details, records, function (signatures) {
                            recordBody = recordBody.concat(signatures);
                            var recordTable = {
                                style: "pipebook",
                                table: {
                                    widths: [250, 180, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 250],
                                    body: recordBody,
                                    dontBreakRows: true
                                },
                                margin: [0, 10, 0, 0],
                                layout: {
                                    defaultBorder: false
                                }
                            }
                            pdfcontent.push(recordTable);
                            commonFunctions.generatePDF(body, body.taskName, pageMargins, pageOrientation, pageSize, pdfinfo, pdfcontent, styles, undefined, function (response) {
                                // body['projectId'] = body.taskid;
                                // body['reportName'] = 'Radiography';
                                // excelConstants.saveReportNumber(body, function () {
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
            text: "RADIOGRAPHY TEST REPORT",
            fontSize: 20,
            bold: true,
            colSpan: 11,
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
        {},
        {
            text: "",
            alignment: 'center',
            margin: [0, 10, 0, 10],
            border: [true, true, true, true]
        }
    ];


    callback(heading);
}

async function prepareProjectDetails(body, reportNo, details, pipeSpec, callback) {
    var today = new Date();
    var date = today.getDate() + '-' + (today.getMonth() + 1) + '-' + today.getFullYear();
    var projectDetails = [];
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
                    border: [false, false, true, false],
                    colSpan: 11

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
                    colSpan: 11,
                    border: [false, false, true, false]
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
                {}
            ],
            [
                {
                    text: "Execution Partner:",
                    bold: true,
                    border: [true, false, false, false],
                    colSpan: 2
                },
                {},
                {
                    text: ": " + pmc[0].name || " ",
                    border: [false, false, false, false],
                    colSpan: 5
                },
                {},
                {},
                {},
                {},
                {
                    text: "NDT Agency",
                    bold: true
                },
                {
                    text: ": " + task.ndtagency ? task.ndtagency : "",
                    colSpan: 5,
                    border: [false, false, true, false]
                },
                {},
                {},
                {},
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
                    text: ": " + contractor[0].name || " ",
                    colSpan: 5,
                    border: [false, false, false, false]
                },
                {},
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
                    colSpan: 5,
                    border: [false, false, true, false]
                },
                {},
                {},
                {},
                {}
            ],
            [
                {
                    text: "Reference standard",
                    bold: true,
                    border: [true, false, false, false],
                    colSpan: 2
                },
                {},

                {
                    text: ": " + details["Reference standard"],
                    colSpan: 5,
                    border: [false, false, false, false]
                },
                {},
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
                    colSpan: 5,
                    border: [false, false, true, false]
                },
                {},
                {},
                {},
                {}
            ],
            [
                {
                    text: "Radiation source",
                    bold: true,
                    border: [true, false, false, false],
                    colSpan: 2
                },
                {},
                {
                    text: ": " + details["Radiation source"],
                    colSpan: 5,
                    border: [false, false, false, false]
                },
                {},
                {},
                {},
                {},
                {
                    text: "Report Generated Date",
                    bold: true,
                    border: [false, false, false, false],
                },
                {
                    text: ": " + date,
                    colSpan: 5,
                    border: [false, false, true, false]
                },
                {},
                {},
                {},
                {}
            ],
            [
                {
                    text: "Film type",
                    bold: true,
                    border: [true, false, false, false],
                    colSpan: 2
                },
                {},
                {
                    text: ": " + details["Film Type"],
                    colSpan: 5,
                    border: [false, false, false, false]
                },
                {},
                {},
                {},
                {},
                {
                    text: "WPS No.",
                    bold: true,
                    border: [false, false, false, false],
                },
                {
                    text: ": " + details["WPS No"],
                    colSpan: 5,
                    border: [false, false, true, false]
                },
                {},
                {},
                {},
                {}
            ],
            [
                {
                    text: "Type of Panetrameter",
                    bold: true,
                    border: [true, false, false, false],
                    colSpan: 2
                },
                {},
                {
                    text: ": " + details["Type of Panetrameter"],
                    colSpan: 5,
                    border: [false, false, false, false]
                },
                {},
                {},
                {},
                {},
                {
                    text: "Density",
                    bold: true,
                    border: [false, false, false, false],
                },
                {
                    text: ": " + '2 to 3.5',
                    colSpan: 5,
                    border: [false, false, true, false]
                },
                {},
                {},
                {},
                {}
            ],
            [
                {
                    text: "Sensitivity",
                    bold: true,
                    border: [true, false, false, false],
                    colSpan: 2
                },
                {},
                {
                    text: ": " + details["Sensitivity"],
                    colSpan: 5,
                    border: [false, false, false, false]
                },
                {},
                {},
                {},
                {},
                {
                    text: "Method",
                    bold: true,
                    border: [false, false, false, false],
                },
                {
                    text: ": " + "DWSI",
                    colSpan: 5,
                    border: [false, false, true, false]
                },
                {},
                {},
                {},
                {}
            ],
            [
                {
                    text: "Pipe Size & Specification",
                    bold: true,
                    border: [true, false, false, true],
                    colSpan: 2
                },
                {},
                {
                    text: ": " + pipeSpec,
                    colSpan: 11,
                    border: [false, false, true, true]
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
                {}
            ]
        );

        callback(projectDetails, task);
    }
    else {
        console.log("No Task Found");
    }

}

function prepareTablesData(records, data, callback) {

    var tablesData = [];
    excelConstants.fetchActivityProgress(data, function (progress) {
        var todayProgress = 0;
        var previousProgress = 0;
        var todayRepairProgress = 0;
        var previousRepairProgress = 0;
        var todayRepairAcceptProgress = 0;
        var previousRepairAcceptProgress = 0;
        var totalProgress = 0;
        var totalRepairProgress = 0;
        var totalRepairAcceptProgress = 0;
        if (progress.length) {
            let today = progress[0].Today[0] || " ";
            let previous = progress[0].Previous[0] || " ";
            let todayRepairs = progress[0].TodayRepairs[0] || " ";
            let previousRepairs = progress[0].PreviousRepairs[0] || " ";
            let todayRepairAccepts = progress[0].TodayRepairAccepts[0] || " ";
            let previousRepairAccepts = progress[0].PreviousRepairAccepts[0] || " ";
            if (today.Total)
                todayProgress = parseFloat(today.Total);
            if (previous.Total)
                previousProgress = parseFloat(previous.Total);
            if (todayRepairs.Total)
                todayRepairProgress = parseFloat(todayRepairs.Total);
            if (previousRepairs.Total)
                previousRepairProgress = parseFloat(previousRepairs.Total);
            if (todayRepairAccepts.Total)
                todayRepairAcceptProgress = parseFloat(todayRepairAccepts.Total);
            if (previousRepairAccepts.Total)
                previousRepairAcceptProgress = parseFloat(previousRepairAccepts.Total);

        }
        totalProgress = todayProgress + previousProgress;
        totalRepairProgress = todayRepairProgress + previousRepairProgress;
        totalRepairAcceptProgress = todayRepairAcceptProgress + previousRepairAcceptProgress;

        tablesData.push(
            [
                {
                    text: "Sr. No.",
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: "Joint No.",
                    colSpan: 2,
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {},
                {
                    text: "Segment",
                    colSpan: 2,
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {},
                {
                    text: "Welder No.",
                    alignment: "center",
                    border: [true, true, true, true],
                    colSpan: 2
                },
                {},
                {
                    text: "Observations",
                    colSpan: 4,
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {},
                {},
                {},
                {
                    text: "Type of Repair",
                    alignment: "center",
                    border: [true, true, true, true],
                    colSpan: 2
                },
                {}
            ]
        );
        var Sno = 1;
        var totalLengthValue = 0;
        async.forEachSeries(records, function (record, nextRecord) {
            var record = JSON.parse(JSON.stringify(record));
            var Observations = [];
            if (record[commonFunc.radiographyWidgets.observationInABSegment])
                Observations.push(record[commonFunc.radiographyWidgets.observationInABSegment])
            if (record[commonFunc.radiographyWidgets.observationInBCSegment])
                Observations.push(record[commonFunc.radiographyWidgets.observationInBCSegment])
            if (record[commonFunc.radiographyWidgets.observationInCDSegment])
                Observations.push(record[commonFunc.radiographyWidgets.observationInCDSegment])
            if (record[commonFunc.radiographyWidgets.observationInDASegment])
                Observations.push(record[commonFunc.radiographyWidgets.observationInDASegment])
            tablesData.push(
                [
                    {
                        text: Sno,
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: record[commonFunc.radiographyWidgets.weldJointNumber],
                        alignment: "center",
                        colSpan: 2,
                        border: [true, true, true, true]
                    },
                    {},
                    {
                        text: record[commonFunc.radiographyWidgets.segment] ? record[commonFunc.radiographyWidgets.segment].toString() : "",
                        alignment: "center",
                        colSpan: 2,
                        border: [true, true, true, true]
                    },
                    {},
                    {
                        text: record[commonFunc.radiographyWidgets.welderNo].toString(),
                        alignment: "center",
                        colSpan: 2,
                        border: [true, true, true, true]
                    },
                    {},
                    {
                        text: Observations.toString(),
                        alignment: "center",
                        border: [true, true, true, true],
                        colSpan: 4
                    },
                    {},
                    {},
                    {},
                    {
                        text: record[commonFunc.radiographyWidgets.typeOfRepair],
                        alignment: "center",
                        colSpan: 2,
                        border: [true, true, true, true]
                    },
                    {}
                ]
            );
            Sno++;
            nextRecord();
        }, function (err1) {
            tablesData.push(
                [
                    {
                        text: "PROGRESS",
                        bold: true,
                        colSpan: 13,
                        border: [true, true, true, true]
                    }, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}
                ],
                [
                    {
                        text: " ",
                        colSpan: 3,
                        alignment: "center",
                        border: [true, true, true, true]
                    }, {}, {},
                    {
                        text: dateRange.today,
                        bold: true,
                        colSpan: 4,
                        alignment: "center",
                        border: [true, true, true, true]
                    }, {}, {}, {},
                    {
                        text: dateRange.previous,
                        bold: true,
                        colSpan: 3,
                        alignment: "center",
                        border: [true, true, true, true]
                    }, {}, {},
                    {
                        text: "CUMULATIVE",
                        bold: true,
                        alignment: "center",
                        colSpan: 3,
                        border: [true, true, true, true]
                    }, {}, {}
                ],
                [
                    {
                        text: "ACCEPTED JOINT (Nos)",
                        bold: true,
                        colSpan: 3,
                        border: [true, true, true, true]
                    }, {}, {},
                    {
                        text: todayProgress,
                        colSpan: 4,
                        alignment: "center",
                        border: [true, true, true, true]
                    }, {}, {}, {},
                    {
                        text: previousProgress,
                        colSpan: 3,
                        alignment: "center",
                        border: [true, true, true, true]
                    }, {}, {},
                    {
                        text: totalProgress,
                        alignment: "center",
                        colSpan: 3,
                        border: [true, true, true, true]
                    }, {}, {}
                ],
                [
                    {
                        text: "REPAIR JOINT (Nos)",
                        bold: true,
                        colSpan: 3,
                        border: [true, true, true, true]
                    }, {}, {},
                    {
                        text: todayRepairProgress,
                        colSpan: 4,
                        alignment: "center",
                        border: [true, true, true, true]
                    }, {}, {}, {},
                    {
                        text: previousRepairProgress,
                        colSpan: 3,
                        alignment: "center",
                        border: [true, true, true, true]
                    }, {}, {},
                    {
                        text: totalRepairProgress,
                        alignment: "center",
                        colSpan: 3,
                        border: [true, true, true, true]
                    }, {}, {}
                ],
                [
                    {
                        text: "REPAIR ACCEPTED JOINT (Nos)",
                        colSpan: 3,
                        bold: true,
                        border: [true, true, true, true]
                    }, {}, {},
                    {
                        text: todayRepairAcceptProgress,
                        colSpan: 4,
                        alignment: "center",
                        border: [true, true, true, true]
                    }, {}, {}, {},
                    {
                        text: previousRepairAcceptProgress,
                        colSpan: 3,
                        alignment: "center",
                        border: [true, true, true, true]
                    }, {}, {},
                    {
                        text: totalRepairAcceptProgress,
                        alignment: "center",
                        colSpan: 3,
                        border: [true, true, true, true]
                    }, {}, {}
                ]
            );
            callback(tablesData);
        })
    })

}

function prepareSignatures(projectDetails, details, records, callback) {
    var today = new Date();
    var date = today.getDate() + '-' + (today.getMonth() + 1) + '-' + today.getFullYear();
    let client = projectDetails.clientno || " ";
    let pmc = projectDetails.pmcno || " "
    let contractor = projectDetails.contractorno || " ";
    let ndtDate = records[0][commonFunc.radiographyWidgets.ndtAgencyDate];
    if (ndtDate) {
        ndtDate = new Date(ndtDate);
        ndtDate = ndtDate.getDate() + '-' + (ndtDate.getMonth() + 1) + '-' + ndtDate.getFullYear();
    }
    getSignatures(projectDetails, details, records, function (contractorSign, PMCSign) {
        var signatures = [
            [
                {
                    text: " ",
                    bold: true,
                    colSpan: 13,
                    border: [true, true, true, true]
                }, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}
            ],
            [
                {
                    text: "Contractor",
                    alignment: "center",
                    bold: true,
                    colSpan: 7,
                    border: [true, true, true, true]
                },
                {}, {}, {}, {}, {}, {},
                {
                    text: "Execution Partner",
                    alignment: "center",
                    bold: true,
                    colSpan: 6,
                    border: [true, true, true, true]
                }, {}, {}, {}, {}, {}
            ],
            [
                {
                    text: "Sign :",
                    bold: true,
                    border: [true, true, false, true]
                },
                contractorSign,
                {}, {}, {}, {}, {},
                PMCSign,
                {}, {}, {}, {}, {}
            ],
            [
                {
                    text: "Name :",
                    bold: true,
                    border: [true, true, false, true]
                },
                {
                    text: contractor[0].name || " ",
                    colSpan: 6,
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {}, {}, {}, {}, {},
                {
                    text: pmc[0].name || " ",
                    colSpan: 6,
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {}, {}, {}, {}, {}
            ],
            [

                {
                    text: "Date :",
                    bold: true,
                    border: [true, true, false, true]
                },
                {
                    text: dateRange.vendorDate,
                    alignment: "center",
                    bold: true,
                    colSpan: 6,
                    border: [true, true, true, true]
                }, {}, {}, {}, {}, {},
                {
                    text: dateRange.vendorDate,
                    alignment: "center",
                    bold: true,
                    colSpan: 6,
                    border: [true, true, true, true]
                }, {}, {}, {}, {}, {}
            ],
        ];
        callback(signatures);
    })
    // }
}

async function getSignatures(projectDetails, details, records, callback) {
    try {
        const vendorIds = [
            ObjectId.createFromHexString(projectDetails.contractorno[0]._id),
            ObjectId.createFromHexString(projectDetails.pmcno[0]._id)
        ];
        const vendors = await client.db("AGPTRIAL").collection('Vendors').find({ _id: { $in: vendorIds } }).toArray();
        let contractorSign, pmcSign;

        if (vendors.length) {
            let contractorIndex = vendors.findIndex(x => x._id == projectDetails.contractorno[0]._id);
            let pmcIndex = vendors.findIndex(x => x._id == projectDetails.pmcno[0]._id);

            getContractorSign(contractorIndex, vendors, function (contractorSignature) {
                contractorSign = contractorSignature;
                getPmcSign(pmcIndex, vendors, function (pmcSignature) {
                    pmcSign = pmcSignature;
                    callback(contractorSign, pmcSign);
                })
            })
        } else {
            contractorSign = {
                text: "N/A",
                margin: [0, 10, 0, 10],
                border: [true, true, true, true],
                alignment: "center",
                colSpan: 6
            }
            pmcSign = {
                text: "N/A",
                margin: [0, 10, 0, 10],
                border: [true, true, true, true],
                alignment: "center",
                colSpan: 6
            }
            callback(contractorSign, pmcSign);
        }
    } catch (err) {
        console.error("Error fetching vendors:", err);
        const contractorSign = {
            text: "N/A",
            margin: [0, 10, 0, 10],
            border: [true, true, true, true],
            alignment: "center",
            colSpan: 6
        }
        const pmcSign = {
            text: "N/A",
            margin: [0, 10, 0, 10],
            border: [true, true, true, true],
            alignment: "center",
            colSpan: 6
        }
        callback(contractorSign, pmcSign);
    }
}

async function getBase64FromUrl(url) {
    const response = await axios.get(url, { responseType: "arraybuffer" });
    const base64 = Buffer.from(response.data, "binary").toString("base64");
    return `data:image/jpeg;base64,${base64}`; // adjust MIME if needed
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
                colSpan: 6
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

function getPmcSign(pmcIndex, vendors, callback) {
    let PmcSign;
    if (pmcIndex != -1) {
        var imageField = vendors[pmcIndex].img;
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
                colSpan: 6
            };
            callback(photo);
        }
    } else {
        PmcSign = {
            text: "N/A",
            margin: [0, 10, 0, 10],
            border: [true, true, true, true],
            alignment: "center",
            colSpan: 6
        }
        callback(PmcSign);
    }
}

function getNdtAgencySign(recordId, fieldId, timestamp, callback) {
    let ndtSign;
    if (timestamp) {
        commonFunctions.getImageFromGridfsbyTimestamp(recordId, fieldId, timestamp, function (ndtSignature) {
            if (ndtSignature == "N/A") {
                ndtSign = {
                    text: "N/A",
                    margin: [0, 10, 0, 10],
                    alignment: "center",
                    colSpan: 4,
                    border: [true, true, true, true]
                };
                callback(ndtSign);
            } else {
                ndtSign = {
                    image: ndtSignature,
                    fit: [140, 140],
                    border: [true, true, true, true],
                    alignment: "center",
                    colSpan: 4
                };
                callback(ndtSign);
            }
        })
    } else {
        ndtSign = {
            text: "N/A",
            margin: [0, 10, 0, 10],
            alignment: "center",
            colSpan: 4,
            border: [true, true, true, true]
        };
        callback(ndtSign);
    }
}

module.exports = {
    generateRadiographyPdf: generateRadiographyPdf
}