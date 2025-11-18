var excelConstants = require('../../Mainfiles/excelConstants');
var commonFunctions = require('../commonPdfFunctions');
var commonFunc = require('../../Common/commonFunction');
var excelReports = require('../../excelReports/excelReports');
var async = require('async');
const axios = require("axios");

var pdfinfo = {
    title: 'AG&P',
    author: 'MM',
    subject: 'Activity Reports',
    keywords: 'AG&P'
};
var pageMargins = [15, 0, 25, 0];
var pageOrientation = "landscape";
var pageSize = "A1";
var styles = {
    restorationReport: {
        fontSize: 18
    }
}
var dateRange;

function generateRestorationPdf(body, callback) {
    body.projectId = body.taskid;
    excelReports.getProjectDetails(body, function (projectDetails) {
        if (projectDetails.status == 500) {
            callback(projectDetails);
        } else {
            excelConstants.fetchReportsData(body, "RestorationandMarker", function (records) {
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
    var recordBody = [];
    dateRange = excelConstants.dateRangeCalculation(body);
    prepareHeading(function (heading) {
        recordBody.push(heading);
        body['projectId'] = body.taskid;
        body['reportName'] = commonFunc.reportNames.restorationAndMarker;
        excelConstants.fetchReportNumber(body, function (reportNo) {
            if (dateRange.reportNo)
                reportNo = "";
            prepareProjectDetails(projectDetails, reportNo, function (projectData) {
                recordBody = recordBody.concat(projectData);
                prepareTablesData(records, function (tablesData) {
                    recordBody = recordBody.concat(tablesData);
                    var recordTable = {
                        style: "restorationReport",
                        table: {
                            widths: [220, 220, 220, 220, 220, 220, 220, 220, 220, 220],
                            body: recordBody,
                            dontBreakRows: true
                        },
                        margin: [30, 40, 0, 0],
                        layout: {
                            defaultBorder: false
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
    var heading = [
        {
            image: orgDetails.staticPages[0].ThinkGasLogoWithName,
            alignment: 'center',
            margin: [0, 10, 0, 10],
            fit: [100, 100],
            border: [true, true, true, true],
            colSpan: 2
        },
        {},
        {
            text: commonFunc.restorationLabels.heading,
            fontSize: 30,
            bold: true,
            colSpan: 6,
            alignment: 'center',
            margin: [0, 40, 0, 0],
            border: [true, true, true, true]
        },
        {},
        {},
        {},
        {},
        {},
        {
            text: "",
            border: [true, true, true, true],
            colSpan: 2
        },
        {}
    ];
    callback(heading);
}

function prepareProjectDetails(projectDetails, reportNo, callback) {
    var today = new Date();
    today = today.getDate() + '-' + (today.getMonth() + 1) + '-' + today.getFullYear();
    var projectData = [
        [
            {
                text: commonFunc.restorationLabels.projectName,
                bold: true,
                border: [true, true, false, false]
            },
            {
                text: ": " + projectDetails.name,
                colSpan: 9,
                border: [false, true, true, false]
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
                text: commonFunc.restorationLabels.client,
                bold: true,
                border: [true, false, false, false]
            },
            {
                text: ": " + projectDetails.clientno[0].name,
                colSpan: 5
            },
            {},
            {},
            {},
            {},
            {
                text: commonFunc.restorationLabels.executionPartner,
                bold: true
            },
            {
                text: ": " + projectDetails.pmcno[0].name,
                border: [false, false, true, false],
                colSpan: 3
            },
            {},
            {}
        ],
        [
            {
                text: commonFunc.restorationLabels.contractor,
                bold: true,
                border: [true, false, false, false]
            },
            {
                text: ": " + projectDetails.contractorno[0].name,
                colSpan: 5,
                border: [false, false, false, false]
            },
            {},
            {},
            {},
            {},
            {
                text: dateRange.reportNo ? '' : commonFunc.restorationLabels.reportNo,
                bold: true,
                border: [false, false, false, false]
            },
            {
                text: (dateRange.reportNo ? '' : ": ") + reportNo,
                border: [false, false, true, false],
                colSpan: 3
            },
            {},
            {}
        ],
        [
            {
                text: commonFunc.restorationLabels.date,
                bold: true,
                border: [true, false, false, true]
            },
            {
                text: ": " + today,
                colSpan: 9,
                border: [false, false, true, true]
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
    ];
    callback(projectData);
}

function prepareTablesData(records, callback) {
    var tablesData = [];
    tablesData.push(
        [
            {
                text: commonFunc.restorationLabels.sno,
                alignment: 'center',
                bold: true,
                border: [true, true, true, true]
            },
            {
                text: commonFunc.restorationLabels.chainageFrom,
                alignment: 'center',
                bold: true,
                border: [true, true, true, true]
            },
            {
                text: commonFunc.restorationLabels.chainageTo,
                alignment: 'center',
                bold: true,
                border: [true, true, true, true]
            },
            {
                text: commonFunc.restorationLabels.preRestorationPhoto,
                alignment: 'center',
                bold: true,
                border: [true, true, true, true]
            },
            {
                text: commonFunc.restorationLabels.postRestorationPhoto1,
                alignment: 'center',
                bold: true,
                border: [true, true, true, true]
            },
            {
                text: commonFunc.restorationLabels.postRestorationPhoto2,
                alignment: 'center',
                bold: true,
                border: [true, true, true, true]
            },
            {
                text: commonFunc.restorationLabels.name,
                alignment: 'center',
                bold: true,
                border: [true, true, true, true]
            },
            {
                text: commonFunc.restorationLabels.weather,
                alignment: 'center',
                bold: true,
                border: [true, true, true, true]
            },
            {
                text: commonFunc.restorationLabels.signature,
                alignment: 'center',
                bold: true,
                border: [true, true, true, true]
            },
            {
                text: commonFunc.restorationLabels.markerTypes,
                alignment: 'center',
                bold: true,
                border: [true, true, true, true]
            }
        ]
    );
    let count = 0;
    async.forEachSeries(records, function (record, nextRecord) {
        count++;
        getImages(record, function (preRestorationPhoto, postRestorationPhoto1, postRestorationPhoto2, signature) {
            tablesData.push(
                [
                    {
                        text: count,
                        alignment: 'center',
                        border: [true, true, true, true],
                        margin: [0, 10, 0, 0]
                    },
                    {
                        text: record[commonFunc.restorationWidgetIds.chainageFrom],
                        alignment: 'center',
                        border: [true, true, true, true],
                        margin: [0, 10, 0, 0]
                    },
                    {
                        text: record[commonFunc.restorationWidgetIds.chainageTo],
                        alignment: 'center',
                        border: [true, true, true, true],
                        margin: [0, 10, 0, 0]
                    },
                    preRestorationPhoto,
                    postRestorationPhoto1,
                    postRestorationPhoto2,
                    {
                        text: record[commonFunc.restorationWidgetIds.name],
                        alignment: 'center',
                        border: [true, true, true, true],
                        margin: [0, 10, 0, 0]
                    },
                    {
                        text: record[commonFunc.restorationWidgetIds.weather],
                        alignment: 'center',
                        border: [true, true, true, true],
                        margin: [0, 10, 0, 0]
                    },
                    signature,
                    {
                        text: record[commonFunc.restorationWidgetIds.markerTypes],
                        alignment: 'center',
                        border: [true, true, true, true],
                        margin: [0, 10, 0, 0]
                    }
                ]
            );
            nextRecord();
        })
    }, function (err) {
        callback(tablesData);
    })
}

async function getBase64FromUrl(url) {
    if (isNaN(url)) {
        const response = await axios.get(url, { responseType: "arraybuffer" });
        const base64 = Buffer.from(response.data, "binary").toString("base64");
        return `data:image/jpeg;base64,${base64}`;
    }
    return null;
    
}

function getImages(record, callback) {
    fetchImageById(record._id, commonFunc.restorationWidgetIds.preRestorationPhoto, record[commonFunc.restorationWidgetIds.preRestorationPhoto], function (preRestorationPhoto) {
        fetchImageById(record._id, commonFunc.restorationWidgetIds.postRestorationPhoto1, record[commonFunc.restorationWidgetIds.postRestorationPhoto1], function (postRestorationPhoto1) {
            fetchImageById(record._id, commonFunc.restorationWidgetIds.postRestorationPhoto2, record[commonFunc.restorationWidgetIds.postRestorationPhoto2], function (postRestorationPhoto2) {
                fetchImageById(record._id, commonFunc.restorationWidgetIds.signature, record[commonFunc.restorationWidgetIds.signature], function (signature) {
                    callback(preRestorationPhoto, postRestorationPhoto1, postRestorationPhoto2, signature);
                })
            })
        })
    })
}

function fetchImageById(recordId, widgetKey, widgetValue, callback) {
    let photo;
    if (widgetValue) {
        getBase64FromUrl(widgetValue)
            .then((base64Image) => {
                if(!base64Image)
                {
                    photo = {
                        text: "",
                        alignment: 'center',
                        border: [true, true, true, true]
                    }
                    return callback(photo);
                }

                photo = {
                    image: base64Image,
                    alignment: 'center',
                    border: [true, true, true, true],
                    fit: [200, 200]
                };
                callback(photo);
            })
            .catch((err) => {
                console.error("Error fetching vendors:", err);
                photo = {
                    text: "",
                    alignment: 'center',
                    border: [true, true, true, true]
                }
                callback(photo);
            });
        // commonFunctions.getImageFromGridfsbyTimestamp(recordId.toString(), widgetKey, widgetValue, function(image) {
        //     if (image == "N/A") {
        //         photo = {
        //             text:"",
        //             alignment:'center',
        //             border:[true,true,true,true]
        //         }
        //         callback(photo);
        //     } else {
        //         photo = {
        //             image:image,
        //             alignment:'center',
        //             border:[true,true,true,true],
        //             fit:[200,200]
        //         }
        //         callback(photo);
        //     }
        // })
    } else {
        photo = {
            text: "",
            alignment: 'center',
            border: [true, true, true, true]
        }
        callback(photo);
    }
}

module.exports = {
    generateRestorationPdf: generateRestorationPdf
}