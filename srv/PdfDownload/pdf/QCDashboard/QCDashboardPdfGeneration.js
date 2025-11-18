var commonFunc = require('../../CommonFunction/commonFunction');
var commonFunctions = require('../commonPdfFunctions');
var excelReports = require('../../excelReports/excelReports');
var async = require('async');
var approvals = require('../../Approvals/approvals');

var pdfinfo = {
    title: 'AG&P',
    author: 'Akhil',
    subject: 'Records Information',
    keywords: 'AG&P'
};
var pageMargins = [15, 30, 15, 30];
var pageOrientation = "landscape";
var pageSize = "A4";
var styles = {
    dashboardReport:{
        fontSize:14
    }
}

function generateQCDasboardPdf(body, callback) {
    // console.log("body",body);
    body.projectId = body.taskid;
    excelReports.getProjectDetails(body, function (projectDetails) {
        if (projectDetails.status == commonFunc.statusCodes.mongoErrorStatusCode) {
            callback(projectDetails);
        } else {
            approvals.getDashboardInfo({projectId:projectDetails._id,projectType:projectDetails.equipmentType},function(dashboardInfo) {
                if (dashboardInfo.status == commonFunc.statusCodes.mongoErrorStatusCode) {
                    callback(dashboardInfo);
                }
                else {
                    prepareQCDashboardPdf(body, dashboardInfo.data, projectDetails, function (response) {
                        callback(response);
                    })
                }
            })
        }
    })
}

function prepareQCDashboardPdf(body, records, projectDetails, callback) {
    var pdfcontent = [];
    var recordBody = [];
    prepareHeading(function (heading) {
        recordBody.push(heading);
        prepareProjectDetails(projectDetails, function (projectData) {
            recordBody = recordBody.concat(projectData);
            prepareTablesData(records, function (tablesData) {
                recordBody = recordBody.concat(tablesData);
                var recordTable = {
                    style: "dashboardReport",
                    table: {
                        widths: [40,100,100,100,100,100,100,100],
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
                    callback(response);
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
            border: [true, true, true, true],
            colSpan: 2,
            fit:[90,90]
        },
        {},
        {
            text: commonFunc.QCDashboardLabels.heading,
            fontSize:20,
            bold:true,
            colSpan:5,
            alignment:'center',
            margin:[0,35,0,0],
            border:[true,true,true,true]
        },
        {},
        {},
        {},
        {},
        {
            text: "",
            border: [true, true, true, true]
        }
    ];
    callback(heading);
}

function prepareProjectDetails(projectDetails, callback) {
    var today = new Date();
    var date = today.getDate()+'-'+(today.getMonth()+1)+'-'+today.getFullYear();
    var projectData = [
        [
            {
                text:commonFunc.QCDashboardLabels.projectName,
                border:[true,true,false,false],
                colSpan:2,
                bold:true
            },
            {},
            {
                text:": " + projectDetails.name,
                border:[false,true,true,false],
                colSpan:6
            },
            {},
            {},
            {},
            {},
            {}
        ],
        [
            {
                text:commonFunc.QCDashboardLabels.date,
                border:[true,false,false,true],
                colSpan:2,
                bold:true
            },
            {},
            {
                text:": " + date,
                border:[false,false,true,true],
                colSpan:6
            },
            {},
            {},
            {},
            {},
            {}
        ]
    ];
    callback(projectData);
}

function prepareTablesData(records, callback) {
    var tablesData = [];
    tablesData.push(
        [   
            {
                text:commonFunc.QCDashboardLabels.sno,
                border:[true,true,true,true],
                alignment:'center',
                bold:true
            },
            {
                text:commonFunc.QCDashboardLabels.type,
                border:[true,true,true,true],
                alignment:'center',
                bold:true,
                colSpan:2
            },
            {},
            {
                text:commonFunc.QCDashboardLabels.totalCount,
                border:[true,true,true,true],
                alignment:'center',
                bold:true
            },
            {
                text:commonFunc.QCDashboardLabels.approved,
                border:[true,true,true,true],
                alignment:'center',
                bold:true
            },
            {
                text:commonFunc.QCDashboardLabels.revalidated,
                border:[true,true,true,true],
                alignment:'center',
                bold:true
            },
            {
                text:commonFunc.QCDashboardLabels.rejected,
                border:[true,true,true,true],
                alignment:'center',
                bold:true
            },
            {
                text:commonFunc.QCDashboardLabels.pending,
                border:[true,true,true,true],
                alignment:'center',
                bold:true
            }
        ]
    )
    let count = 0;
    async.forEachSeries(records, function(record, nextRecord) {
        count++;
        tablesData.push(
            [   
                {
                    text:count,
                    border:[true,true,true,true],
                    alignment:'center',
                    bold:true
                },
                {
                    text:record.formName,
                    border:[true,true,true,true],
                    alignment:'center',
                    bold:true,
                    colSpan:2
                },
                {},
                {
                    text:record['TOTAL COUNT'][0]?record['TOTAL COUNT'][0]:0,
                    border:[true,true,true,true],
                    alignment:'center',
                    bold:true
                },
                {
                    text:record['APPROVED'][0]?record['APPROVED'][0]:0,
                    border:[true,true,true,true],
                    alignment:'center',
                    bold:true
                },
                {
                    text:record['REVALIDATED'][0]?record['REVALIDATED'][0]:0,
                    border:[true,true,true,true],
                    alignment:'center',
                    bold:true
                },
                {
                    text:record['REJECTED'][0]?record['REJECTED'][0]:0,
                    border:[true,true,true,true],
                    alignment:'center',
                    bold:true
                },
                {
                    text:record['PENDING'][0]?record['PENDING'][0]:0,
                    border:[true,true,true,true],
                    alignment:'center',
                    bold:true
                }
            ]
        )
        nextRecord();
    }, function(err) {
        callback(tablesData);
    })
}

module.exports = {
    generateQCDasboardPdf: generateQCDasboardPdf
}