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
    hydrotestReport: {
        fontSize: 18
    }
}

function generateHydrotestPdf(body, callback) {
    body.projectId = body.taskid;
    excelReports.getProjectDetails(body, function (projectDetails) {
        if (projectDetails.status == 500) {
            callback(projectDetails);
        } else {
            excelConstants.fetchReportsData(body,"Hydrotest",function(records) {
                if (records.status) {
                    callback(records);
                } else {
                    prepareHydrotestPdf(projectDetails, body, records, function (response) {
                        callback(response);
                    })
                }
            })
        }
    })
}

function prepareHydrotestPdf(projectDetails, body, records, callback) {
    var pdfcontent = [];
    body['projectId'] = body.taskid;
    body['reportName'] = commonFunc.forms.Hydrotest.formName;
    excelConstants.fetchReportNumber(body, function(reportNo) {
        prepareProjectDetails(projectDetails, reportNo, function (projectData) {
            pdfcontent.push(projectData);
            prepareTablesData(records, function (tablesData) {
                pdfcontent = pdfcontent.concat(tablesData);
                commonFunctions.generatePDF(body, body.taskName, pageMargins, pageOrientation, pageSize, pdfinfo, pdfcontent, styles, undefined, function (response) {
                    // excelConstants.saveReportNumber(body, function() {
                        callback(response);
                    // })                            
                })
            })
        })
    })
}

function prepareProjectDetails(projectDetails, reportNo, callback) {
    var orgDetails = commonFunctions.getOrgDetails();
    let projectData = {
        style:"hydrotestReport",
        table:{
            widths:[215,215,215,215,215],
            body: [
                [
                    {
                        image:orgDetails.staticPages[0].ThinkGasLogoWithName,
                        alignment:'center',
                        margin:[0,10,0,10],
                        fit: [100, 100],
                        border:[true,true,true,true]
                    },
                    {
                        text:commonFunc.hydrotestLabels.heading,
                        fontSize:30,
                        bold:true,
                        colSpan:3,
                        alignment:'center',
                        margin:[0,40,0,0],
                        border:[true,true,true,true]
                    },
                    {},
                    {},
                    {
                        text:"",
                        border:[true,true,true,true]
                    }
                ],
                [
                    {
                        text:commonFunc.hydrotestLabels.projectName,
                        bold:true,
                        border:[true,true,false,false]
                    },
                    {
                        text:": " + projectDetails.name,
                        colSpan:4,
                        border:[false,true,true,false]
                    },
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
                        colSpan:2
                    },
                    {},
                    {
                        text:commonFunc.hydrotestLabels.executionPartner,
                        bold:true
                    },
                    {
                        text:": " + projectDetails.pmcno[0].name,
                        border:[false,false,true,false]
                    }
                ],
                [
                    {
                        text:commonFunc.hydrotestLabels.contractor,
                        bold:true,
                        border:[true,false,false,true]
                    },
                    {
                        text:": " + projectDetails.contractorno[0].name,
                        colSpan:2,
                        border:[false,false,false,true]
                    },
                    {},
                    {
                        text:commonFunc.hydrotestLabels.reportNo,
                        bold:true,
                        border:[false,false,false,true]
                    },
                    {
                        text:": " + reportNo,
                        border:[false,false,true,true]
                    }
                ]
            ]
        },
        margin:[20,40,0,0],
        layout:{
            defaultBorder:false
        }
    }
    callback(projectData);
}

function prepareTablesData(records, callback) {
    var recordsData = [];
    let count = 0;
    async.forEachSeries(records,function(record,nextRecord) {
        count++;
        getImages(record,function(signature,photo) {
            let recordTable = {
                table:{
                    widths:[1110],
                    body:[
                        [
                            {
                                style:"hydrotestReport",
                                table:{
                                    widths:[80,20,380,30,80,20,380],
                                    body:[
                                        [
                                            {
                                                text:commonFunc.hydrotestLabels.name
                                            },
                                            {
                                                text:""
                                            },
                                            {
                                                text:record._doc[commonFunc.hydrotestWidgetIds.name],
                                                fillColor:"lightgray"
                                            },
                                            {},
                                            {
                                                text:commonFunc.hydrotestLabels.remarks   
                                            },
                                            {},
                                            {
                                                text:record._doc[commonFunc.hydrotestWidgetIds.remarks],
                                                fillColor:"lightgray"
                                            }
                                        ],
                                        [
                                            {
                                                text:"",
                                                colSpan:7,
                                                margin:[0,10,0,0]
                                            }
                                        ],
                                        [
                                            {
                                                text:commonFunc.hydrotestLabels.signature
                                            },
                                            {
                                                text:""
                                            },
                                            signature,
                                            {},
                                            {
                                                text:commonFunc.hydrotestLabels.photos   
                                            },
                                            {},
                                            photo
                                        ]
                                    ]
                                },
                                margin:[20,20,20,20],
                                layout:{
                                    defaultBorder:false
                                }
                            }
                        ]
                    ]
                },
                margin:[20,40,0,0]
            }
            if(count%2 == 0) {
                recordsData.push(
                    {
                        text:"",
                        pageBreak:"after"
                    }
                );
            }
            recordsData.push(recordTable);
            nextRecord();
        })
    },function(err) {
        callback(recordsData);
    })
}

function getImages(record, callback) {
   // console.log("photo",record[commonFunc.hydrotestWidgetIds.photos]);
  //  console.log("sign",record._doc[commonFunc.hydrotestWidgetIds.photos]);
    getSignature(record,function(sign) {
        getPhoto(record,function(photo){
            callback(sign,photo);
        })
    })
}

function getPhoto(record, callback) {
    let photo;
    if(record._doc[commonFunc.hydrotestWidgetIds.photos]) {
        commonFunctions.getImageFromGridfsbyTimestamp(record._id.toString(),commonFunc.hydrotestWidgetIds.photos,record._doc[commonFunc.hydrotestWidgetIds.photos],function(image) {
            if (image == "N/A") {
                var orgDetails = commonFunctions.getOrgDetails();
                photo = {
                    image:orgDetails.staticPages[0].nopreview,
                    fit:[150,150],
                    fillColor:"lightgray",
                    margin:[10,10,0,10]
                }
                callback(photo);
            } else {
                photo = {
                    image:image,
                    fit:[150,150],
                    fillColor:"lightgray",
                    margin:[10,10,0,10]
                }
                callback(photo);
            }
        })
    } else {
        var orgDetails = commonFunctions.getOrgDetails();
        photo = {
            image:orgDetails.staticPages[0].nopreview,
            fit:[150,150],
            fillColor:"lightgray",
            margin:[10,10,0,10]
        }
        callback(photo);
    }
}

function getSignature(record, callback) {
    let sign;
    if(record._doc[commonFunc.hydrotestWidgetIds.signature]) {
        commonFunctions.getImageFromGridfsbyTimestamp(record._id.toString(),commonFunc.hydrotestWidgetIds.signature,record._doc[commonFunc.hydrotestWidgetIds.signature],function(image) {
            if (image == "N/A") {
                var orgDetails = commonFunctions.getOrgDetails();
                sign = {
                    image:orgDetails.staticPages[0].nopreview,
                    fit:[150,150],
                    fillColor:"lightgray",
                    margin:[10,10,0,10]
                }
                callback(sign);
            } else {
                sign = {
                    image:image,
                    fit:[150,150],
                    fillColor:"lightgray",
                    margin:[10,10,0,10]
                }
                callback(sign);
            }
        })
    } else {
        var orgDetails = commonFunctions.getOrgDetails();
        sign = {
            image:orgDetails.staticPages[0].nopreview,
            fit:[150,150],
            fillColor:"lightgray",
            margin:[10,10,0,10]
        }
        callback(sign);
    }
}

module.exports = {
    generateHydrotestPdf : generateHydrotestPdf
}