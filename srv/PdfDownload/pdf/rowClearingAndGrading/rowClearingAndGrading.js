/*  */

var commonFunctions = require("../commonPdfFunctions");
var async = require("async");
var rowClearingAndGradingConstants = require("../rowClearingAndGrading/rowClearingAndGradingConstants");
var rowClearingAndGradingLabels = rowClearingAndGradingConstants.labels;
var rowClearingAndGradingIds = rowClearingAndGradingConstants.ids;
const { ObjectId } = require('bson');
const axios = require("axios");
const { MongoClient } = require("mongodb");
// const uri = "mongodb://Amiya:Amiya1999@74.225.222.62:27017/";
const uri = "mongodb+srv://azure:omJdbFpGU5RJBqQm@cluster1.qbami.mongodb.net/?retryWrites=true&w=majority&appName=Cluster1";
const client = new MongoClient(uri, { useNewUrlParser: true, useUnifiedTopology: true });

var excelConstants = require('../../Mainfiles/excelConstants');
const commonFun = require("../../Common/commonFunction");

var pdfinfo = {
    title: 'AG&P',
    author: 'MM',
    subject: 'Activity Reports',
    keywords: 'ThinkGas'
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
}
var dateRange;


function generateRowClearAndGradingPdf(body, callback) {
    commonFunctions.getRecordsForGeneration(body, function (records) {
        if (records.status == 500) {
            callback(records);
        }
        else if (records.status == 204) {
            callback(records);
        }
        else {
            commonFunctions.formDisplayField(body.formid, function (displayField) {
                if (displayField.status == 500) {
                    callback(displayField);
                } else {
                    prepareRowClearAndGradingPdf(records, body, displayField, function (response) {
                        callback(response);
                    })
                }
            })
        }
    })
}



function prepareRowClearAndGradingPdf(records, body, displayField, callback) {
    var pdfcontent = [];
    recordBody = [];
    dateRange = excelConstants.dateRangeCalculation(body);
    var alignSheetNo;
    prepareHeading(function (heading) {
        recordBody.push(heading);
        if (records.length > 0)
            alignSheetNo = JSON.parse(JSON.stringify(records[0])).Id_8832547635;
        else
            alignSheetNo = '';
        body['projectId'] = body?.taskid || body?.projectId;
        body['reportName'] = commonFun.reportNames.rowClearingAndGrading;
        // body['formid'] = commonFun.forms.RowCleaningandGrading.formId;
        excelConstants.fetchReportNumber(body, function (reportNo) {
            if (dateRange.reportNo)
                reportNo = "";
            prepareProjectDetails(body, alignSheetNo, reportNo, function (projectDetails, projectData) {
                recordBody = recordBody.concat(projectDetails);
                prepareTablesData(records, projectData, body, function (tablesData) {
                    recordBody = recordBody.concat(tablesData);
                    prepareSignatures(projectData, function (signatures) {
                        recordBody = recordBody.concat(signatures);
                        var recordTable = {
                            style: "pipebook",
                            table: {
                                widths: [250, 250, 250, 250, 250, 250, 250, 250, 250],
                                body: recordBody,
                                dontBreakRows: true
                            },
                            margin: [0, 10, 0, 0],
                            layout: {
                                defaultBorder: false
                            }
                        }
                        pdfcontent.push(recordTable);
                        if (body.taskName == undefined) {
                            commonFunctions.generatePDF(body, "PDF", pageMargins, pageOrientation, pageSize, pdfinfo, pdfcontent, styles, undefined, function (response) {
                                // body['projectId'] = body.taskid;
                                // body['reportName'] = 'RowClearing';
                                // excelConstants.saveReportNumber(body, function() {
                                callback(response);
                                // })
                            })
                        }
                        else {
                            commonFunctions.generatePDF(body, body.taskName, pageMargins, pageOrientation, pageSize, pdfinfo, pdfcontent, styles, undefined, function (response) {
                                // body['projectId'] = body.taskid;
                                // body['reportName'] = 'RowClearing';
                                // excelConstants.saveReportNumber(body, function() {
                                callback(response);
                                // })
                            })
                        }
                    })
                })
            });
        })
    });

}

async function prepareProjectDetails(body, alignSheetNo, reportNo, callback) {

    var today = new Date();
    var date = today.getDate() + '-' + (today.getMonth() + 1) + '-' + today.getFullYear();
    var projectDetails = [];
    await client.connect();
    const projId=body?.taskid || body?.projectId; 
    let task = await client.db("AGPTRIAL").collection("Projects").findOne({ _id: ObjectId.createFromHexString(projId.toString()) })
    if (task) {
        projectDetails.push(
            [
                {
                    text: "Project",
                    bold: true,
                    border: [true, false, false, false],
                },
                {
                    text: ": " + task.name,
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
                {}
            ],
            [
                {
                    text: "Execution Partner",
                    bold: true,
                    border: [true, false, false, false],
                },
                {
                    text: ": " + task.pmcno[0].name,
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
                    text: ": " + date,
                    border: [false, false, true, false],
                    colSpan: 3

                },
                {},
                {}
            ],
            [
                {
                    text: "Contractor",
                    bold: true,
                    border: [true, false, false, false],
                },
                {
                    text: ": " + task.contractorno[0].name,
                    border: [false, false, false, false],
                    colSpan: 4
                },
                {},
                {},
                {},
                {
                    text: "Alignment Sheet No.	",
                    bold: true,
                    border: [false, false, false, false],
                },
                {
                    text: ": " + alignSheetNo,
                    border: [false, false, true, false],
                    colSpan: 3

                },
                {},
                {}
            ]

        );
        callback(projectDetails, task);
    }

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
            text: "ROW CLEANING AND GRADING REPORT",
            fontSize: 20,
            bold: true,
            colSpan: 7,
            alignment: 'center',
            margin: [0, 40, 0, 0],
            border: [true, true, true, true],
            id: "Record"
        },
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
            border: [true, true, true, true]
        }
    ];



    callback(heading);
}

async function getSignatures(projectDetails, callback) {
    const vendorIds = [
        ObjectId.createFromHexString(projectDetails.contractorno[0]._id),
        ObjectId.createFromHexString(projectDetails.clientno[0]._id),
        ObjectId.createFromHexString(projectDetails.pmcno[0]._id)
    ];
    await client.connect()
    const vendors = await client.db("AGPTRIAL").collection('Vendors').find({ _id: { $in: vendorIds } }).toArray();

    let contractorSign, clientSign, pmcSign;

    if (vendors.length) {
        const contractorIndex = vendors.findIndex(x => x._id.toString() === projectDetails.contractorno[0]._id.toString());
        const clientIndex = vendors.findIndex(x => x._id.toString() === projectDetails.clientno[0]._id.toString());
        const pmcIndex = vendors.findIndex(x => x._id.toString() === projectDetails.pmcno[0]._id.toString());

        getContractorSign(contractorIndex, vendors, function (contractorSignature) {
            contractorSign = contractorSignature;
            getClientSign(clientIndex, vendors, function (clientSignature) {
                clientSign = clientSignature;
                getPmcSign(pmcIndex, vendors, function (pmcSignature) {
                    pmcSign = pmcSignature;
                    callback(contractorSign, pmcSign, clientSign);
                })
            })
        })
    }
    else {
        contractorSign = {
            text: "N/A",
            margin: [0, 10, 0, 10],
            border: [true, true, true, true],
            alignment: "center",
            colSpan: 2
        }
        clientSign = {
            text: "N/A",
            margin: [0, 10, 0, 10],
            border: [true, true, true, true],
            alignment: "center",
            colSpan: 2
        }
        pmcSign = {
            text: "N/A",
            margin: [0, 10, 0, 10],
            border: [true, true, true, true],
            alignment: "center",
            colSpan: 4
        }
        callback(contractorSign, pmcSign, clientSign);
    }

}


function prepareTablesData(records, projectData, data, callback) {
    var tablesData = [];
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
                    text: "Sr. No.",
                    alignment: "center",
                    rowSpan: 2,
                    border: [true, true, true, true]
                },

                {
                    text: "Chainage (m)",
                    colSpan: 2,
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {},
                {
                    text: "Section Length        (m)",
                    rowSpan: 2,
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: "TERRAIN DETAILS   (Normal/Rock/etc)",
                    rowSpan: 2,
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: "Details of Gap / Structure in/across ROW",
                    colSpan: 3,
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {},
                {},

                {
                    text: "Remarks",
                    rowSpan: 2,
                    alignment: "center",
                    border: [true, true, true, true]
                }
            ], [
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
            {

            },
            {

            },
            {
                text: "Name",
                alignment: "center",
                border: [true, true, true, true]
            },
            {
                text: "Length (m)",
                alignment: "center",
                border: [true, true, true, true]
            },
            {
                text: "Detail",
                alignment: "center",
                border: [true, true, true, true]
            },
            {}
        ]);

        let sno = 1;
        var cummulative = 0;
        async.forEachSeries(records, function (record, nextRecord) {
            var record = JSON.parse(JSON.stringify(record));
            if (record[rowClearingAndGradingIds.LengthMeters] && parseFloat(record[rowClearingAndGradingIds.LengthMeters]) != NaN) {
                cummulative = cummulative + parseFloat(record[rowClearingAndGradingIds.LengthMeters]);
            } else {
                cummulative = cummulative + 0;
            }
            if (record[rowClearingAndGradingIds.StructureDetailsHeading] && record[rowClearingAndGradingIds.StructureDetailsHeading].length > 0) {
                async.forEachSeries(record[rowClearingAndGradingIds.StructureDetailsHeading], function (structureObj, nextStructureObj) {
                    tablesData.push(
                        [
                            {
                                text: sno,
                                alignment: "center",
                                border: [true, true, true, true]
                            },
                            {
                                text: record[rowClearingAndGradingIds.ChainageFrom],
                                alignment: "center",
                                border: [true, true, true, true]
                            },
                            {
                                text: record[rowClearingAndGradingIds.ChainageTo],
                                alignment: "center",
                                border: [true, true, true, true]
                            },
                            {
                                text: isNaN(parseFloat(record[rowClearingAndGradingIds.LengthMeters])) ? record[rowClearingAndGradingIds.LengthMeters] : parseFloat(record[rowClearingAndGradingIds.LengthMeters]).toFixed(2),
                                alignment: "center",
                                border: [true, true, true, true]
                            },
                            {
                                text: record[rowClearingAndGradingIds.TypeofGround],
                                alignment: "center",
                                border: [true, true, true, true]
                            },
                            {
                                text: structureObj[rowClearingAndGradingIds.StructureName],
                                alignment: "center",
                                border: [true, true, true, true]
                            },
                            {
                                text: isNaN(parseFloat(structureObj[rowClearingAndGradingIds.StructureLength])) ? structureObj[rowClearingAndGradingIds.StructureLength] : parseFloat(structureObj[rowClearingAndGradingIds.StructureLength]).toFixed(2),
                                alignment: "center",
                                border: [true, true, true, true]
                            },
                            {
                                text: structureObj[rowClearingAndGradingIds.StructureDetails],
                                alignment: 'center',
                                border: [true, true, true, true]
                            },
                            {
                                text: record[rowClearingAndGradingIds.Remarks],
                                alignment: "center",
                                border: [true, true, true, true]
                            }
                        ]
                    );
                    sno++;

                    nextStructureObj();
                }, function (err) {
                    nextRecord();
                })
            } else {
                if (record[rowClearingAndGradingIds.LengthMeters] && parseFloat(record[rowClearingAndGradingIds.LengthMeters]) != NaN) {
                    cummulative = cummulative + parseFloat(record[rowClearingAndGradingIds.LengthMeters]);
                } else {
                    cummulative = cummulative + 0;
                }
                tablesData.push(
                    [
                        {
                            text: sno,
                            alignment: "center",
                            border: [true, true, true, true]
                        },
                        {
                            text: record[rowClearingAndGradingIds.ChainageFrom],
                            alignment: "center",
                            border: [true, true, true, true]
                        },
                        {
                            text: record[rowClearingAndGradingIds.ChainageTo],
                            alignment: "center",
                            border: [true, true, true, true]
                        },
                        {
                            text: isNaN(parseFloat(record[rowClearingAndGradingIds.LengthMeters])) ? record[rowClearingAndGradingIds.LengthMeters] : parseFloat(record[rowClearingAndGradingIds.LengthMeters]).toFixed(2),
                            alignment: "center",
                            border: [true, true, true, true]
                        },
                        {
                            text: record[rowClearingAndGradingIds.TypeofGround],
                            alignment: "center",
                            border: [true, true, true, true]
                        },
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
                            text: "",
                            alignment: 'center',
                            border: [true, true, true, true]
                        },
                        {
                            text: record[rowClearingAndGradingIds.Remarks],
                            alignment: "center",
                            border: [true, true, true, true]
                        }
                    ]
                );
                sno++;
                nextRecord();
            }

        }, function (err1) {

            tablesData.push(
                [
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
                        text: "Total",
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: parseFloat(cummulative).toFixed(2),
                        alignment: "center",
                        border: [true, true, true, true]
                    },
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
                        text: "",
                        alignment: "center",
                        border: [true, true, true, true]
                    }
                ],
                [
                    {
                        text: "Progress",
                        rowSpan: 2,
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: dateRange.today,
                        border: [true, true, true, true],
                        alignment: "center",
                        colSpan: 2
                    },
                    {},
                    {
                        text: dateRange.previous,
                        border: [true, true, true, true],
                        alignment: "center",
                        colSpan: 2

                    },
                    {},
                    {
                        text: "",
                        rowSpan: 2,
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: "Cumulative",
                        border: [true, true, true, true],
                        alignment: "center",
                        colSpan: 3
                    },
                    {},
                    {}
                ],
                [
                    {

                    },
                    {
                        text: todayProgress.toFixed(2),
                        border: [true, true, true, true],
                        alignment: "center",
                        colSpan: 2
                    },
                    {},
                    {
                        text: previousProgress.toFixed(2),
                        border: [true, true, true, true],
                        alignment: "center",
                        colSpan: 2
                    },
                    {},
                    {},
                    {
                        text: parseFloat(totalProgress).toFixed(2),
                        border: [true, true, true, true],
                        alignment: "center",
                        colSpan: 3
                    },
                    {},
                    {}
                ]
            );
            callback(tablesData);
        })
    })
}

function prepareSignatures(projectDetails, callback) {
    var today = new Date();
    var date = today.getDate() + '-' + (today.getMonth() + 1) + '-' + today.getFullYear();
    getSignatures(projectDetails, function (contractorSign, pmcSign, clientSign) {
        var signatures = [
            [
                {
                    text: " ",
                    border: [true, true, true, true],
                },
                {
                    text: "Contractor",
                    alignment: "center",
                    bold: true,
                    border: [true, true, true, true],
                    colSpan: 2
                },
                {},
                {
                    text: "Execution Partner",
                    alignment: "center",
                    bold: true,
                    border: [true, true, true, true],
                    colSpan: 4
                },
                {},
                {},
                {},
                {
                    text: "Client",
                    alignment: "center",
                    bold: true,
                    border: [true, true, true, true],
                    colSpan: 2
                },
                {}
            ],
            [
                {
                    text: "Sign",
                    border: [true, true, true, true]
                },
                contractorSign,
                {},
                pmcSign,
                {},
                {},
                {},
                clientSign,
                {},

            ],
            [
                {
                    text: "Name",
                    border: [true, true, true, true]
                },
                {
                    text: projectDetails.contractorno[0].name,
                    border: [true, true, true, true],
                    alignment: 'center',
                    colSpan: 2
                },
                {},
                {
                    text: projectDetails.pmcno[0].name,
                    border: [true, true, true, true],
                    alignment: 'center',
                    colSpan: 4
                },
                {},
                {},
                {},
                {
                    text: projectDetails.clientno[0].name,
                    border: [true, true, true, true],
                    alignment: 'center',
                    colSpan: 2
                },
                {}
            ],
            [
                {
                    text: "Date",
                    border: [true, true, true, true]
                },
                {
                    text: dateRange.vendorDate,
                    border: [true, true, true, true],
                    alignment: 'center',
                    colSpan: 2
                },
                {},
                {
                    text: dateRange.vendorDate,
                    border: [true, true, true, true],
                    alignment: 'center',
                    colSpan: 4
                },
                {},
                {},
                {},
                {
                    text: dateRange.vendorDate,
                    border: [true, true, true, true],
                    alignment: 'center',
                    colSpan: 2
                },
                {}
            ]
        ];
        callback(signatures);
    })
    // }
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
                        colSpan: 2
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
                        colSpan: 2
                    };
                    callback(photo);
                });
        } else {
            photo = {
                text: "",
                alignment: "center",
                border: [true, true, true, true],
                alignment: "center",
                colSpan: 7
            };
            callback(photo);
        }
    } else {
        contractorSign = {
            text: "N/A",
            margin: [0, 10, 0, 10],
            border: [true, true, true, true],
            alignment: "center",
            colSpan: 7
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
                        colSpan: 2
                    };
                    callback(photo);
                })
                .catch((err) => {
                    photo = {
                        text: "N/A",
                        margin: [0, 10, 0, 10],
                        border: [true, true, true, true],
                        alignment: "center",
                        colSpan: 2
                    };
                    callback(photo);
                });
        } else {
            photo = {
                text: "",
                alignment: "center",
                border: [true, true, true, true],
                alignment: "center",
                colSpan: 2
            };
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

async function getBase64FromUrl(url) {
    const response = await axios.get(url, { responseType: "arraybuffer" });
    const base64 = Buffer.from(response.data, "binary").toString("base64");
    return `data:image/jpeg;base64,${base64}`; // adjust MIME if needed
}

function getPmcSign(pmcIndex, vendors, callback) {
    let pmcsign;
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
                alignment: "center",
                colSpan: 4
            };
            callback(photo);
        }
    } else {
        pmcsign = {
            text: "N/A",
            margin: [0, 10, 0, 10],
            border: [true, true, true, true],
            alignment: "center",
            colSpan: 15
        }
        callback(pmcsign);
    }
}


module.exports = {
    generateRowClearAndGradingPdf: generateRowClearAndGradingPdf
}
