/*  */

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
var pageSize = "A0";
var styles = {
    LoweringReport: {
        fontSize: 16
    },
    indexPage: {
        fontSize: 30
    }
}
var dateRange;


function generateCoatingPdf(body, callback) {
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
                    prepareCoatingPdf(records, body, displayField, function (response) {
                        callback(response);
                    })
                }
            })
        }
    })
}



function prepareCoatingPdf(records, body, displayField, callback) {
    var pdfcontent = [];
    var recordBody = [];
    dateRange = excelConstants.dateRangeCalculation(body);

    prepareHeading(function (heading) {
        recordBody.push(heading);
        body['projectId'] = body.taskid;
        body['reportName'] = commonFunc.reportNames.coating;
        excelConstants.fetchReportNumber(body, function (reportNo) {
            if (dateRange.reportNo)
                reportNo = "";
            var batchNoIndex = records.findIndex(x => x[commonFunc.coatingWidgetIds.batchNo_sleeveLot]);
            var batchNo = "";
            if (batchNoIndex > -1)
                batchNo = records[batchNoIndex][commonFunc.coatingWidgetIds.batchNo_sleeveLot];
            prepareProjectDetails(body, reportNo, batchNo, function (projectDetails, projectData) {
                recordBody = recordBody.concat(projectDetails);
                prepareTablesData(records, projectData, body, function (tablesData) {
                    recordBody = recordBody.concat(tablesData);
                    prepareSignatures(projectData, function (signatures) {
                        recordBody = recordBody.concat(signatures);
                        var recordTable = {
                            style: "backFillingReport",
                            table: {
                                widths: [150, 140, 140, 140, 140, 140, 140, 140, 140, 140, 140, 140, 140, 140, 140, 140, 140, 140, 140, 140, 140, 150],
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
                            // body['reportName'] = 'Coating';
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
            colSpan: 3,
            border: [true, true, true, true]
        },
        {},
        {},
        {
            text: "INSPECTION REPORT : FIELD JOINT COATING",
            fontSize: 30,
            bold: true,
            colSpan: 16,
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
        {},
        {},
        {},
        {},
        {},
        {},
        {},
        {},
        {
            text: " ",
            alignment: 'center',
            margin: [0, 10, 0, 10],
            border: [true, true, true, true],
            colSpan: 3
        },
        {},
        {}
    ];


    callback(heading);
}

async function prepareProjectDetails(body, reportNo, batchNo, callback) {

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
                    colSpan: 20,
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
                    border: [false, false, false, false],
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
                {},
                {
                    text: "Doc No.",
                    bold: true,
                    border: [false, false, false, false],
                },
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
                    text: "Execution Partner",
                    bold: true,
                    border: [true, false, false, false],
                    colSpan: 2
                },
                {},
                {
                    text: ": " + pmc[0].name || " ",
                    border: [false, false, false, false],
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
                {},
                {
                    text: "REVISION",
                    bold: true,
                    border: [false, false, false, false],
                },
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
                    text: "Contractor",
                    bold: true,
                    border: [true, false, false, false],
                    colSpan: 2
                },
                {},
                {
                    text: ": " + contractor[0].name || "",
                    border: [false, false, false, false],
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
                {},
                {},
                {}

            ],
            [
                {
                    text: "Location",
                    bold: true,
                    border: [true, false, false, false],
                    colSpan: 2
                },
                {},
                {
                    text: ": ",
                    border: [false, false, false, false],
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
                {},
                {},
                {}

            ],
            [
                {
                    text: "DIA OF PIPE",
                    bold: true,
                    border: [true, false, false, false],
                    colSpan: 2
                },
                {},
                {
                    text: ": " + task.pipediameter,
                    border: [false, false, false, false],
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
                {},
                {

                    text: " ",
                    bold: true,
                    border: [false, false, false, false],
                },
                {
                    text: " ",
                    border: [false, false, true, false],
                    colSpan: 4
                },
                {},
                {},
                {}

            ],
            [
                {
                    text: "",
                    bold: true,
                    border: [true, false, false, false],
                    colSpan: 3
                },
                {},
                {},
                {
                    text: "Sleeve Type:",
                    bold: true,
                    border: [false, false, false, false],
                    colSpan: 2
                },
                {},
                {
                    text: "HTLP-80",
                    bold: true,
                    border: [false, false, false, false],
                    colSpan: 12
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
                {

                    text: "Batch No",
                    bold: true,
                    border: [false, false, false, false],
                },
                {
                    text: ": " + batchNo,
                    border: [false, false, true, false],
                    colSpan: 4
                },
                {},
                {},
                {}

            ],

            [
                {
                    text: "",
                    bold: true,
                    border: [true, false, false, false],
                    colSpan: 3
                },
                {},
                {},
                {
                    text: "Primer Type:",
                    bold: true,
                    border: [false, false, false, false],
                    colSpan: 2
                },
                {},
                {
                    text: "Epoxy part A,B",
                    bold: true,
                    border: [false, false, false, false],
                    colSpan: 12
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
                {

                    text: "Batch No",
                    bold: true,
                    border: [false, false, false, false],
                },
                {
                    text: ": ",
                    border: [false, false, true, false],
                    colSpan: 4
                },
                {},
                {},
                {}

            ]
        )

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
                    bold: true,
                    rowSpan: 3,
                    border: [true, true, true, true]
                },
                {
                    text: "JOINT NO.",
                    rowSpan: 3,
                    bold: true,
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: "PRE HEATING",
                    rowSpan: 3,
                    bold: true,
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: "VISUAL INSPECTION",
                    rowSpan: 3,
                    bold: true,
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: "PEEL TEST",
                    rowSpan: 3,
                    bold: true,
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: "Holiday TEST",
                    rowSpan: 3,
                    bold: true,
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: "On Body",
                    alignment: "center",
                    bold: true,
                    border: [true, true, true, true],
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
                    text: "Avg",
                    alignment: "center",
                    border: [true, true, true, true],
                    rowSpan: 3,
                    bold: true
                },
                {
                    text: "On weld Seam",
                    alignment: "center",
                    border: [true, true, true, true],
                    colSpan: 4,
                    bold: true,
                    rowSpan: 2
                },
                {},
                {},
                {},
                {
                    text: "Avg",
                    alignment: "center",
                    border: [true, true, true, true],
                    rowSpan: 3,
                    bold: true,
                },
                {
                    text: "Holiday TEST",
                    rowSpan: 3,
                    alignment: "center",
                    bold: true,
                    border: [true, true, true, true]
                },
                {
                    text: "REMARKS",
                    rowSpan: 3,
                    bold: true,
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
                {
                    text: "D/S",
                    alignment: "center",
                    border: [true, true, true, true],
                    bold: true,
                    colSpan: 4

                },
                {},
                {},
                {},
                {
                    text: "U/S",
                    alignment: "center",
                    border: [true, true, true, true],
                    bold: true,
                    colSpan: 4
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
                {}

            ],
            [
                {},
                {},
                {},
                {},
                {},
                {},
                {
                    text: "3",
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: "6",
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: "9",
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: "12",
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: "3",
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: "6",
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: "9",
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: "12",
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {},
                {
                    text: "3",
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: "6",
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: "9",
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: "12",
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {},
                {},
                {}

            ]
        );

        var rowCount = 1;
        var totalPressOFilm = 0;
        async.forEachSeries(records, function (record, nextRecord) {
            var record = JSON.parse(JSON.stringify(record));
            let ds1 = (isNaN(parseFloat(record["Id_2814333402"]))) ? 0 : parseFloat(record["Id_2814333402"]);
            let ds2 = (isNaN(parseFloat(record["Id_6563707532"]))) ? 0 : parseFloat(record["Id_6563707532"]);
            let ds3 = (isNaN(parseFloat(record["Id_2887199683"]))) ? 0 : parseFloat(record["Id_2887199683"]);
            let ds4 = (isNaN(parseFloat(record["Id_7308746299"]))) ? 0 : parseFloat(record["Id_7308746299"]);
            let us1 = (isNaN(parseFloat(record["Id_1682855236"]))) ? 0 : parseFloat(record["Id_1682855236"]);
            let us2 = (isNaN(parseFloat(record["Id_7849446109"]))) ? 0 : parseFloat(record["Id_7849446109"]);
            let us3 = (isNaN(parseFloat(record["Id_3573985739"]))) ? 0 : parseFloat(record["Id_3573985739"]);
            let us4 = (isNaN(parseFloat(record["Id_5476106569"]))) ? 0 : parseFloat(record["Id_5476106569"]);
            let ws1 = (isNaN(parseFloat(record["Id_9108306705"]))) ? 0 : parseFloat(record["Id_9108306705"]);
            let ws2 = (isNaN(parseFloat(record["Id_2235441804"]))) ? 0 : parseFloat(record["Id_2235441804"]);
            let ws3 = (isNaN(parseFloat(record["Id_1351750691"]))) ? 0 : parseFloat(record["Id_1351750691"]);
            let ws4 = (isNaN(parseFloat(record["Id_6109671173"]))) ? 0 : parseFloat(record["Id_6109671173"]);

            let Avg1 = (ds1 + ds2 + ds3 + ds4 + us1 + us2 + us3 + us4) / 8;
            Avg1 = Avg1 ? Avg1.toFixed(2) : "";
            let Avg2 = (ws1 + ws2 + ws3 + ws4) / 4;
            Avg2 = Avg2 ? Avg2.toFixed(2) : "";

            if (record["Id_6830296061"] && !isNaN(parseFloat(record["Id_6830296061"]))) {
                totalPressOFilm = totalPressOFilm + parseFloat(record["Id_6830296061"]);
            } else {
                totalPressOFilm = totalPressOFilm + 0;
            }
            tablesData.push(
                [
                    {
                        text: rowCount,
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: record["Id_5892295256"],
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: record["Id_9883978062"],
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: record["Id_6880531967"],
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: record["Id_8783376716"],
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: record["Id_4604087300"],
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: record["Id_2814333402"],//3
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: record["Id_6563707532"],//6
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: record["Id_2887199683"],//9
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: record["Id_7308746299"],//12
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: record["Id_1682855236"],
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: record["Id_7849446109"],
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: record["Id_3573985739"],
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: record["Id_5476106569"],
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: Avg1,
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: record["Id_9108306705"],
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: record["Id_2235441804"],
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: record["Id_1351750691"],
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: record["Id_6109671173"],
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: Avg2,
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: record["Id_4604087300"],
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: " ",
                        alignment: "center",
                        border: [true, true, true, true]
                    }
                ]
            );
            rowCount++;
            nextRecord();
        }, function (err1) {
            tablesData.push(
                [
                    {
                        text: "PROGRESS",
                        alignment: "center",
                        bold: true,
                        colSpan: 2,
                        rowSpan: 2,
                        border: [true, true, true, true]
                    },
                    {},
                    {
                        text: dateRange.today,
                        bold: true,
                        alignment: "center",
                        border: [true, true, true, true],
                        colSpan: 3
                    },
                    {},
                    {},
                    {
                        text: dateRange.previous,
                        bold: true,
                        alignment: "center",
                        border: [true, true, true, true],
                        colSpan: 6
                    },
                    {},
                    {},
                    {},
                    {},
                    {},
                    {
                        text: "CUMULATIVE",
                        bold: true,
                        alignment: "center",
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
                        text: "PRESS-O-FILM",
                        bold: true,
                        alignment: "center",
                        border: [true, true, true, true],
                        colSpan: 3
                    },
                    {},
                    {},
                    {
                        text: "",
                        alignment: "center",
                        border: [true, true, true, true]
                    }
                ],
                [
                    {},
                    {},
                    {
                        text: todayProgress,
                        alignment: "center",
                        border: [true, true, true, true],
                        colSpan: 3
                    },
                    {},
                    {},
                    {
                        text: previousProgress,
                        alignment: "center",
                        border: [true, true, true, true],
                        colSpan: 6
                    },
                    {},
                    {},
                    {},
                    {},
                    {},
                    {
                        text: totalProgress,
                        alignment: "center",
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
                        text: parseFloat(totalPressOFilm).toFixed(2),
                        alignment: "center",
                        border: [true, true, true, true],
                        colSpan: 3
                    },
                    {},
                    {},
                    {
                        text: "",
                        alignment: "center",
                        border: [true, true, true, true]
                    }
                ],
                [
                    {
                        text: "NOTE: PEEL TEST TO BE DONE AT RANDOM",
                        bold: true,
                        border: [true, true, true, true],
                        colSpan: 22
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
                        text: "REMARKS:",
                        bold: true,
                        border: [true, true, true, true],
                        colSpan: 22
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
                        text: "CHECKED & REVIEVED BY",
                        bold: true,
                        alignment: 'center',
                        border: [true, true, true, true],
                        colSpan: 22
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
                border: [true, true, true, true],
                colSpan: 3
            },
            {},
            {},
            {
                text: "Contractor",
                colSpan: 9,
                alignment: "center",
                border: [true, true, true, true]
            },
            {}, {}, {}, {}, {}, {}, {}, {},
            {
                text: "Client",
                colSpan: 10,
                alignment: "center",
                border: [true, true, true, true]
            },
            {}, {}, {}, {}, {}, {}, {}, {}, {}


            ],
            [{
                text: "Sign",
                alignment: "center",
                colSpan: 3,
                border: [true, true, true, true]
            },
            {},
            {},
                contractorSign,
            {}, {}, {}, {}, {}, {}, {}, {},
                clientSign,
            {}, {}, {}, {}, {}, {}, {}, {}, {}


            ],
            [{
                text: "Name",
                alignment: "center",
                colSpan: 3,
                border: [true, true, true, true]
            },
            {}, {},
            {
                text: contractor[0].name || " ",
                colSpan: 9,
                alignment: "center",
                border: [true, true, true, true]
            },
            {}, {}, {}, {}, {}, {}, {}, {},
            {
                text: client[0].name || " ",
                colSpan: 10,
                alignment: "center",
                border: [true, true, true, true]
            },
            {}, {}, {}, {}, {}, {}, {}, {}, {}


            ],
            [{
                text: "Date",
                alignment: "center",
                border: [true, true, true, true],
                colSpan: 3,
            }, {}, {},
            {
                text: dateRange.vendorDate,
                colSpan: 9,
                alignment: "center",
                border: [true, true, true, true]
            },
            {}, {}, {}, {}, {}, {}, {}, {},
            {
                text: dateRange.vendorDate,
                colSpan: 10,
                alignment: "center",
                border: [true, true, true, true]
            },
            {}, {}, {}, {}, {}, {}, {}, {}, {}
            ]
        ];
        callback(signatures);
    })
    // }
}

async function getBase64FromUrl(url) {
    if(isNaN(url)) {
        const response = await axios.get(url, { responseType: "arraybuffer" });
        const base64 = Buffer.from(response.data, "binary").toString("base64");
        return `data:image/jpeg;base64,${base64}`;
    }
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
                  colSpan: 9
              }
              clientSign = {
                  text: "N/A",
                  margin: [0, 10, 0, 10],
                  border: [true, true, true, true],
                  alignment: "center",
                  colSpan: 10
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
              colSpan: 10
          }
          const clientSign = {
              text: "N/A",
              margin: [0, 10, 0, 10],
              border: [true, true, true, true],
              alignment: "center",
              colSpan: 10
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
                          colSpan: 9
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
                          colSpan: 10
                      };
                      callback(photo);
                  });
          } else {
              photo = {
                  text: "",
                  alignment: "center",
                  border: [true, true, true, true],
                  alignment: "center",
                  colSpan: 10
              };
              callback(photo);
          }
      } else {
          contractorSign = {
              text: "N/A",
              margin: [0, 10, 0, 10],
              border: [true, true, true, true],
              alignment: "center",
              colSpan: 10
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
                          colSpan: 10
                      };
                      callback(photo);
                  })
                  .catch((err) => {
                      photo = {
                          text: "N/A",
                          margin: [0, 10, 0, 10],
                          border: [true, true, true, true],
                          alignment: "center",
                          colSpan: 10
                      };
                      callback(photo);
                  });
          } else {
              photo = {
                  text: "",
                  alignment: "center",
                  border: [true, true, true, true],
                  alignment: "center",
                  colSpan: 10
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
              colSpan: 10
          }
          callback(clientSign);
      }
  }

module.exports = {
    generateCoatingPdf: generateCoatingPdf
}
