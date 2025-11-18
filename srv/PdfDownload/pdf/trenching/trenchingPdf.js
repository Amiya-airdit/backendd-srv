/*  */

var commonFunctions = require("../commonPdfFunctions");
var async = require("async");
const axios = require("axios");
var rowClearingAndGradingConstants = require("../rowClearingAndGrading/rowClearingAndGradingConstants");
var rowClearingAndGradingLabels = rowClearingAndGradingConstants.labels;
var rowClearingAndGradingIds = rowClearingAndGradingConstants.ids;
const { MongoClient } = require("mongodb");
const { ObjectId } = require('bson');
// const uri = "mongodb://Amiya:Amiya1999@74.225.222.62:27017/";
const uri = "mongodb+srv://azure:omJdbFpGU5RJBqQm@cluster1.qbami.mongodb.net/?retryWrites=true&w=majority&appName=Cluster1";
const client = new MongoClient(uri, { useNewUrlParser: true, useUnifiedTopology: true });


var excelConstants = require('../../Mainfiles/excelConstants');
var commonFun = require('../../Common/commonFunction');


var pdfinfo = {
    title: 'Trenching Report',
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


function generateTrenchingPdf(body, callback) {
    commonFunctions.getRecordsForGeneration(body, function (records) {
        if (records.status == 204) {
            callback(records);

        }
        else if (records.status == 500) {
            callback(records);
        } else {
            prepareTrenchingPdf(records, body, function (response) {
                callback(response);
            })
        }
    })
}



function prepareTrenchingPdf(records, body, callback) {
    var pdfcontent = [];
    recordBody = [];
    dateRange = excelConstants.dateRangeCalculation(body);

    prepareHeading(function (heading) {
        recordBody.push(heading);
        body['projectId'] = body.taskid;
        body['reportName'] = commonFun.reportNames.trenching;
        excelConstants.fetchReportNumber(body, function (reportNo) {
            if (dateRange.reportNo)
                reportNo = "";
            prepareProjectDetails(body, reportNo, function (projectDetails, projectInfo) {
                recordBody = recordBody.concat(projectDetails);
                prepareTablesData(records, projectInfo, body, function (tablesData) {
                    recordBody = recordBody.concat(tablesData);
                    prepareSignatures(projectInfo, function (signatures) {
                        recordBody = recordBody.concat(signatures);
                        var recordTable = {
                            style: "pipebook",
                            table: {
                                widths: [200, 200, 200, 175, 175, 175, 225, 225, 225, 225, 200],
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
                            // body['reportName'] = 'Trenching';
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
            text: "TRENCHING REPORT",
            fontSize: 30,
            bold: true,
            colSpan: 9,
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
                },
                {
                    text: ": " + task.name,
                    colSpan: 10,
                    alignment: "left",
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
            ],
            [
                {
                    text: "Client",
                    bold: true,
                    border: [true, false, false, false]
                },
                {
                    //added here on 11-02-2020
                    text: ": " + task.clientno[0].name,
                    alignment: "left",
                    border: [false, false, false, false],
                    colSpan: 5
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
                    border: [false, false, true, false],
                    alignment: "left",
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
                    border: [true, false, false, false]
                },
                {
                    text: ": " + task.pmcno[0].name,
                    border: [false, false, false, false],
                    alignment: "left",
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
                    text: ": " + date,
                    alignment: "left",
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
                },
                {
                    text: ": " + task.contractorno[0].name,
                    alignment: "left",
                    border: [false, false, false, true],
                    colSpan: 5
                },
                {},
                {},
                {},

                {},
                {
                    text: dateRange.reportNo ? '' : "Report. No.",
                    bold: true,
                    border: [false, false, false, false],
                },

                {
                    text: dateRange.reportNo ? '' : ": " + reportNo,
                    alignment: "left",
                    border: [false, false, true, false],
                    colSpan: 4
                },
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

function prepareTablesData(records, projectData, body, callback) {
    // var today = new Date();
    // var date = today.getDate()+'-'+(today.getMonth()+1)+'-'+today.getFullYear();
    var tablesData = [];
    excelConstants.fetchActivityProgress(body, function (progress) {
        var todaySoilProgress = 0;
        var previousSoilProgress = 0;
        var todayTarProgress = 0;
        var previousTarProgress = 0;
        var totalSoilProgress = 0;
        var totalTarProgress = 0;
        if (progress.length) {
            let soilToday = progress[0].soilToday[0] || " ";
            let soilPrevious = progress[0].soilPrevious[0] || " ";
            let tarToday = progress[0].tarToday[0] || " ";
            let tarPrevious = progress[0].tarPrevious[0] || " ";

            if (soilToday.total)
                todaySoilProgress = parseFloat(soilToday.total);
            if (soilPrevious.total)
                previousSoilProgress = parseFloat(soilPrevious.total);
            if (tarToday.total)
                todayTarProgress = parseFloat(tarToday.total);
            if (tarPrevious.total)
                previousTarProgress = parseFloat(tarPrevious.total);
        }

        totalSoilProgress = todaySoilProgress + previousSoilProgress;
        totalTarProgress = todayTarProgress + previousTarProgress;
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
                    text: "Joint No.(s)",
                    alignment: "center",
                    rowSpan: 2,
                    border: [true, true, true, true]
                },
                {
                    text: "Type of Soil",
                    colSpan: 2,
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {},
                {
                    text: "Section Length\n(m)",
                    rowSpan: 2,
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: "Trench Depth\n((m)",
                    rowSpan: 2,
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: "Detail of Reference",
                    colSpan: 2,
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {},

                {
                    text: "Remarks",
                    rowSpan: 2,
                    alignment: "center",
                    border: [true, true, true, true]
                }
            ],
            [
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
                {
                    text: "Soil",
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: "Tar",
                    alignment: "center",
                    border: [true, true, true, true]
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
                    text: "Detail (Landmark)",
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: "Reference distance\n(m)",
                    alignment: "center",
                    border: [true, true, true, true]
                }, {}
            ]);

        var rowCount = 0;
        var cummulative = 0;
        // console.log(records)
        async.forEachSeries(records, function (record, nextRecord) {

            var record = JSON.parse(JSON.stringify(record));
            if (record['Id_9877005214'] && parseFloat(record['Id_9877005214']) != NaN) {
                cummulative = cummulative + parseFloat(record['Id_9877005214']);
            } else {
                cummulative = cummulative + 0;
            }
            rowCount++;

            tablesData.push(
                [
                    {
                        text: rowCount,
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: record['Location_3863757364'],
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: record['Location_7180690927'],
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        type: 'none',
                        ol: record["Id_1109833595"],
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: record['Soil'],
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: record['Tar'],
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: isNaN(parseFloat(record['Id_9877005214'])) ? record['Id_9877005214'] : parseFloat(record['Id_9877005214']).toFixed(2),
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: record['Id_9708437483'],
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: record['Id_4071676615'],
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: record['Id_3827882221'],
                        alignment: "center",
                        border: [true, true, true, true]
                    },
                    {
                        text: record['Id_1410436322'],
                        alignment: "center",
                        border: [true, true, true, true]
                    }
                ]
            );
            nextRecord();
        }, function (err1) {
            tablesData.push([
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
                },
                {
                    text: "Total",
                    alignment: "center",
                    border: [true, true, true, true]
                },
                {
                    text: cummulative.toFixed(2),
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
            ], [
                {
                    text: " ",
                    border: [true, true, true, true],
                    colSpan: 11,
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
            ], [
                {
                    text: "Progress(m)",
                    alignment: "center",
                    border: [true, true, true, true],
                    colSpan: 2
                },
                {},
                {
                    text: dateRange.today,
                    border: [true, true, true, true],
                    alignment: "center",
                    colSpan: 3
                },
                {}, {},
                {
                    text: dateRange.previous,
                    border: [true, true, true, true],
                    alignment: "center",
                    colSpan: 3
                },
                {}, {},
                {
                    text: "Cumulative",
                    border: [true, true, true, true],
                    alignment: "center",
                    colSpan: 3
                },


                {},
                {}
            ], [
                {
                    text: "TAR",
                    border: [true, true, true, true],
                    alignment: "center",
                    bold: true,
                    colSpan: 2
                },
                {},
                {
                    text: todayTarProgress,
                    border: [true, true, true, true],
                    alignment: "center",
                    colSpan: 3
                },
                {}, {},
                {
                    text: previousTarProgress,
                    border: [true, true, true, true],
                    alignment: "center",
                    colSpan: 3
                },
                {}, {},
                {
                    text: totalTarProgress,
                    border: [true, true, true, true],
                    alignment: "center",
                    colSpan: 3
                },

                {},
                {}
            ],
                [
                    {
                        text: "SOIL",
                        border: [true, true, true, true],
                        alignment: "center",
                        bold: true,
                        colSpan: 2
                    },
                    {},
                    {
                        text: todaySoilProgress,
                        border: [true, true, true, true],
                        alignment: "center",
                        colSpan: 3
                    },
                    {}, {},
                    {
                        text: previousSoilProgress,
                        border: [true, true, true, true],
                        alignment: "center",
                        colSpan: 3
                    },
                    {}, {},
                    {
                        text: totalSoilProgress,
                        border: [true, true, true, true],
                        alignment: "center",
                        colSpan: 3
                    },

                    {},
                    {},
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
                    text: " ",
                    alignment: "center",
                    border: [true, true, false, true],
                },
                {
                    text: "Contractor",
                    alignment: "center",
                    bold: true,
                    border: [false, true, true, true],
                    colSpan: 5
                },
                {},
                {},
                {},
                {},
                {
                    text: "Client",
                    alignment: "center",
                    bold: true,
                    border: [true, true, true, true],
                    colSpan: 5
                },
                {},
                {},
                {},
                {}
            ], [
                {
                    text: "Sign",
                    border: [true, true, true, true]
                },
                contractorSign,
                {},
                {},
                {},
                {},
                clientSign,
                {},
                {},
                {},
                {}
            ], [
                {
                    text: "Name",
                    border: [true, true, true, true]
                },
                {
                    text: contractor[0].name || " ",
                    border: [true, true, true, true],
                    alignment: "center",
                    colSpan: 5
                },
                {},
                {},

                {},
                {},
                {
                    text: client[0].name || " ",
                    border: [true, true, true, true],
                    alignment: "center",
                    colSpan: 5
                },
                {},
                {},
                {},
                {}
            ], [
                {
                    text: "Date",
                    border: [true, true, true, true]
                },
                {
                    text: dateRange.vendorDate,
                    border: [true, true, true, true],
                    alignment: "center",
                    colSpan: 5
                },
                {},

                {},
                {},
                {},
                {
                    text: dateRange.vendorDate,
                    border: [true, true, true, true],
                    alignment: "center",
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
                colSpan: 5
            };
            clientSign = {
                text: "N/A",
                margin: [0, 10, 0, 10],
                border: [true, true, true, true],
                alignment: "center",
                colSpan: 5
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
            colSpan: 5
        };
        const clientSign = {
            text: "N/A",
            margin: [0, 10, 0, 10],
            border: [true, true, true, true],
            alignment: "center",
            colSpan: 5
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
    generateTrenchingPdf: generateTrenchingPdf
}
