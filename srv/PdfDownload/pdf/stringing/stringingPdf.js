/*  */

var commonFunctions = require("../commonPdfFunctions");
var async = require("async");
const axios = require("axios");
var stringingConstants = require("../stringing/stringingPDFConstants");
var stringingLabels = stringingConstants.labels;
var stringingIds = stringingConstants.ids;
const { MongoClient } = require("mongodb");
const { ObjectId } = require('bson');
// const uri = "mongodb://Amiya:Amiya1999@74.225.222.62:27017/";
const uri = "mongodb+srv://azure:omJdbFpGU5RJBqQm@cluster1.qbami.mongodb.net/?retryWrites=true&w=majority&appName=Cluster1";
const client = new MongoClient(uri, { useNewUrlParser: true, useUnifiedTopology: true });


var excelConstants = require('../../Mainfiles/excelConstants');
var commonFun = require('../../Common/commonFunction');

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
};
var dateRange;


function generateStringingPdf(body, callback) {
    commonFunctions.getRecordsForGeneration(body, function (records) {
        if (records.status == 204) {
            callback(records);
        }

        else if (records.status == 500) {
            callback(records);
        } else {
            prepareStringingPdf(records, body, function (response) {
                callback(response);
            })

        }
    })
}



function prepareStringingPdf(records, body, callback) {
    var pdfcontent = [];
    recordBody = [];
    dateRange = excelConstants.dateRangeCalculation(body);
    prepareHeading(function (heading) {
        recordBody.push(heading);
        body['projectId'] = body.taskid;
        body['reportName'] = commonFun.reportNames.stringing;

        excelConstants.fetchReportNumber(body, function (reportNo) {
            if (dateRange.reportNo)
                reportNo = "";
            prepareProjectDetails(body, reportNo, function (projectDetails, projectData) {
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
                        commonFunctions.generatePDF(body, body.taskName, pageMargins, pageOrientation, pageSize, pdfinfo, pdfcontent, styles, undefined, function (response) {
                            // body['projectId'] = body.taskid;
                            // body['reportName'] = 'Stringing';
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
    // var orgDetails = commonFunctions.getOrgDetails();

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
            text: "STRINGING REPORT",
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
            text: "",
            alignment: 'center',
            margin: [0, 10, 0, 10],
            border: [true, true, true, true]
        }
    ];



    callback(heading);
}

async function prepareProjectDetails(body, reportNo, callback) {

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
                    border: [false, true, true, false],
                    colSpan: 7
                },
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
                    colSpan: 3,
                    border: [false, false, false, false]
                },
                {},
                {},
                {
                    text: "Report Generated Date",
                    bold: true,
                    border: [false, false, false, false]
                },
                {
                    text: ": " + date,
                    colSpan: 3,
                    border: [false, false, true, false]
                },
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
                    colSpan: 3,
                    border: [false, false, false, false]
                },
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
                    text: "Contractor",
                    bold: true,
                    border: [true, false, false, false],
                    colSpan: 2
                },
                {},
                {
                    text: ": " + contractor[0].name || " ",
                    colSpan: 3,
                    border: [false, false, false, false]
                },
                {},
                {},


                {
                    text: "Doc. No.:",
                    bold: true,
                    border: [false, false, false, false],
                },
                {
                    text: ": ",
                    colSpan: 3,
                    border: [false, false, true, false]
                },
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

    var tablesData = [];
    excelConstants.fetchActivityProgress(data, function (progress) {
        var todayProgress = 0;
        var previousProgress = 0;
        var todayNoProgress = 0;
        var previousNoProgress = 0;
        var totalProgress = 0;
        var totalNoProgress = 0;
        if (progress.length) {
            let today = progress[0].Today[0] || " ";
            let previous = progress[0].Previous[0] || " ";
            let todayNos = progress[0].TodayPipes[0] || " ";
            let previousNos = progress[0].PreviousPipes[0] || " ";

            if (today.Total)
                todayProgress = parseFloat(today.Total);
            if (previous.Total)
                previousProgress = parseFloat(previous.Total);
            if (todayNos.totalPipes)
                todayNoProgress = parseFloat(todayNos.totalPipes);
            if (previousNos.totalPipes)
                previousNoProgress = parseFloat(previousNos.totalPipes);
        }
        totalProgress = todayProgress + previousProgress;
        totalNoProgress = todayNoProgress + previousNoProgress;

        tablesData.push(
            [
                {
                    text: "Sr. No.",
                    alignment: "center",
                    border: [true, true, true, true],
                    rowSpan: 2
                },
                {
                    text: "Pipe No.",
                    alignment: "center",
                    border: [true, true, true, true],
                    rowSpan: 2
                },
                {
                    text: "Heat No.",
                    alignment: "center",
                    border: [true, true, true, true],
                    rowSpan: 2
                },
                {
                    text: "Wall Thk. (In mm)",
                    alignment: "center",
                    border: [true, true, true, true],
                    rowSpan: 2
                },
                {
                    text: "Yard Coating No.",
                    alignment: "center",
                    border: [true, true, true, true],
                    rowSpan: 2
                },
                {
                    text: "Chainage (km)",
                    alignment: "center",
                    border: [true, true, true, true],
                    colSpan: 2
                },
                {

                },
                {
                    text: "Length (m)",
                    alignment: "center",
                    border: [true, true, true, true],
                    rowSpan: 2
                },
                {
                    text: "Remarks",
                    alignment: "center",
                    border: [true, true, true, true],
                    rowSpan: 2
                }
            ],
            [
                {
                },
                {
                },
                {
                },
                {
                },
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
                {}
            ]);
        var Sno = 1;
        var totalLengthValue = 0;
        async.forEachSeries(records, function (record, nextRecord) {
            var record = JSON.parse(JSON.stringify(record));
            tablesData.push(
                [
                    {
                        text: Sno,
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: record["Id_7664913491"],
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: record["Heat No"],
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: record["Wall Thickness"],
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: record["Coating No"],
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: record["Id_8453023560"],
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: record["Id_5238180658"],
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: isNaN(parseFloat(record["Id_9825157255"])) ? record["Id_9825157255"] : parseFloat(record["Id_9825157255"]).toFixed(2),
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: record["Id_6845727228"],
                        alignment: "center",
                        border: [true, true, true, true]
                    }
                ]
            );
            Sno++;
            if (record["Id_9825157255"] && parseFloat(record["Id_9825157255"]) != NaN) {
                totalLengthValue = totalLengthValue + parseFloat(record["Id_9825157255"]);
            } else {
                totalLengthValue = totalLengthValue + 0;
            }
            nextRecord();
        }, function (err1) {
            tablesData.push(
                [
                    {
                        text: "TOTAL ",
                        colSpan: 7,
                        alignment: "right",
                        border: [true, true, true, true]
                    },
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {
                        // text:"What is total value? ",
                        text: parseFloat(totalLengthValue).toFixed(2),
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: " ",
                        border: [true, true, true, true]
                    }

                ],
                [
                    {
                        text: " ",
                        colSpan: 9,
                        alignment: "center",
                        border: [true, true, true, true]
                    }, {}, {}, {}, {}, {}, {}, {}, {}
                ],
                [
                    {
                        text: "Progress ",
                        colSpan: 2,
                        rowSpan: 3,
                        alignment: "center",
                        border: [true, true, true, true]
                    }, {},
                    {
                        text: dateRange.today,
                        colSpan: 3,
                        alignment: "center",
                        border: [true, true, true, true]
                    }, {}, {},
                    {
                        text: dateRange.previous,
                        colSpan: 2,
                        alignment: "center",
                        border: [true, true, true, true]
                    }, {},
                    {
                        text: "Cumulative ",
                        colSpan: 2,
                        alignment: "center",
                        border: [true, true, true, true]
                    }, {}
                ],
                [
                    {

                    },
                    {

                    },
                    {
                        text: "Nos.",
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: "(m)",
                        alignment: "center",
                        border: [true, true, true, true],
                        colSpan: 2

                    },
                    {

                    },
                    {
                        text: "Nos.",
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: "(m)",
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: "Nos.",
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: "(m)",
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                ],
                [
                    {

                    },
                    {

                    },
                    {
                        text: todayNoProgress,
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: todayProgress.toFixed(2),
                        alignment: "center",
                        border: [true, true, false, true],
                        colSpan: 2
                    },
                    {
                        // text:" ",
                        // alignment:"center",
                        // border:[false,true,true,true]
                    },
                    {
                        text: previousNoProgress,
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: previousProgress.toFixed(2),
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: totalNoProgress,
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: (totalProgress).toFixed(2),
                        alignment: "center",
                        border: [true, true, true, true]
                    }
                ],
                [
                    {
                        text: " ",
                        colSpan: 9,
                        alignment: "center",
                        border: [true, true, true, true]
                    }, {}, {}, {}, {}, {}, {}, {}, {}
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
            [
                {
                    text: "Contractor",
                    bold: true,
                    colSpan: 5,
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {},
                {},
                {},
                {},
                {
                    text: "Client",
                    bold: true,
                    colSpan: 4,
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {},
                {},
                {}
            ],
            [
                {
                    text: "Sign",
                    alignment: "center",
                    border: [true, true, true, true]
                },
                contractorSign,
                {},
                {},
                {},
                clientSign,
                {},
                {},
                {}
            ],
            [
                {
                    text: "Name",
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: contractor[0].name || " ",
                    colSpan: 4,
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {},
                {},
                {},
                {
                    text: client[0].name || " ",
                    colSpan: 4,
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {},
                {},
                {}
            ],
            [
                {
                    text: "Date",
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: dateRange.vendorDate,
                    colSpan: 4,
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {},
                {},
                {},
                {
                    text: dateRange.vendorDate,
                    colSpan: 4,
                    alignment: "center",
                    border: [true, true, true, true]
                },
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
                colSpan: 4
            };
            clientSign = {
                text: "N/A",
                margin: [0, 10, 0, 10],
                border: [true, true, true, true],
                alignment: "center",
                colSpan: 4
            };
            callback(contractorSign, clientSign);
        }
    } catch (err) {
        console.error("Error fetching vendors:", err);

        const contractorSign = {
            text: "N/A",
            margin: [0, 10, 0, 10],
            border: [true, true, true, true],
            alignment: "center",
            colSpan: 4
        };
        const clientSign = {
            text: "N/A",
            margin: [0, 10, 0, 10],
            border: [true, true, true, true],
            alignment: "center",
            colSpan: 4
        };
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
                        colSpan: 4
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
        contractorSign = {
            text: "N/A",
            margin: [0, 10, 0, 10],
            border: [true, true, true, true],
            alignment: "center",
            colSpan: 4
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
    generateStringingPdf: generateStringingPdf
}