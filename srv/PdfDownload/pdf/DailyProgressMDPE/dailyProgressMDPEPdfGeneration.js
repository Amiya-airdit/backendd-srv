var excelConstants = require('../../Mainfiles/excelConstants');
var excelReports = require('../../excelReports/excelReports');
var commonFunc = require('../../Common/commonFunction');
var commonFunctions = require('../../pdf/commonPdfFunctions');
var async = require('async');

var pdfinfo = {
    title: 'AG&P',
    author: 'MM',
    subject: 'Activity Reports',
    keywords: 'AG&P'
};
var pageMargins = [20, 30, 25, 30];
var pageOrientation = "landscape";
var pageSize = "A2";
var styles = {
    dprReport: {
        fontSize: 18
    }
}

function generateDailyProgressPdf(body, callback) {
    body['projectId'] = body.taskid;
    body['reportName'] = commonFunc.reportNames.mdpeDPR;
    excelConstants.fetchMDPEProgressData(body, function(records) {
        if(records?.progressRecords?.length) {
            excelReports.getProjectDetails(body,function(projectDetails) {
                prepareDPRpdf(body,records,projectDetails,function(response) {
                    callback(response);
                })
            })
        } else {
            callback({message:commonFunc.messages.noDataFound,status:commonFunc.statusCodes.noDataStatusCode});
        }
    })
}

function prepareDPRpdf(body,records,projectDetails,callback) {
    var pdfcontent = [];
    var recordBody = [];
    prepareHeading(projectDetails,function(heading) {
        recordBody.push(heading);
        prepareProjectDetails(projectDetails, body, function (projectData) {
            recordBody = recordBody.concat(projectData);
            prepareTablesData(records, projectDetails, function (tablesData) {
                recordBody = recordBody.concat(tablesData);
                prepareConstraintsList(function(constraintsList) {
                    recordBody = recordBody.concat(constraintsList);
                    prepareNotes(records.dailyCommentsrecords,function(notesData) {
                        recordBody = recordBody.concat(notesData);
                        var recordTable = {
                            style: "dprReport",
                            table: {
                                widths: [150,223,190,190,190,190,190,190],
                                body: recordBody,
                                dontBreakRows:true
                            },
                            margin: [20,10,0,0]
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

function prepareHeading(projectDetails,callback) {
    var orgDetails = commonFunctions.getOrgDetails();
    var heading = [
        {
            image:orgDetails.staticPages[0].ThinkGasLogoWithName,
            alignment:'center',
            margin:[0,10,0,10],
            fit: [120, 120],
            colSpan:2,
        },
        {},
        {
            text:projectDetails.name+" "+commonFunc.dailyProgressLabels.heading,
            fontSize:30,
            bold:true,
            colSpan:4,
            alignment:'center',
            margin:[0,40,0,0],
        },
        {},
        {},
        {},
        {
            text:"",
            colSpan:2
        },
        {}
    ];
    callback(heading);
}

function prepareProjectDetails(projectDetails, body, callback) {
    excelConstants.fetchReportNumber(body,function(reportNo) {
        var today = new Date();
        today = today.getDate()+'-'+(today.getMonth()+1)+'-'+today.getFullYear();
        var progressDate = body.fromdate?new Date(body.fromdate):new Date(body.date);
        progressDate = progressDate.getDate()+'-'+(progressDate.getMonth()+1)+'-'+progressDate.getFullYear();
        var projectData = [
            [
                {
                    text:commonFunc.dailyProgressLabels.client,
                    bold:true
                },
                {
                    text:projectDetails.clientno[0]?projectDetails.clientno[0].name:"",
                    colSpan:4
                },
                {},
                {},
                {},
                {
                    text:commonFunc.dailyProgressLabels.DPRDate,
                    bold:true
                },
                {
                    text:progressDate,
                    colSpan:2
                },
                {}
            ],
            [
                {
                    text:commonFunc.dailyProgressLabels.pmc,
                    bold:true
                },
                {
                    text:projectDetails.pmcno[0]?projectDetails.pmcno[0].name:"",
                    colSpan:4
                },
                {},
                {},
                {},
                {
                    text:commonFunc.dailyProgressLabels.reportGeneratedDate,
                    bold:true
                },
                {
                    text:today,
                    colSpan:2
                },
                {}
            ],
            [
                {
                    text:commonFunc.dailyProgressLabels.contractor,
                    bold:true
                },
                {
                    text:projectDetails.contractorno[0]?projectDetails.contractorno[0].name:"",
                    colSpan:4
                },
                {},
                {},
                {},
                {
                    text:commonFunc.dailyProgressLabels.dprReportno,
                    bold:true
                },
                {
                    text:reportNo,
                    colSpan:2
                },
                {}
            ],
            [
                {
                    text:"",
                    margin:[0,15,0,0],
                    colSpan:8
                },
                {},
                {},
                {},
                {},
                {},
                {},
                {}
            ]
        ];
        callback(projectData);
    })
}

function prepareTablesData(records, projectDetails, callback) {
    var progressRecords = records.progressRecords;
    var pipeRecord = progressRecords[progressRecords.findIndex(x => x.formId==commonFunc.mdpeForms.PipeMDPE.formId)];
    var elbowRecord = progressRecords[progressRecords.findIndex(x => x.formId==commonFunc.mdpeForms.ElbowMDPE.formId)];
    var reducerRecord = progressRecords[progressRecords.findIndex(x => x.formId==commonFunc.mdpeForms.ReducerMDPE.formId)];
    var couplerRecord = progressRecords[progressRecords.findIndex(x => x.formId==commonFunc.mdpeForms.CouplerMDPE.formId)];
    var teeRecord = progressRecords[progressRecords.findIndex(x => x.formId==commonFunc.mdpeForms.TeeMDPE.formId)];
    var saddleRecord = progressRecords[progressRecords.findIndex(x => x.formId==commonFunc.mdpeForms.SaddleMDPE.formId)];
    var capRecord = progressRecords[progressRecords.findIndex(x => x.formId==commonFunc.mdpeForms.EndCap.formId)];
    var transitionFittingRecord = progressRecords[progressRecords.findIndex(x => x.formId==commonFunc.mdpeForms.TransitionFittingMDPE.formId)];
    var valveRecord = progressRecords[progressRecords.findIndex(x => x.formId==commonFunc.mdpeForms.PEValveMDPE.formId)];
    var serviceRegulatorRecord = progressRecords[progressRecords.findIndex(x => x.formId==commonFunc.mdpeForms.ServiceRegulatorMDPE.formId)];
    var MRSRecord = progressRecords[progressRecords.findIndex(x => x.formId==commonFunc.mdpeForms.MRSMDPE.formId)];
    var DRSRecord = progressRecords[progressRecords.findIndex(x => x.formId==commonFunc.mdpeForms.DRSMDPE.formId)];
    var markerRecord = progressRecords[progressRecords.findIndex(x => x.formId==commonFunc.mdpeForms.MarkerMDPE.formId)];
    var commercialMetersRecord = progressRecords[progressRecords.findIndex(x => x.formId==commonFunc.mdpeForms.CommercialMetersMDPE.formId)];
    var tablesData = [
        [
            {
                text:commonFunc.dailyProgressLabels.sno,
                bold:true,
                alignment:"center"
            },
            {
                text:commonFunc.dailyProgressLabels.activityDescription,
                bold:true,
                alignment:"center"
            },
            {
                text:commonFunc.dailyProgressLabels.uom,
                bold:true,
                alignment:"center"
            },
            {
                text:commonFunc.dailyProgressLabels.scope,
                bold:true,
                alignment:"center"
            },
            {
                text:commonFunc.dailyProgressLabels.previous,
                bold:true,
                alignment:"center"
            },
            {
                text:commonFunc.dailyProgressLabels.today,
                bold:true,
                alignment:"center"
            },
            {
                text:commonFunc.dailyProgressLabels.cummulative,
                bold:true,
                alignment:"center"
            },
            {
                text:commonFunc.dailyProgressLabels.remarks,
                bold:true,
                alignment:"center"
            }
        ],
        [
            {
                text:"1",
                bold:true,
                alignment:"center"
            },
            {
                text:commonFunc.dailyProgressLabels.pipe,
                bold:true
            },
            {
                text:commonFunc.dailyProgressLabels.meters,
                alignment:"center"
            },
            {
                text:projectDetails.projectlength*1000,
                alignment:"center"
            },
            {
                text:pipeRecord?pipeRecord.Pre.toFixed(2):0,
                alignment:"center"
            },
            {
                text:pipeRecord?pipeRecord.Today.toFixed(2):0,
                alignment:"center"
            },
            {
                text:pipeRecord?pipeRecord.Cumulative.toFixed(2):0,
                alignment:"center"
            },
            {
                text:"",
                alignment:"center"
            }
        ],
        [
            {
                text:"2",
                bold:true,
                alignment:"center"
            },
            {
                text:commonFunc.dailyProgressLabels.elbow,
                bold:true
            },
            {
                text:commonFunc.dailyProgressLabels.numbers,
                alignment:"center"
            },
            {
                text:"",
                alignment:"center"
            },
            {
                text:elbowRecord?elbowRecord.Pre:0,
                alignment:"center"
            },
            {
                text:elbowRecord?elbowRecord.Today:0,
                alignment:"center"
            },
            {
                text:elbowRecord?elbowRecord.Cumulative:0,
                alignment:"center"
            },
            {
                text:"",
                alignment:"center"
            }
        ],
        [
            {
                text:"3",
                bold:true,
                alignment:"center"
            },
            {
                text:commonFunc.dailyProgressLabels.reducer,
                bold:true
            },
            {
                text:commonFunc.dailyProgressLabels.numbers,
                alignment:"center"
            },
            {
                text:"",
                alignment:"center"
            },
            {
                text:reducerRecord?reducerRecord.Pre:0,
                alignment:"center"
            },
            {
                text:reducerRecord?reducerRecord.Today:0,
                alignment:"center"
            },
            {
                text:reducerRecord?reducerRecord.Cumulative:0,
                alignment:"center"
            },
            {
                text:"",
                alignment:"center"
            }
        ],
        [
            {
                text:"4",
                bold:true,
                alignment:"center"
            },
            {
                text:commonFunc.dailyProgressLabels.coupler,
                bold:true
            },
            {
                text:commonFunc.dailyProgressLabels.numbers,
                alignment:"center"
            },
            {
                text:"",
                alignment:"center"
            },
            {
                text:couplerRecord?couplerRecord.Pre:0,
                alignment:"center"
            },
            {
                text:couplerRecord?couplerRecord.Today:0,
                alignment:"center"
            },
            {
                text:couplerRecord?couplerRecord.Cumulative:0,
                alignment:"center"
            },
            {
                text:"",
                alignment:"center"
            }
        ],
        [
            {
                text:"5",
                bold:true,
                alignment:"center"
            },
            {
                text:commonFunc.dailyProgressLabels.tee,
                bold:true
            },
            {
                text:commonFunc.dailyProgressLabels.numbers,
                alignment:"center"
            },
            {
                text:"",
                alignment:"center"
            },
            {
                text:teeRecord?teeRecord.Pre:0,
                alignment:"center"
            },
            {
                text:teeRecord?teeRecord.Today:0,
                alignment:"center"
            },
            {
                text:teeRecord?teeRecord.Cumulative:0,
                alignment:"center"
            },
            {
                text:"",
                alignment:"center"
            }
        ],
        [
            {
                text:"6",
                bold:true,
                alignment:"center"
            },
            {
                text:commonFunc.dailyProgressLabels.saddle,
                bold:true
            },
            {
                text:commonFunc.dailyProgressLabels.numbers,
                alignment:"center"
            },
            {
                text:"",
                alignment:"center"
            },
            {
                text:saddleRecord?saddleRecord.Pre:0,
                alignment:"center"
            },
            {
                text:saddleRecord?saddleRecord.Today:0,
                alignment:"center"
            },
            {
                text:saddleRecord?saddleRecord.Cumulative:0,
                alignment:"center"
            },
            {
                text:"",
                alignment:"center"
            }
        ],
        [
            {
                text:"7",
                bold:true,
                alignment:"center"
            },
            {
                text:commonFunc.dailyProgressLabels.cap,
                bold:true
            },
            {
                text:commonFunc.dailyProgressLabels.numbers,
                alignment:"center"
            },
            {
                text:"",
                alignment:"center"
            },
            {
                text:capRecord?capRecord.Pre:0,
                alignment:"center"
            },
            {
                text:capRecord?capRecord.Today:0,
                alignment:"center"
            },
            {
                text:capRecord?capRecord.Cumulative:0,
                alignment:"center"
            },
            {
                text:"",
                alignment:"center"
            }
        ],
        [
            {
                text:"8",
                bold:true,
                alignment:"center"
            },
            {
                text:commonFunc.dailyProgressLabels.transitionFitting,
                bold:true
            },
            {
                text:commonFunc.dailyProgressLabels.numbers,
                alignment:"center"
            },
            {
                text:"",
                alignment:"center"
            },
            {
                text:transitionFittingRecord?transitionFittingRecord.Pre:0,
                alignment:"center"
            },
            {
                text:transitionFittingRecord?transitionFittingRecord.Today:0,
                alignment:"center"
            },
            {
                text:transitionFittingRecord?transitionFittingRecord.Cumulative:0,
                alignment:"center"
            },
            {
                text:"",
                alignment:"center"
            }
        ],
        [
            {
                text:"9",
                bold:true,
                alignment:"center"
            },
            {
                text:commonFunc.dailyProgressLabels.valve,
                bold:true
            },
            {
                text:commonFunc.dailyProgressLabels.numbers,
                alignment:"center"
            },
            {
                text:"",
                alignment:"center"
            },
            {
                text:valveRecord?valveRecord.Pre:0,
                alignment:"center"
            },
            {
                text:valveRecord?valveRecord.Today:0,
                alignment:"center"
            },
            {
                text:valveRecord?valveRecord.Cumulative:0,
                alignment:"center"
            },
            {
                text:"",
                alignment:"center"
            }
        ],
        [
            {
                text:"10",
                bold:true,
                alignment:"center"
            },
            {
                text:commonFunc.dailyProgressLabels.serviceRegulator,
                bold:true
            },
            {
                text:commonFunc.dailyProgressLabels.numbers,
                alignment:"center"
            },
            {
                text:"",
                alignment:"center"
            },
            {
                text:serviceRegulatorRecord?serviceRegulatorRecord.Pre:0,
                alignment:"center"
            },
            {
                text:serviceRegulatorRecord?serviceRegulatorRecord.Today:0,
                alignment:"center"
            },
            {
                text:serviceRegulatorRecord?serviceRegulatorRecord.Cumulative:0,
                alignment:"center"
            },
            {
                text:"",
                alignment:"center"
            }
        ],
        [
            {
                text:"11",
                bold:true,
                alignment:"center"
            },
            {
                text:commonFunc.dailyProgressLabels.mrs,
                bold:true
            },
            {
                text:commonFunc.dailyProgressLabels.numbers,
                alignment:"center"
            },
            {
                text:"",
                alignment:"center"
            },
            {
                text:MRSRecord?MRSRecord.Pre:0,
                alignment:"center"
            },
            {
                text:MRSRecord?MRSRecord.Today:0,
                alignment:"center"
            },
            {
                text:MRSRecord?MRSRecord.Cumulative:0,
                alignment:"center"
            },
            {
                text:"",
                alignment:"center"
            }
        ],
        [
            {
                text:"12",
                bold:true,
                alignment:"center"
            },
            {
                text:commonFunc.dailyProgressLabels.drs,
                bold:true
            },
            {
                text:commonFunc.dailyProgressLabels.numbers,
                alignment:"center"
            },
            {
                text:"",
                alignment:"center"
            },
            {
                text:DRSRecord?DRSRecord.Pre:0,
                alignment:"center"
            },
            {
                text:DRSRecord?DRSRecord.Today:0,
                alignment:"center"
            },
            {
                text:DRSRecord?DRSRecord.Cumulative:0,
                alignment:"center"
            },
            {
                text:"",
                alignment:"center"
            }
        ],
        [
            {
                text:"13",
                bold:true,
                alignment:"center"
            },
            {
                text:commonFunc.dailyProgressLabels.marker,
                bold:true
            },
            {
                text:commonFunc.dailyProgressLabels.numbers,
                alignment:"center"
            },
            {
                text:"",
                alignment:"center"
            },
            {
                text:markerRecord?markerRecord.Pre:0,
                alignment:"center"
            },
            {
                text:markerRecord?markerRecord.Today:0,
                alignment:"center"
            },
            {
                text:markerRecord?markerRecord.Cumulative:0,
                alignment:"center"
            },
            {
                text:"",
                alignment:"center"
            }
        ],
        [
            {
                text:"14",
                bold:true,
                alignment:"center"
            },
            {
                text:commonFunc.dailyProgressLabels.commercialMeters,
                bold:true
            },
            {
                text:commonFunc.dailyProgressLabels.numbers,
                alignment:"center"
            },
            {
                text:"",
                alignment:"center"
            },
            {
                text:commercialMetersRecord?commercialMetersRecord.Pre:0,
                alignment:"center"
            },
            {
                text:commercialMetersRecord?commercialMetersRecord.Today:0,
                alignment:"center"
            },
            {
                text:commercialMetersRecord?commercialMetersRecord.Cumulative:0,
                alignment:"center"
            },
            {
                text:"",
                alignment:"center"
            }
        ],
        [
            {
                text:"",
                margin:[0,15,0,0],
                colSpan:8
            },
            {},
            {},
            {},
            {},
            {},
            {},
            {}
        ]
    ];
    callback(tablesData);
}

function prepareConstraintsList(callback) {
    var constraintsList = [
        [
            {
                text:commonFunc.dailyProgressLabels.constraintsList,
                colSpan:8,
                bold:true
            },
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
                text:commonFunc.dailyProgressLabels.sno,
                alignment:"center",
                bold:true
            },
            {
                text:commonFunc.dailyProgressLabels.constraintDescription,
                alignment:"center",
                colSpan:4,
                bold:true
            },
            {},
            {},
            {},
            {
                text:commonFunc.dailyProgressLabels.responsibility,
                alignment:"center",
                bold:true
            },
            {
                text:commonFunc.dailyProgressLabels.constraintOpenDate,
                alignment:"center",
                bold:true
            },
            {
                text:commonFunc.dailyProgressLabels.constraintClosingDate,
                alignment:"center",
                bold:true
            }
        ],
        [
            {
                text:"",
                alignment:"center",
                margin:[0,15,0,0]
            },
            {
                text:"",
                colSpan:4
            },
            {},
            {},
            {},
            {
                text:"",
                alignment:"center"
            },
            {
                text:"",
                alignment:"center"
            },
            {
                text:"",
                alignment:"center"
            }
        ],
        [
            {
                text:"",
                margin:[0,15,0,0],
                colSpan:8
            },
            {},
            {},
            {},
            {},
            {},
            {},
            {}
        ]
    ];
    callback(constraintsList);
}

function prepareNotes(dailyComments,callback) {
    var notesData = [];
    notesData.push(
        [
            {
                text:commonFunc.dailyProgressLabels.notesLog,
                colSpan:8,
                bold:true
            },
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
                text:commonFunc.dailyProgressLabels.sno,
                alignment:"center",
                bold:true
            },
            {
                text:commonFunc.dailyProgressLabels.notesDescription,
                alignment:"center",
                colSpan:6,
                bold:true
            },
            {},
            {},
            {},
            {},
            {},
            {
                text:commonFunc.dailyProgressLabels.noteRecordDate,
                alignment:"center",
                bold:true
            }
        ]
    );
    if(dailyComments.length) {
        let count = 0;
        async.forEachSeries(dailyComments,function(comments,nextComments) {
            let recordDate = comments._doc[commonFunc.dailyCommentsMDPEWidgets.date]?new Date(comments._doc[commonFunc.dailyCommentsMDPEWidgets.date]):"";
            let redableDate = recordDate?(recordDate.getDate() + '-' + (recordDate.getMonth() + 1) + '-' + recordDate.getFullYear()):"";
            notesData.push(
                [
                    {
                        text:++count,
                        alignment:"center"
                    },
                    {
                        text:comments._doc[commonFunc.dailyCommentsMDPEWidgets.comments],
                        colSpan:6
                    },
                    {},
                    {},
                    {},
                    {},
                    {},
                    {
                        text:redableDate,
                        alignment:"center"
                    }
                ]
            )
            nextComments();
        },function(err) {
            callback(notesData);
        })
    } else {
        notesData.push(
            [
                {
                    text:"",
                    alignment:"center",
                    margin:[0,15,0,0]
                },
                {
                    text:"",
                    colSpan:6
                },
                {},
                {},
                {},
                {},
                {},
                {
                    text:"",
                    alignment:"center"
                }
            ]
        );
        callback(notesData);
    }
}

module.exports = {
    generateDailyProgressPdf:generateDailyProgressPdf
}