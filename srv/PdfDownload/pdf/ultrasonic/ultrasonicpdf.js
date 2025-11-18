var commonFunctions = require('../commonPdfFunctions');
var commonFunc = require('../../Common/commonFunction');
var excelReports = require('../../excelReports/excelReports');
var excelConstants = require('../../Mainfiles/excelConstants');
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
var pageMargins = [15, 30, 25, 30];
var pageOrientation = "landscape";
var pageSize = "A1";
var styles = {
    ultrasonicReport: {
        fontSize: 18
    },
    indexPage: {
        fontSize: 30
    }
}
var dateRange;

function generateUltrasonicPdf(body,callback) {
    body.projectId = body.taskid;
    excelReports.getProjectDetails(body, function (projectDetails) {
        if (projectDetails.status == 500) {
            callback(projectDetails);
        } else {
            excelConstants.fetchReportsData(body, "Ultrasonic", function (records) {
                if (records.status == 500) {
                    callback(records);
                }
                else if(records.status == 204) {
                    callback(records);
                } 
                else {
                    prepareUltrasonicPdf(records, body, projectDetails, function (response) {
                        callback(response);
                    })
                }
            })
        }
    })
}

function prepareUltrasonicPdf(records, body, projectDetails, callback) {
    var pdfcontent = [];
    var recordBody = [];
    dateRange = excelConstants.dateRangeCalculation(body);
    prepareHeading(function (heading) {
        recordBody.push(heading);
        body['projectId'] = body.taskid;
        body['reportName'] = commonFunc.reportNames.ultrasonic;
        excelConstants.fetchReportNumber(body, function(reportNo) {
            if(dateRange.reportNo)
                reportNo = "";
            else
                reportNo = ": " + reportNo;
            prepareProjectDetails(projectDetails, reportNo, function (projectData) {
                recordBody = recordBody.concat(projectData);
                prepareTablesData(records, function (tablesData) {
                    recordBody = recordBody.concat(tablesData);
                    prepareSignatures(projectDetails, function (signatures) {
                        recordBody = recordBody.concat(signatures);
                        var recordTable = {
                            style: "ultrasonicReport",
                            table: {
                                widths: [200,200,200,200,200,200,200,200,200,200,200],
                                body: recordBody,
                                dontBreakRows:true
                            },
                            margin:[20,10,0,0],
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
    })
}

function prepareHeading(callback) {
    var orgDetails = commonFunctions.getOrgDetails();
    var heading = [
        {
            image:orgDetails.staticPages[0].ThinkGasLogoWithName,
            alignment:'center',
            margin:[0,10,0,10],
            fit: [120, 120],
            border:[true,true,true,true],
            colSpan:2,
        },
        {},
        {
            text:commonFunc.ultrasonicWidgetLabels.heading,
            fontSize:30,
            bold:true,
            colSpan:7,
            alignment:'center',
            margin:[0,40,0,0],
            border:[true,true,true,true],
        },
        {},
        {},
        {},
        {},         
        {},
        {},
        {
            text:"",
            colSpan:2,
            border:[true,true,true,true]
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
                text:commonFunc.ultrasonicWidgetLabels.projectName,
                bold:true,
                colSpan:2,
                border:[true,true,false,false]
            },
            {},
            {
                text:": " + projectDetails.name,
                colSpan:5,
                border:[false,true,false,false]
            },
            {},
            {},
            {},
            {},
            {
                text:commonFunc.ultrasonicWidgetLabels.ndtAgency,
                bold:true,
                colSpan:2,
                border:[false,true,false,false]
            },
            {},
            {
                text:": " + projectDetails.ndtagency?projectDetails.ndtagency:"",
                colSpan:2,
                border:[false,true,true,false]
            },
            {}
        ],
        [
            {
                text:commonFunc.ultrasonicWidgetLabels.client,
                bold:true,
                colSpan:2,
                border:[true,false,false,false]
            },
            {},
            {
                text:": " + projectDetails.clientno[0].name,
                colSpan:5,
                border:[false,false,false,false]
            },
            {},
            {},
            {},
            {},
            {
                text:dateRange.reportNo?'':commonFunc.ultrasonicWidgetLabels.reportNo,
                bold:true,
                colSpan:2,
                border:[false,false,false,false]
            },
            {},
            {
                text:reportNo,
                colSpan:2,
                border:[false,false,true,false]
            },
            {}
        ],
        [
            {
                text:commonFunc.ultrasonicWidgetLabels.pmc,
                bold:true,
                colSpan:2,
                border:[true,false,false,false]
            },
            {},
            {
                text:": " + projectDetails.pmcno[0].name,
                colSpan:5,
                border:[false,false,false,false]
            },
            {},
            {},
            {},
            {},
            {
                text:commonFunc.ultrasonicWidgetLabels.date,
                bold:true,
                colSpan:2,
                border:[false,false,false,false]
            },
            {},
            {
                text:": " + date,
                colSpan:2,
                border:[false,false,true,false]
            },
            {}
        ],
        [
            {
                text:commonFunc.ultrasonicWidgetLabels.contractor,
                bold:true,
                colSpan:2,
                border:[true,false,false,false]
            },
            {},
            {
                text:": " + projectDetails.contractorno[0].name,
                colSpan:5,
                border:[false,false,false,false]
            },
            {},
            {},
            {},
            {},
            {
                text:commonFunc.ultrasonicWidgetLabels.wallThickness,
                bold:true,
                colSpan:2,
                border:[false,false,false,false]
            },
            {},
            {
                text:": ",
                colSpan:2,
                border:[false,false,true,false]
            },
            {}
        ],
        [
            {
                text:commonFunc.ultrasonicWidgetLabels.pipeDiameter,
                bold:true,
                colSpan:2,
                border:[true,false,false,false]
            },
            {},
            {
                text:": " + projectDetails.pipediameter,
                colSpan:9,
                border:[false,false,true,false]
            },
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
                text:commonFunc.ultrasonicWidgetLabels.searchUnitCable,
                bold:true,
                colSpan:2,
                border:[true,false,false,false]
            },
            {},
            {
                text:":",
                colSpan:2,
                border:[false,false,false,false]
            },
            {},
            {
                text:commonFunc.ultrasonicWidgetLabels.length,
                bold:true,
                border:[false,false,false,false]
            },
            {
                text:": ",
                colSpan:2,
                border:[false,false,false,false]
            },
            {},
            {
                text:commonFunc.ultrasonicWidgetLabels.calibrationValidity,
                bold:true,
                colSpan:2,
                border:[false,false,false,false]
            },
            {},
            {
                text:":",
                colSpan:2,
                border:[false,false,true,false]
            },
            {}
        ],
        [
            {
                text:commonFunc.ultrasonicWidgetLabels.calibrationBlockIdentification,
                bold:true,
                colSpan:2,
                border:[true,false,false,false]
            },
            {},
            {
                text:":",
                colSpan:5,
                border:[false,false,false,false]
            },
            {},
            {},
            {},
            {},
            {
                text:commonFunc.ultrasonicWidgetLabels.blockCalibrationDate,
                bold:true,
                colSpan:2,
                border:[false,false,false,false]
            },
            {},
            {
                text:":",
                colSpan:2,
                border:[false,false,true,false]
            },
            {}
        ],
        [
            {
                text:commonFunc.ultrasonicWidgetLabels.couplant,
                bold:true,
                colSpan:2,
                border:[true,false,false,false]
            },
            {},
            {
                text:":",
                colSpan:2,
                border:[false,false,false,false]
            },
            {},
            {
                text:commonFunc.ultrasonicWidgetLabels.applicationCode,
                bold:true,
                border:[false,false,false,false]
            },
            {
                text:": ",
                colSpan:2,
                border:[false,false,false,false]
            },
            {},
            {
                text:commonFunc.ultrasonicWidgetLabels.specification,
                bold:true,
                colSpan:2,
                border:[false,false,false,false]
            },
            {},
            {
                text:":",
                colSpan:2,
                border:[false,false,true,false]
            },
            {}
        ],
        // [
        //     {
        //         text:commonFunc.ultrasonicWidgetLabels.docNo,
        //         bold:true,
        //         border:[true,false,false,false]
        //     },
        //     {
        //         text:":",
        //         colSpan:10,
        //         border:[false,false,true,false]
        //     },
        //     {},
        //     {},
        //     {},
        //     {},
        //     {},
        //     {},
        //     {},
        //     {},
        //     {}
        // ]
    ];
    callback(projectDetails);
}

function prepareTablesData(records, callback) {
    var tablesData = [];
    // tablesData.push(
    //     [
    //         {
    //             text:commonFunc.ultrasonicWidgetLabels.transducer,
    //             alignment:"center",
    //             colSpan:2,
    //             border:[true,true,true,true]
    //         },
    //         {},
    //         {
    //             text:commonFunc.ultrasonicWidgetLabels.degree0,
    //             alignment:"center",
    //             border:[true,true,true,true]
    //         },
    //         {
    //             text:commonFunc.ultrasonicWidgetLabels.degree45,
    //             alignment:"center",
    //             colSpan:2,
    //             border:[true,true,true,true]
    //         },
    //         {},
    //         {
    //             text:commonFunc.ultrasonicWidgetLabels.degree60,
    //             alignment:"center",
    //             colSpan:2,
    //             border:[true,true,true,true]
    //         },
    //         {},
    //         {
    //             text:commonFunc.ultrasonicWidgetLabels.degree70,
    //             alignment:"center",
    //             border:[true,true,true,true]
    //         },
    //         {
    //             text:commonFunc.ultrasonicWidgetLabels.degree80,
    //             alignment:"center",
    //             border:[true,true,true,true]
    //         }
    //     ],
    //     [
    //         {
    //             text:commonFunc.ultrasonicWidgetLabels.srNo,
    //             colSpan:2,
    //             border:[true,true,true,true]
    //         },
    //         {},
    //         {
    //             text:"",
    //             border:[true,true,true,true]
    //         },
    //         {
    //             text:"",
    //             colSpan:2,
    //             border:[true,true,true,true]
    //         },
    //         {},
    //         {
    //             text:"",
    //             colSpan:2,
    //             border:[true,true,true,true]
    //         },
    //         {},
    //         {
    //             text:"",
    //             border:[true,true,true,true]
    //         },
    //         {
    //             text:"",
    //             border:[true,true,true,true]
    //         }
    //     ],
    //     [
    //         {
    //             text:commonFunc.ultrasonicWidgetLabels.freqency,
    //             colSpan:2,
    //             border:[true,true,true,true]
    //         },
    //         {},
    //         {
    //             text:"",
    //             border:[true,true,true,true]
    //         },
    //         {
    //             text:"",
    //             colSpan:2,
    //             border:[true,true,true,true]
    //         },
    //         {},
    //         {
    //             text:"",
    //             colSpan:2,
    //             border:[true,true,true,true]
    //         },
    //         {},
    //         {
    //             text:"",
    //             border:[true,true,true,true]
    //         },
    //         {
    //             text:"",
    //             border:[true,true,true,true]
    //         }
    //     ],
    //     [
    //         {
    //             text:commonFunc.ultrasonicWidgetLabels.crystalSize,
    //             colSpan:2,
    //             border:[true,true,true,true]
    //         },
    //         {},
    //         {
    //             text:"",
    //             border:[true,true,true,true]
    //         },
    //         {
    //             text:"",
    //             colSpan:2,
    //             border:[true,true,true,true]
    //         },
    //         {},
    //         {
    //             text:"",
    //             colSpan:2,
    //             border:[true,true,true,true]
    //         },
    //         {},
    //         {
    //             text:"",
    //             border:[true,true,true,true]
    //         },
    //         {
    //             text:"",
    //             border:[true,true,true,true]
    //         }
    //     ],
    //     [
    //         {
    //             text:commonFunc.ultrasonicWidgetLabels.twinOrSingle,
    //             colSpan:2,
    //             border:[true,true,true,true]
    //         },
    //         {},
    //         {
    //             text:"",
    //             border:[true,true,true,true]
    //         },
    //         {
    //             text:"",
    //             colSpan:2,
    //             border:[true,true,true,true]
    //         },
    //         {},
    //         {
    //             text:"",
    //             colSpan:2,
    //             border:[true,true,true,true]
    //         },
    //         {},
    //         {
    //             text:"",
    //             border:[true,true,true,true]
    //         },
    //         {
    //             text:"",
    //             border:[true,true,true,true]
    //         }
    //     ],
    //     [
    //         {
    //             text:commonFunc.ultrasonicWidgetLabels.calibrationSensitivity,
    //             colSpan:2,
    //             border:[true,true,true,true]
    //         },
    //         {},
    //         {
    //             text:"",
    //             border:[true,true,true,true]
    //         },
    //         {
    //             text:"",
    //             colSpan:2,
    //             border:[true,true,true,true]
    //         },
    //         {},
    //         {
    //             text:"",
    //             border:[true,true,true,true]
    //         },
    //         {
    //             text:"",
    //             border:[true,true,true,true]
    //         },
    //         {
    //             text:commonFunc.ultrasonicWidgetLabels.acceptanceStandard,
    //             colSpan:2,
    //             border:[true,true,true,true]
    //         },
    //         {}
    //     ],
    //     [
    //         {
    //             text:commonFunc.ultrasonicWidgetLabels.compressionWave,
    //             colSpan:2,
    //             border:[true,true,true,true]
    //         },
    //         {},
    //         {
    //             text:"",
    //             border:[true,true,true,true]
    //         },
    //         {
    //             text:"",
    //             colSpan:2,
    //             border:[true,true,true,true]
    //         },
    //         {},
    //         {
    //             text:"",
    //             border:[true,true,true,true]
    //         },
    //         {
    //             text:"",
    //             border:[true,true,true,true]
    //         },
    //         {
    //             text:commonFunc.ultrasonicWidgetLabels.calibrationStandard,
    //             colSpan:2,
    //             border:[true,true,true,true]
    //         },
    //         {}
    //     ],
    //     [
    //         {
    //             text:commonFunc.ultrasonicWidgetLabels.backWallCalibration,
    //             colSpan:9,
    //             border:[true,true,true,true]
    //         },
    //         {},
    //         {},
    //         {},
    //         {},
    //         {},
    //         {},
    //         {},
    //         {}
    //     ],
    //     [
    //         {
    //             text:commonFunc.ultrasonicWidgetLabels.shearWave,
    //             colSpan:2,
    //             border:[true,true,true,true]
    //         },
    //         {},
    //         {
    //             text:"",
    //             border:[true,true,true,true]
    //         },
    //         {
    //             text:"",
    //             border:[true,true,true,true]
    //         },
    //         {
    //             text:"",
    //             border:[true,true,true,true]
    //         },
    //         {
    //             text:"",
    //             border:[true,true,true,true]
    //         },
    //         {
    //             text:"",
    //             border:[true,true,true,true]
    //         },
    //         {
    //             text:"",
    //             border:[true,true,true,true]
    //         },
    //         {
    //             text:"",
    //             border:[true,true,true,true]
    //         }
    //     ],
    //     [
    //         {
    //             text:commonFunc.ultrasonicWidgetLabels.fullScreenCalibration,
    //             colSpan:9,
    //             border:[true,true,true,true]
    //         },
    //         {},
    //         {},
    //         {},
    //         {},
    //         {},
    //         {},
    //         {},
    //         {}
    //     ],
    //     [
    //         {
    //             text:commonFunc.ultrasonicWidgetLabels.scanningTransfer,
    //             colSpan:6,
    //             border:[true,true,true,true]
    //         },
    //         {},
    //         {},
    //         {},
    //         {},
    //         {},
    //         {
    //             text:"",
    //             border:[true,true,true,true]
    //         },
    //         {
    //             text:"",
    //             border:[true,true,true,true]
    //         },
    //         {
    //             text:"",
    //             border:[true,true,true,true]
    //         }
    //     ],
    //     [
    //         {
    //             text:commonFunc.ultrasonicWidgetLabels.transducer,
    //             alignment:"center",
    //             colSpan:2,
    //             border:[true,true,true,true]
    //         },
    //         {},
    //         {
    //             text:commonFunc.ultrasonicWidgetLabels.refDB,
    //             alignment:"center",
    //             colSpan:2,
    //             border:[true,true,true,true]
    //         },
    //         {},
    //         {
    //             text:commonFunc.ultrasonicWidgetLabels.scanDB,
    //             alignment:"center",
    //             colSpan:2,
    //             border:[true,true,true,true]
    //         },
    //         {},
    //         {
    //             text:commonFunc.ultrasonicWidgetLabels.actualDB,
    //             alignment:"center",
    //             colSpan:2,
    //             border:[true,true,true,true]
    //         },
    //         {},
    //         {
    //             text:commonFunc.ultrasonicWidgetLabels.remarks,
    //             alignment:"center",
    //             border:[true,true,true,true]
    //         }
    //     ],
    //     [
    //         {
    //             text:"1",
    //             alignment:"center",
    //             colSpan:2,
    //             border:[true,true,true,true]
    //         },
    //         {},
    //         {
    //             text:"",
    //             alignment:"center",
    //             colSpan:2,
    //             border:[true,true,true,true]
    //         },
    //         {},
    //         {
    //             text:"",
    //             alignment:"center",
    //             colSpan:2,
    //             border:[true,true,true,true]
    //         },
    //         {},
    //         {
    //             text:"",
    //             alignment:"center",
    //             colSpan:2,
    //             border:[true,true,true,true]
    //         },
    //         {},
    //         {
    //             text:"",
    //             alignment:"center",
    //             border:[true,true,true,true]
    //         }
    //     ],
    //     [
    //         {
    //             text:"2",
    //             alignment:"center",
    //             colSpan:2,
    //             border:[true,true,true,true]
    //         },
    //         {},
    //         {
    //             text:"",
    //             alignment:"center",
    //             colSpan:2,
    //             border:[true,true,true,true]
    //         },
    //         {},
    //         {
    //             text:"",
    //             alignment:"center",
    //             colSpan:2,
    //             border:[true,true,true,true]
    //         },
    //         {},
    //         {
    //             text:"",
    //             alignment:"center",
    //             colSpan:2,
    //             border:[true,true,true,true]
    //         },
    //         {},
    //         {
    //             text:"",
    //             alignment:"center",
    //             border:[true,true,true,true]
    //         }
    //     ],
    //     [
    //         {
    //             text:commonFunc.ultrasonicWidgetLabels.dampingReject,
    //             colSpan:3,
    //             border:[true,true,false,true]
    //         },
    //         {},
    //         {},
    //         {
    //             text:"YES/NO",
    //             colSpan:6,
    //             border:[false,true,true,true]
    //         },
    //         {},
    //         {},
    //         {},
    //         {},
    //         {}
    //     ]
    // );
    tablesData.push(
        [
            {
                text:commonFunc.ultrasonicWidgetLabels.srNo,
                alignment:"center",
                border:[true,true,true,true]
            },
            {
                text:commonFunc.ultrasonicWidgetLabels.identification,
                alignment:"center",
                border:[true,true,true,true]
            },
            {
                text:commonFunc.ultrasonicWidgetLabels.jointNo,
                alignment:"center",
                border:[true,true,true,true]
            },
            {
                text:commonFunc.ultrasonicWidgetLabels.welderNo,
                alignment:"center",
                border:[true,true,true,true]
            },
            {
                text:commonFunc.ultrasonicWidgetLabels.extentOfExamination,
                alignment:"center",
                border:[true,true,true,true]
            },
            {
                text:commonFunc.ultrasonicWidgetLabels.surfaceExamination,
                alignment:"center",
                border:[true,true,true,true]
            },
            {
                text:commonFunc.ultrasonicWidgetLabels.segmentLength,
                alignment:"center",
                border:[true,true,true,true]
            },
            {
                text:commonFunc.ultrasonicWidgetLabels.technique,
                alignment:"center",
                border:[true,true,true,true]
            },
            {
                text:commonFunc.ultrasonicWidgetLabels.examinationDate,
                alignment:"center",
                border:[true,true,true,true]
            },
            {
                text:commonFunc.ultrasonicWidgetLabels.observations,
                alignment:"center",
                border:[true,true,true,true]
            },
            {
                text:commonFunc.ultrasonicWidgetLabels.results,
                alignment:"center",
                border:[true,true,true,true]
            }
        ]
    );
    let count = 0;
    async.forEachSeries(records,function(record,nextRecord) {
        let segments = [];
        let observations = [];
        if(record[commonFunc.ultrasonicWidgets.segmentLength1])
            segments.push(record[commonFunc.ultrasonicWidgets.segmentLength1])
        if(record[commonFunc.ultrasonicWidgets.segmentLength2])
            segments.push(record[commonFunc.ultrasonicWidgets.segmentLength2])
        if(record[commonFunc.ultrasonicWidgets.observationInABSegment])
            observations.push(record[commonFunc.ultrasonicWidgets.observationInABSegment])
        if(record[commonFunc.ultrasonicWidgets.observationInBCSegment])
            observations.push(record[commonFunc.ultrasonicWidgets.observationInBCSegment])
        if(record[commonFunc.ultrasonicWidgets.observationInCDSegment])
            observations.push(record[commonFunc.ultrasonicWidgets.observationInCDSegment])
        if(record[commonFunc.ultrasonicWidgets.observationInDASegment])
            observations.push(record[commonFunc.ultrasonicWidgets.observationInDASegment])
        if(segments.length == 2)
            segments = segments[0]+" / "+segments[1];
        else
            segments = segments[0];
        count++;
        let examinationDate = record[commonFunc.ultrasonicWidgets.examinationDate];
        if(examinationDate) {
            examinationDate = new Date(examinationDate);
            examinationDate = examinationDate.getDate()+'-'+(examinationDate.getMonth()+1)+'-'+examinationDate.getFullYear();
        }
        tablesData.push(
            [
                {
                    text:count,
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:"",
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:record[commonFunc.ultrasonicWidgets.jointNumber],
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:record[commonFunc.ultrasonicWidgets.welderNo],
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:record[commonFunc.ultrasonicWidgets.extentOfExamination],
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:record[commonFunc.ultrasonicWidgets.surfaceExamination],
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:segments,
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:record[commonFunc.ultrasonicWidgets.technique],
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:examinationDate,
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:observations.toString(),
                    alignment:"center",
                    border:[true,true,true,true]
                },
                {
                    text:"",
                    alignment:"center",
                    border:[true,true,true,true]
                }
            ]
        );
        nextRecord();
    },function(err) {
        callback(tablesData);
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
                        text:"",
                        colSpan:11,
                        margin:[0,10,0,10],
                        border:[true,true,true,true]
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
                        text:commonFunc.ultrasonicWidgetLabels.contractor,
                        alignment:"center",
                        bold:true,
                        colSpan:6,
                        border:[true,true,true,true]
                    },
                    {},
                    {},
                    {},
                    {},
                    {},
                    {
                        text:commonFunc.ultrasonicWidgetLabels.client,
                        alignment:"center",
                        bold:true,
                        colSpan:5,
                        border:[true,true,true,true]
                    },
                    {},
                    {},
                    {},
                    {}
                ],
                [
                    {
                        text: commonFunc.ultrasonicWidgetLabels.sign,
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    contractorSign,
                    {},
                    {},
                    {},
                    {},
                    clientSign,
                    {},
                    {}
                ],
                [
                    {
                        text: commonFunc.ultrasonicWidgetLabels.name,
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: contractor[0].name || " ",
                        border: [true, true, true, true],
                        colSpan: 5
                    },
                    {},
                    {},
                    {},
                    {},
                    {
                        text: client[0].name || " ",
                        border: [true, true, true, true],
                        colSpan: 5
                    },
                    {},
                    {},
                    {},
                    {}
                ],
                [
                    {
                        text: commonFunc.ultrasonicWidgetLabels.date,
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: dateRange.vendorDate,
                        border: [true, true, true, true],
                        colSpan: 5
                    },
                    {},
                    {},
                    {},
                    {},
                    {
                        text: dateRange.vendorDate,
                        border: [true, true, true, true],
                        colSpan: 5
                    },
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

async function getSignatures(projectDetails, callback) {
    try {
        const vendorIds = [
            ObjectId.createFromHexString(projectDetails.contractorno[0]._id),
            ObjectId.createFromHexString(projectDetails.clientno[0]._id)
        ];
        const vendors = await client.db("AGPTRIAL").collection('Vendors').find({ _id: { $in: vendorIds } }).toArray();
        let contractorSign, clientSign;

        if (vendors.length) {
            let contractorIndex = vendors.findIndex(x => x._id == projectDetails.contractorno[0]._id);
            let clientIndex = vendors.findIndex(x => x._id == projectDetails.clientno[0]._id);
            getContractorSign(contractorIndex,vendors,function(contractorSignature) {
                contractorSign = contractorSignature;
                getClientSign(clientIndex,vendors,function(clientSignature) {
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
                colSpan: 5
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
            colSpan: 5
        }
        callback(contractorSign, clientSign);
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
                alignment: "center",
                colSpan: 5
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
                        colSpan: 5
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
            callback(photo);
        }
    } else {
        clientSign = {
            text: "N/A",
            margin: [0, 10, 0, 10],
            border: [true, true, true, true],
            alignment: "center",
            colSpan: 5
        }
        callback(clientSign);
    }
}

module.exports = {
    generateUltrasonicPdf:generateUltrasonicPdf
}