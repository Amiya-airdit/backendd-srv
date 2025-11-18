/*  */

var commonFunctions = require("../commonPdfFunctions");
var async = require("async");
const { MongoClient } = require("mongodb");
const { ObjectId } = require('bson');
const axios = require("axios");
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
var pageSize = "A2";
var styles = {
    electrofusionReport: {
        fontSize: 18
    }
}
var dateRange;


function generateElectroFusionPdf(body, callback) {
    const data = Object.assign({}, body);

    data['projectId'] = body.taskid;
    body['reportName'] = commonFunc.reportNames.electroFusion;
    excelConstants.fetchElectroFusionReportsData(body, function (records) {
        // commonFunctions.getRecordsForGeneration(body, function (records) {
        if (records.status == 500) {
            callback(records);
        }
        else if (records.status == 204) {
            callback(records);
        } else {
            prepareElectroFusionPdf(records, body, function (response) {
                callback(response);
            })
        }
    })
}



function prepareElectroFusionPdf(records, body, callback) {
    var pdfcontent = [];
    var recordBody = [];
    dateRange = excelConstants.dateRangeCalculation(body);

    prepareHeading(function (heading) {
        recordBody.push(heading);
        body['projectId'] = body.taskid;
        body['reportName'] = commonFunc.reportNames.electroFusion;
        let details = {};
         
            excelConstants.fetchReportNumber(body, function (reportNo) {
                if (dateRange.reportNo)
                    reportNo = "";
                prepareProjectDetails(body, reportNo, details, function (projectDetails, projectData) {
                    recordBody = recordBody.concat(projectDetails);
                    prepareTablesData(records, body, function (tablesData) {
                        recordBody = recordBody.concat(tablesData);
                        prepareSignatures(projectData, function (signatures) {
                            recordBody = recordBody.concat(signatures);
                            var recordTable = {
                                style: "Electrofusion",
                                table: {
                                    widths: "*",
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
                                // body['reportName'] = 'DyePenetration';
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
            fit: [100, 100],
            border: [true, true, true, true],
            colSpan: 2
        },
        {},
        {
            text: "Electro-Fusion Joint Inspection Report",
            fontSize: 20,
            bold: true,
            colSpan: 4,
            alignment: 'center',
            margin: [0, 40, 0, 0],

            border: [true, true, true, true],
            id: "Record1"
        },
        {},
        {},
        {},
        {
            text: " ",
            //bold:true,
            margin: [0, 10, 0, 10],
            border: [true, true, true, true],
            colSpan: 2
        }, {}
    ];

    callback(heading);
}

async function prepareProjectDetails(body, reportNo, details, callback) {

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
                    text: "Project",
                    border: [true, false, false, false],
                    bold: true,

                },
                {
                    text: ": " + task.name,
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
                    border: [false, false, true, false],

                },
            ],
            [
                {
                    text: "Client",
                    bold: true,
                    border: [true, false, false, false],

                },
                {
                    text: ": " + client[0].name || " ",
                    border: [false, false, false, false],
                    colSpan: 5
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
                    text: ": " + dateStr,
                    border: [false, false, true, false],

                },
            ],

            [
                {
                    text: "Contractor",
                    bold: true,
                    border: [true, false, false, false],

                },

                {
                    text: ": " + contractor[0].name || "",
                    border: [false, false, true, false],
                    colSpan: 7
                },
                {},
                {},
                {},
                {},
                {},
                {},
            ],

            [
                {
                    text: "TPIA",
                    bold: true,
                    border: [true, false, false, false],
                },

                {
                    text: ": " + pmc[0].name || " ",
                    border: [false, false, true, false],
                    colSpan: 7
                },
                {},
                {},
                {},
                {},
                {},
                {},

            ],
            [
                {
                    text: "GA",
                    bold: true,
                    border: [true, false, false, false],

                },

                {
                    text: ": ",
                    border: [false, false, true, false],
                    colSpan: 7
                },
                {},
                {},
                {},
                {},
                {},
                {},
            ],
            [
                {
                    text: "City/Town/Village",
                    bold: true,
                    border: [true, false, false, false],

                },

                {
                    text: ": ",
                    border: [false, false, true, false],
                    colSpan: 7
                },
                {},
                {},
                {},
                {},
                {},
                {},
            ],
            [
                {
                    text: "Location",
                    bold: true,
                    border: [true, false, false, false],

                },

                {
                    text: ": ",
                    border: [false, false, true, false],
                    colSpan: 7
                },
                {},
                {},
                {},
                {},
                {},
                {},
            ],
            [
                {
                    text: "EF Machine Details",
                    bold: true,
                    border: [true, true, true, true],
                    alignment: 'center',
                    colSpan: 8,
                    fontSize: 22,
                },
                {},
                {

                },
                {},
                {},
                {},
                {},
                {},
            ]
        );
        callback(projectDetails, task);
    }
    else {
        console.log("No Task Found");
    }

}

function prepareTablesData(records, data, callback) {
    var today = new Date();
    var tablesData = [];
    var timeStamp = today.getTime();
    timeStamp = timeStamp.toString().substring(1, 6);
    tablesData.push(
        [
            {
                text: "Sr. No.",
                alignment: "center",
                rowSpan: 2,
                bold: true,
                border: [true, true, true, true]
            },
            {
                text: "Location",
                rowSpan: 2,
                bold: true,
                alignment: "center",
                border: [true, true, true, true]
            },
            {
                text: "Pipe O.D.",
                rowSpan: 2,
                bold: true,
                alignment: "center",
                border: [true, true, true, true]
            },
            {
                text: "Pipe Fitting Detail",
                colSpan: 2,
                bold: true,
                alignment: "center",
                border: [true, true, true, true]
            },
            {},
            {
                text: "Electro Fusion Joint No",
                rowSpan: 2,
                alignment: "center",
                bold: true,
                border: [true, true, true, true]
            },
            {
                text: "Heating Time Sec.",
                rowSpan: 2,
                alignment: "center",
                bold: true,
                border: [true, true, true, true]
            },
            {
                text: "Cooling Time Min.",
                rowSpan: 2,
                alignment: "center",
                bold: true,
                border: [true, true, true, true]
            },

        ],
        [
            {},
            {},
            {},
            {
                text: "Make",
                alignment: "center",
                bold: true,
                border: [true, true, true, true]
            },
            {
                text: "Batch No./ \n Lot No.",
                alignment: "center",
                bold: true,
                border: [true, true, true, true]
            },
            {},
            {},
            {}

        ]
    );

    var rowCount = 1;
    async.forEachSeries(records, function (record, nextRecord) {
        var record = JSON.parse(JSON.stringify(record));

        tablesData.push(

            [
                {
                    text: rowCount,
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: record[commonFunc.electroFusionWidgetIds.Location],
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: record[commonFunc.electroFusionWidgetIds.PipeOD],
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: record[commonFunc.electroFusionWidgetIds.pfMake],
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: record[commonFunc.electroFusionWidgetIds.BatchNo],
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: record[commonFunc.electroFusionWidgetIds.EFJointNo],
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: record[commonFunc.electroFusionWidgetIds.HeatingTime],
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: record[commonFunc.electroFusionWidgetIds.CoolingTime],
                    alignment: "center",
                    border: [true, true, true, true]
                },
            ]

        );
        rowCount++;
        nextRecord();
    }, function (err1) {
        callback(tablesData);
    })

}

function prepareSignatures(projectDetails, callback) {

    var today = new Date();
    var date = today.getDate() + '-' + (today.getMonth() + 1) + '-' + today.getFullYear();
    let client = projectDetails.clientno || " ";
    let contractor = projectDetails.contractorno || " ";
    let pmc = projectDetails.pmcno || " ";
    getSignatures(projectDetails, function (contractorSign, clientSign, pmcSign) {


        var signatures = [
            [
                {
                    text: "Remarks",
                    rowSpan: 2,
                    bold: true,
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: " ",
                    border: [true, true, true, true],
                    alignment: "center",
                    colSpan: 7,
                    rowSpan: 2
                },
                {},
                {},
                {},
                {},
                {},
                {},
            ],
            [
                {},
                {},
                {},
                {
                    text: " ",
                    border: [true, true, true, true],
                    alignment: "center",
                    colSpan: 2
                },
                {},
                {},
                {
                    text: " ",
                    border: [true, true, true, true],
                    alignment: "center",
                    colSpan: 2
                },
                {},
            ],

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
                    colSpan: 3
                },
                {},
                {},
                {
                    text: "TPIA",
                    alignment: "center",
                    bold: true,
                    border: [true, true, true, true],
                    colSpan: 2
                },
                {},
                {
                    text: "Client",
                    alignment: "center",
                    bold: true,
                    border: [true, true, true, true],
                    colSpan: 2
                },
                {},

            ],
            [
                {
                    text: "Sign",
                    bold: true,
                    border: [true, true, true, true]
                },
                contractorSign,
                {},
                {},
                pmcSign,
                {},
                clientSign,
                {}
            ],
            [
                {
                    text: "Name",
                    bold: true,
                    border: [true, true, true, true]
                },
                {
                    text: contractor[0].name || " ",
                    alignment: "center",
                    border: [true, true, true, true],
                    colSpan: 3
                },
                {},
                {},
                {
                    text: pmc[0].name || " ",
                    alignment: "center",
                    border: [true, true, true, true],
                    colSpan: 2
                },
                {},
                {
                    text: client[0].name || " ",
                    alignment: "center",
                    border: [true, true, true, true],
                    colSpan: 2
                },
                {},
            ],
            [
                {
                    text: "Date",
                    bold: true,

                    border: [true, true, true, true]
                },
                {
                    text: dateRange.vendorDate,
                    border: [true, true, true, true],
                    alignment: 'center',
                    colSpan: 3
                },
                {},
                {},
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
                    colSpan: 2
                },
                {},
            ],
           /*  [
                {
                    text: "LIII-PEF-(PEP00)",
                    bold: true,
                    border: [true, true, true, true]
                },
                {
                    text: "Prepared By",
                    border: [true, true, true, true],
                    colSpan: 3,
                    alignment: "center",
                    bold: true
                },
                {},
                {},
                {
                    text: "Reviewed By",
                    border: [true, true, true, true],
                    colSpan: 2,
                    alignment: "center",
                    bold: true
                },
                {},
                {
                    text: "Approved By",
                    border: [true, true, true, true],
                    colSpan: 2,
                    alignment: "center",
                    bold: true
                },
                {},
            ],
            [
                {
                    text: "Designation",
                    bold: true,
                    border: [true, true, true, true]
                },
                {
                    text: "IMS Core Team(GA/Corporate)",
                    border: [true, true, true, true],
                    colSpan: 3,
                    alignment: "center",
                    bold: true
                },
                {},
                {},
                {
                    text: "Cluster MR/HOD",
                    border: [true, true, true, true],
                    colSpan: 2,
                    alignment: "center",
                    bold: true
                },
                {},
                {
                    text: "Steering Committee",
                    border: [true, true, true, true],
                    colSpan: 2,
                    alignment: "center",
                    bold: true
                },
                {},
            ],
            [

                {
                    text: " ",
                    border: [true, true, true, true],
                    colSpan: 8,
                    alignment: "center",
                    bold: true
                },
                {},
                {},
                {},
                {},
                {},
                {},
                {},
            ] */
        ];
        callback(signatures);
    })
}

async function getSignatures(projectDetails, callback) {
    var contractorSign;
    var clientSign;
    var pmcSign;
    try {
        const vendorIds = [
            ObjectId.createFromHexString(projectDetails.contractorno[0]._id),
            ObjectId.createFromHexString(projectDetails.clientno[0]._id),
            ObjectId.createFromHexString(projectDetails.pmcno[0]._id)
        ];
        await client.connect();
        const vendors = await client.db("AGPTRIAL").collection('Vendors').find({ _id: { $in: vendorIds } }).toArray();
        if (vendors.length) {
            let contractorIndex = vendors.findIndex(x => x._id == projectDetails.contractorno[0]._id);
            let clientIndex = vendors.findIndex(x => x._id == projectDetails.clientno[0]._id);
            let pmcIndex = vendors.findIndex(x => x._id == projectDetails.pmcno[0]._id);
            getContractorSign(contractorIndex, vendors, function (contractorSignature) {
                contractorSign = contractorSignature;
                getClientSign(clientIndex, vendors, function (clientSignature) {
                    clientSign = clientSignature;
                    getPmcSign(pmcIndex, vendors, function (pmcSignature) {
                        pmcSign = pmcSignature;
                        callback(contractorSign, clientSign, pmcSign);
                    })
                })
            })
        } else {      
            
            contractorSign = {
                text: "N/A",
                margin: [0, 10, 0, 10],
                border: [true, true, true, true],
                alignment: "center",
                colSpan: 3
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
                colSpan: 2
            }
            callback(contractorSign, clientSign, pmcSign);  
        }
    } catch (err) {
        console.error("Error fetching vendors:", err);
        
        
        contractorSign = {
            text: "N/A",
            margin: [0, 10, 0, 10],
            border: [true, true, true, true],
            alignment: "center",
            colSpan: 3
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
            colSpan: 2
        }
        callback(contractorSign, clientSign, pmcSign);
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
                        colSpan: 3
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
                        colSpan: 3
                    };
                    callback(photo);
                });
        } else {
            photo = {
                text: "",
                alignment: "center",
                border: [true, true, true, true],
                alignment: "center",
                colSpan: 3
            };
            callback(photo);
        }
    } else {
        contractorSign = {
            text: "N/A",
            margin: [0, 10, 0, 10],
            border: [true, true, true, true],
            alignment: "center",
            colSpan: 3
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
            colSpan: 2
        }
        callback(clientSign);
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
                colSpan: 2
            };
            callback(photo);
        }
    } else {
        PmcSign = {
            text: "N/A",
            margin: [0, 10, 0, 10],
            border: [true, true, true, true],
            alignment: "center",
            colSpan: 2
        }
        callback(PmcSign);
    }
}


module.exports = {
    generateElectroFusionPdf: generateElectroFusionPdf
}
